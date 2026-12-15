#!/usr/bin/env node
/**
 * Your recorded voice, aligned with the walkthrough.
 *
 *   node voice.mjs analyze es   measures voz/01.m4a … voz/19.m4a and writes output/voice-es.json
 *   node record.mjs es          records the video: with voice-es.json present, each scene lasts as long as its clip
 *   node voice.mjs mix es       places every clip on its scene and writes output/crud-walkthrough-es-voz.mp4
 *
 * A clip's file name starts with its block number from voz/GUION.md (01 … 19); anything after
 * the number is ignored ("04-01.m4a" is block 04). Every clip plays whole, never cut. For a
 * block whose text has a " | " cue (the demo steps) the analysis estimates when the second
 * half of the sentence starts (word count, moved to a nearby pause) and the recorder presses
 * the button so the result appears right then.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEATS, parts } from './narration.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VOICE_DIR = path.join(HERE, 'voz');
const OUT = path.join(HERE, 'output');
const FFMPEG = ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg'].find(existsSync) ?? 'ffmpeg';

const WIN = 0.02; // seconds per loudness frame

/** Finds the clip of every block, by the number its file name starts with. */
export function voiceFiles() {
  if (!existsSync(VOICE_DIR)) return {};
  const files = {};
  for (const name of readdirSync(VOICE_DIR)) {
    const match = name.match(/^(\d{1,2})(?:\D.*)?\.(m4a|mp3|wav|aac|ogg|flac|caf)$/i);
    if (match) files[Number(match[1])] = path.join(VOICE_DIR, name);
  }
  return files;
}

/** Loudness of the clip in dB, one value per WIN seconds. */
function envelope(file) {
  const raw = execFileSync(FFMPEG, ['-v', 'error', '-i', file, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], {
    maxBuffer: 1 << 28,
  });
  const samples = new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.length / 2));
  const n = Math.round(16000 * WIN);
  const db = [];
  for (let i = 0; i + n <= samples.length; i += n) {
    let sum = 0;
    for (let j = i; j < i + n; j++) sum += samples[j] * samples[j];
    db.push(10 * Math.log10(sum / n / 32768 ** 2 + 1e-12));
  }
  return db;
}

const percentile = (values, p) => [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * p)];

function analyzeClip(file, beat, lang) {
  const db = envelope(file);
  const floor = percentile(db, 0.1);
  const peak = percentile(db, 0.95);
  const threshold = floor + Math.max(4, (peak - floor) * 0.3);
  // smooth over 100 ms so single consonants do not count as pauses or as speech
  const smooth = db.map((_, i) => {
    const from = Math.max(0, i - 2);
    const to = Math.min(db.length, i + 3);
    return Math.max(...db.slice(from, to));
  });
  const voiced = smooth.map((v) => v > threshold);
  const first = voiced.indexOf(true);
  const last = voiced.lastIndexOf(true);
  const speechStart = Math.max(0, first * WIN - 0.08);
  const speechEnd = Math.min(db.length * WIN, (last + 1) * WIN + 0.15);

  // pauses inside the speech, at least 180 ms
  const gaps = [];
  for (let i = first, run = -1; i <= last; i++) {
    if (!voiced[i] && run < 0) run = i;
    if (voiced[i] && run >= 0) {
      if ((i - run) * WIN >= 0.18) gaps.push({ from: run * WIN, to: i * WIN });
      run = -1;
    }
  }

  const [one, two] = parts(beat, lang);
  let split = null;
  if (two) {
    const words = (s) => s.split(/\s+/).length;
    const target = speechStart + ((speechEnd - speechStart) * words(one)) / (words(one) + words(two));
    // where the word count puts the cue, moved to the end of a pause within a second of it
    const near = gaps
      .map((g) => ({ ...g, distance: Math.abs((g.from + g.to) / 2 - target) }))
      .filter((g) => g.distance < 1)
      .sort((a, b) => a.distance - b.distance)[0];
    split = near ? near.to : target;
  }

  return {
    file: path.relative(HERE, file),
    length: db.length * WIN,
    speechStart: round(speechStart),
    speechEnd: round(speechEnd),
    split: split === null ? null : round(split),
    floorDb: round(floor),
  };
}

const round = (n) => Math.round(n * 1000) / 1000;

/** Seconds of speech in each part of a block: [first] or [first, second]. */
export function voiceParts(info) {
  if (info.split === null) return [info.speechEnd - info.speechStart];
  return [info.split - info.speechStart, info.speechEnd - info.split];
}

export function loadVoice(lang) {
  const file = path.join(OUT, `voice-${lang}.json`);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

function analyze(lang) {
  const files = voiceFiles();
  const result = {};
  const missing = [];
  BEATS.forEach((beat, i) => {
    const file = files[i + 1];
    if (!file) return missing.push(String(i + 1).padStart(2, '0'));
    result[beat.id] = analyzeClip(file, beat, lang);
  });
  if (missing.length) {
    console.error(`Missing clips for blocks: ${missing.join(', ')}. Every block needs one (see voz/GUION.md).`);
    process.exit(1);
  }
  writeFileSync(path.join(OUT, `voice-${lang}.json`), JSON.stringify(result, null, 2));
  for (const [id, v] of Object.entries(result)) {
    const p = voiceParts(v).map((s) => s.toFixed(1)).join(' + ');
    console.log(`${id.padEnd(12)} ${v.file.padEnd(16)} speech ${v.speechStart.toFixed(2)}–${v.speechEnd.toFixed(2)} s  (${p} s)`);
  }
}

/**
 * Builds the voice track from the markers the recording wrote and muxes it into the video.
 * Each clip is cleaned up (rumble cut, gentle noise reduction, even loudness) before placing.
 */
function mix(lang) {
  const voice = loadVoice(lang);
  const markersFile = path.join(OUT, `markers-${lang}.json`);
  const video = path.join(OUT, `crud-walkthrough-${lang}.mp4`);
  if (!voice || !existsSync(markersFile) || !existsSync(video)) {
    console.error('Run "node voice.mjs analyze" and then "node record.mjs" first.');
    process.exit(1);
  }
  const markers = JSON.parse(readFileSync(markersFile, 'utf8'));
  const inputs = [];
  const chains = [];
  const labels = [];
  for (const m of markers) {
    const v = voice[m.id];
    if (!v) continue;
    if (m.voiceFrom == null) {
      console.error(`The video was recorded without voice timing. Run "node record.mjs ${lang}" again.`);
      process.exit(1);
    }
    // a little of the room after the last word, faded out, so the clip eases into the silence
    const to = Math.min(v.length, v.speechEnd + 0.25);
    for (const piece of [{ from: v.speechStart, to, at: m.voiceFrom }]) {
      const index = inputs.length / 2 + 1; // input 0 is the video
      inputs.push('-i', path.join(HERE, v.file));
      const label = `v${index}`;
      chains.push(
        `[${index}:a]atrim=${piece.from}:${piece.to},asetpts=PTS-STARTPTS,aresample=48000,` +
          `highpass=f=80,afftdn=nr=10:nf=${Math.round(v.floorDb)},` +
          `afade=t=in:d=0.08,areverse,afade=t=in:d=0.4,areverse,` +
          `adelay=${Math.round(piece.at * 1000)}:all=1[${label}]`,
      );
      labels.push(`[${label}]`);
    }
  }
  const filter =
    chains.join(';') +
    `;${labels.join('')}amix=inputs=${labels.length}:normalize=0:dropout_transition=0,` +
    `loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad[voice]`;
  const outFile = path.join(OUT, `crud-walkthrough-${lang}-voz.mp4`);
  execFileSync(
    FFMPEG,
    ['-y', '-v', 'error', '-i', video, ...inputs, '-filter_complex', filter, '-map', '0:v', '-map', '[voice]',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile],
    { stdio: 'inherit' },
  );
  console.log(`done: ${outFile}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, langArg] = process.argv.slice(2);
  const lang = langArg === 'en' ? 'en' : 'es';
  if (command === 'analyze') analyze(lang);
  else if (command === 'mix') mix(lang);
  else console.log('usage: node voice.mjs analyze|mix es|en');
}
