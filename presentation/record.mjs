/**
 * Records the walkthrough video of the site, in English or Spanish:
 *
 *   node record.mjs en      (or: npm run record:en)
 *   node record.mjs es      (or: npm run record:es)
 *
 * Needs the API (port 4000, with PRESENTATION_MODE=true) and the web app (port 5173)
 * running in development mode, plus ffmpeg. It drives the real page with a visible
 * cursor, runs the real backend tests for the tests scene, and writes to ./output:
 *   crud-walkthrough-<lang>.mp4      the video (1600×900, 30 fps, no audio: you narrate it)
 *   narration-script-<lang>.md       what to say, with the exact timecode of each beat
 *   narration-<lang>.srt             the same text as subtitles, to read along
 *
 * Note: it restores the live demo's mock data before recording.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { BEATS, narrationSeconds, parts, readingSeconds } from './narration.mjs';
import { loadVoice } from './voice.mjs';

const LANG = process.argv[2] === 'es' ? 'es' : 'en';
const SITE = 'http://localhost:5173/';
const API = 'http://localhost:4000/api';
const W = 1600;
const H = 900;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'output');
const RAW = path.join(OUT, `raw-${LANG}`);
const BROWSERS = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
];

const UI = {
  en: { send: 'Send request', restore: 'Restore mock data', live: 'Send it live', cta: 'Try Demo', edit: 'Edit', cancel: 'Cancel' },
  es: { send: 'Enviar petición', restore: 'Restaurar datos de prueba', live: 'Enviar en vivo', cta: 'Probar demo', edit: 'Editar', cancel: 'Cancelar' },
}[LANG];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(`[${LANG}]`, ...a);

// ---------------------------------------------------------------- preflight
const executablePath = BROWSERS.find(existsSync);
if (!executablePath) throw new Error('No Chromium-based browser found (Chrome, Brave, Edge or Chromium).');
for (const [name, url] of [['web app', SITE], ['API', `${API}/health`]]) {
  const ok = await fetch(url).then((r) => r.ok).catch(() => false);
  if (!ok) throw new Error(`The ${name} is not running at ${url}.`);
}
const presentation = await fetch(`${API}/auth/presentation`, { method: 'POST' }).then((r) => r.json());
if (!presentation.data?.enabled) throw new Error('Set PRESENTATION_MODE=true in backend/.env so the console opens without a login.');

log('running the backend tests for the tests scene…');
const testRun = spawnSync('npm', ['test'], { cwd: path.join(HERE, '..', 'backend'), encoding: 'utf8' });
if (testRun.status !== 0) throw new Error(`npm test failed:\n${testRun.stdout}\n${testRun.stderr}`);
const testLines = testRun.stdout
  .replace(/\x1b\[[0-9;]*m/g, '')
  .split('\n')
  .filter((l) => l.trim() && !l.startsWith('>'));

await fetch(`${API}/playground/coffees/reset`, { method: 'POST' });

// ---------------------------------------------------------------- browser
mkdirSync(OUT, { recursive: true });
rmSync(RAW, { recursive: true, force: true });
log(`recording with ${path.basename(executablePath)} (headless)…`);
const browser = await chromium.launch({ executablePath, headless: true });
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
mkdirSync(RAW, { recursive: true });
const rawPath = path.join(RAW, 'capture.mp4');

await context.addInitScript(
  ({ lang }) => {
    localStorage.setItem('prisma.lang', lang);
    localStorage.setItem('prisma.music', 'off');
    // A visible cursor, since recorded videos do not show the real one
    addEventListener('DOMContentLoaded', () => {
      const c = document.createElement('div');
      Object.assign(c.style, {
        position: 'fixed', left: '0', top: '0', width: '22px', height: '22px', margin: '-11px 0 0 -11px',
        borderRadius: '50%', background: 'rgba(222,219,200,0.9)', pointerEvents: 'none', zIndex: '2147483647',
        boxShadow: '0 0 0 2px rgba(0,0,0,0.55), 0 6px 18px rgba(0,0,0,0.45)', transform: 'translate(-100px,-100px)',
        transition: 'width .12s, height .12s, margin .12s',
      });
      document.body.appendChild(c);
      const size = (s) => Object.assign(c.style, { width: `${s}px`, height: `${s}px`, margin: `-${s / 2}px 0 0 -${s / 2}px` });
      addEventListener('mousemove', (e) => (c.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`), true);
      addEventListener('mousedown', () => size(15), true);
      addEventListener('mouseup', () => size(22), true);
    });
  },
  { lang: LANG },
);

const page = await context.newPage();

// Capture: the browser streams JPEG frames over the DevTools protocol; they are written
// to the system ffmpeg at a constant 30 fps (repeating the last frame while nothing moves).
const FPS = 30;
const encoder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', rawPath]);
const encoded = new Promise((resolve, reject) => encoder.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with ${code}`)))));
const cdp = await context.newCDPSession(page);
let lastFrame = null;
let written = 0;
cdp.on('Page.screencastFrame', ({ data, sessionId }) => {
  lastFrame = Buffer.from(data, 'base64');
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
const t0 = Date.now();
const ticker = setInterval(() => {
  if (!lastFrame) return;
  const due = Math.floor(((Date.now() - t0) / 1000) * FPS);
  while (written < due) {
    encoder.stdin.write(lastFrame);
    written++;
  }
}, 10);
const markers = [];
const now = () => (Date.now() - t0) / 1000;

await page.goto(SITE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__lenis && document.querySelector('h1'));
await page.waitForFunction(() => (document.querySelector('video')?.readyState ?? 0) >= 3, null, { timeout: 20000 }).catch(() => {});
await sleep(2500);

// ---------------------------------------------------------------- helpers
let mouse = { x: W * 0.62, y: H * 1.2 };

async function glide(x, y, ms = 650) {
  const from = { ...mouse };
  const steps = Math.max(8, Math.round(ms / 16));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
    await sleep(16);
  }
  mouse = { x, y };
}

async function click(locator, pause = 350) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Not visible: ${locator}`);
  await glide(box.x + box.width / 2, box.y + box.height / 2);
  await sleep(180);
  await page.mouse.down();
  await sleep(90);
  await page.mouse.up();
  await sleep(pause);
}

async function typeInto(locator, text) {
  await click(locator, 150);
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.press('Backspace');
  if (text) await page.keyboard.type(text, { delay: 55 });
  await sleep(250);
}

/** Absolute top and bottom of an element on the page. */
const bounds = (selector) =>
  page.evaluate((sel) => {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    const r = el.getBoundingClientRect();
    return { top: r.top + scrollY, bottom: r.bottom + scrollY, height: r.height };
  }, selector);

/** Smooth scroll through Lenis, like a person scrolling. Linear easing scrubs the pinned chapters evenly. */
async function scrollTo(y, seconds, linear = false) {
  await page.evaluate(
    ({ y, seconds, linear }) =>
      new Promise((resolve) => {
        const lenis = window.__lenis;
        lenis.resize();
        const target = Math.max(0, Math.min(y, lenis.limit));
        lenis.scrollTo(target, {
          duration: seconds,
          force: true,
          easing: linear ? (t) => t : (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
          onComplete: () => resolve(),
        });
        setTimeout(resolve, seconds * 1000 + 1500);
      }),
    { y, seconds, linear },
  );
}

/**
 * One narrated beat: mark its start, run its actions, then hold until the narration fits.
 * For a text with a " | " cue, the action calls cue() right before pressing the button whose
 * result the second part describes: cue() waits until the first part has been read.
 */
const RESULT_DELAY = 1.0; // seconds from the cue to the result being on screen
/**
 * With output/voice-<lang>.json (node voice.mjs analyze), the recorded clips set the timing:
 * each clip starts VOICE_LEAD seconds into its beat and plays whole, the beat lasts until it
 * ends plus VOICE_TAIL, and cue() presses its button so the result appears as the second half
 * of the sentence begins. When an action takes longer to set up than the first half of its
 * sentence (typing the new coffee), the clip starts later instead, so the second half still
 * lands on the result.
 */
const VOICE = loadVoice(LANG);
const VOICE_LEAD = 0.5;
const VOICE_TAIL = 0.9;
if (VOICE) log('timing every scene to the recorded voice');
async function beat(id, action) {
  const spec = BEATS.find((b) => b.id === id);
  const [first, second] = parts(spec, LANG);
  const clip = VOICE?.[id];
  const seconds = clip
    ? VOICE_LEAD + (clip.speechEnd - clip.speechStart) + VOICE_TAIL
    : narrationSeconds(spec, LANG);
  const resultAt = clip?.split != null
    ? VOICE_LEAD + (clip.split - clip.speechStart) // seconds into the beat
    : readingSeconds(first, LANG) + RESULT_DELAY;
  const start = Date.now();
  const marker = { id, t: now() };
  let voiceAt = start + VOICE_LEAD * 1000;
  if (clip) marker.voice = (voiceAt - t0) / 1000;
  markers.push(marker);
  log(`${id} (${seconds.toFixed(1)} s)`);
  let cueAt = null;
  const cue = async () => {
    const wait = (resultAt - RESULT_DELAY) * 1000 - (Date.now() - start);
    if (wait > 0) await sleep(wait);
    cueAt = Date.now();
    marker.cue = now() + RESULT_DELAY;
    if (clip?.split != null) {
      voiceAt = Math.max(voiceAt, cueAt + (RESULT_DELAY - (clip.split - clip.speechStart)) * 1000);
      marker.voice = (voiceAt - t0) / 1000;
    }
  };
  if (action) await action(seconds, cue);
  const until = clip
    ? voiceAt + (clip.speechEnd - clip.speechStart + VOICE_TAIL) * 1000
    : second && cueAt
      ? cueAt + (RESULT_DELAY + readingSeconds(second, LANG)) * 1000 + 400
      : start + seconds * 1000;
  const rest = until - Date.now();
  if (rest > 0) await sleep(rest);
}

const demo = page.locator('#playground');
const tab = (method) => demo.getByRole('tab', { name: method, exact: true });
const sendButton = () => demo.getByRole('button', { name: UI.send });
const row = (text) => demo.locator('tbody tr', { hasText: text });
const inputs = () => demo.locator('input');

// ---------------------------------------------------------------- scenes
await beat('hero', async () => {
  await sleep(1200);
  await glide(W * 0.74, H * 0.62, 1400);
});

await beat('about', async (s) => {
  const about = await bounds('#about');
  await scrollTo(about.top - Math.max(0, (H - about.height) / 2), 2.6);
  await scrollTo(about.top - Math.max(0, (H - about.height) / 2) + H * 0.2, Math.max(1, s - 3.2), true);
});

await beat('intro', async (s) => {
  const { bottom } = await bounds('#stack');
  await scrollTo(bottom - H, s - 0.6, true);
});

await beat('framework', async (s) => {
  const { bottom } = await bounds('#stack-framework');
  await scrollTo(bottom - H, s - 0.6, true);
});

await beat('orm', async (s) => {
  const { bottom } = await bounds('#stack-orm');
  await scrollTo(bottom - H, s - 0.6, true);
});

await beat('apiIntro', async (s) => {
  const { top } = await bounds('#api');
  await scrollTo(top, Math.min(4, s - 1), true);
});

await beat('apiLive', async (_s, cue) => {
  // Slide the card track until a "Send it live" button is well inside the screen, then press it
  for (let i = 0; i < 40; i++) {
    const target = await page.evaluate(
      ({ label, W }) => {
        const btn = [...document.querySelectorAll('#api button')].find((b) => {
          const r = b.getBoundingClientRect();
          return b.textContent.includes(label) && r.left > W * 0.3 && r.right < W * 0.92 && r.top > 0 && r.bottom < innerHeight;
        });
        return btn ? true : false;
      },
      { label: UI.live, W },
    );
    if (target) break;
    await scrollTo((await page.evaluate(() => scrollY)) + H * 0.18, 0.9, true);
  }
  await sleep(1200);
  const live = page
    .locator('#api button', { hasText: UI.live })
    .filter({ visible: true });
  const count = await live.count();
  for (let i = 0; i < count; i++) {
    const box = await live.nth(i).boundingBox();
    if (box && box.x > W * 0.3 && box.x + box.width < W * 0.92) {
      await cue();
      await click(live.nth(i), 2500);
      break;
    }
  }
});

await beat('apiErrors', async (s) => {
  const { bottom } = await bounds('#api');
  await scrollTo(bottom - H, Math.max(2, s - 0.8), true);
});

await beat('database', async (s) => {
  const { bottom } = await bounds('#stack-database');
  await scrollTo(bottom - H, s - 0.6, true);
});

await beat('demoIntro', async (s) => {
  const section = await bounds('#playground');
  await scrollTo(section.top + 40, 2.4);
  await sleep(Math.max(0, (s - 5) * 1000));
  const grid = await bounds(await demo.locator('.grid').first().elementHandle());
  await scrollTo(grid.top - 24, 2);
});

await beat('demoGet', async (_s, cue) => {
  await click(tab('GET'));
  await cue();
  await click(sendButton(), 1500);
});

await beat('demoPost', async (_s, cue) => {
  await click(tab('POST'));
  await typeInto(inputs().nth(0), 'Medellín Bourbon');
  await typeInto(inputs().nth(1), 'Antioquia');
  const roast = demo.locator('select').last();
  await click(roast, 150);
  await roast.selectOption('medium');
  await page.keyboard.press('Escape');
  await typeInto(inputs().nth(2), '48000');
  await cue();
  await click(sendButton(), 1800);
});

await beat('demoPut', async (_s, cue) => {
  await click(row('Medellín Bourbon'));
  await typeInto(inputs().nth(2), '52000');
  await cue();
  await click(sendButton(), 1800);
});

await beat('demoInvalid', async (_s, cue) => {
  await typeInto(inputs().nth(0), '');
  await cue();
  await click(sendButton(), 2000);
});

await beat('demoDelete', async (_s, cue) => {
  await click(tab('DELETE'));
  await click(row('Sierra Nevada'));
  await cue();
  await click(sendButton(), 1500);
});

await beat('demoRestore', async (_s, cue) => {
  await cue();
  await click(demo.getByRole('button', { name: UI.restore }), 1500);
});

await beat('console', async (s) => {
  const closing = await bounds('main > section:last-of-type');
  await scrollTo(closing.top - 60, 2.4);
  await click(page.locator('main > section:last-of-type').getByRole('button', { name: UI.cta }), 1600);
  const dialog = page.getByRole('dialog');
  await click(dialog.locator(`button[aria-label^="${UI.edit} "]`).first(), Math.max(1500, (s - 9) * 1000));
  await click(dialog.getByRole('button', { name: UI.cancel, exact: true }), 900);
  await glide(W * 0.85, H * 0.2, 500);
  await page.keyboard.press('Escape');
});

await beat('tests', async (s) => {
  // The real output of `npm test`, shown in a terminal over the page
  await page.evaluate(
    ({ lines, ms }) => {
      const overlay = document.createElement('div');
      overlay.id = '__terminal';
      overlay.innerHTML = `
        <div style="width:min(1100px,86vw);height:78vh;display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:#0b0b0b;border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.6)">
          <div style="display:flex;align-items:center;gap:8px;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.06);font:12px Almarai,sans-serif;color:#7a7a7a">
            <span style="width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.12)"></span>
            <span style="width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.12)"></span>
            <span style="width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.12)"></span>
            <span style="margin-left:8px">backend · zsh</span>
          </div>
          <pre id="__terminal_body" style="flex:1;margin:0;padding:18px 22px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;font:14px/1.55 ui-monospace,SFMono-Regular,Menlo,monospace;color:#9a9a9a"></pre>
        </div>`;
      Object.assign(overlay.style, {
        position: 'fixed', inset: '0', zIndex: '2147483000', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,.82)', backdropFilter: 'blur(8px)', opacity: '0', transition: 'opacity .6s',
      });
      document.body.appendChild(overlay);
      requestAnimationFrame(() => (overlay.style.opacity = '1'));
      const body = overlay.querySelector('#__terminal_body');
      const add = (text, color) => {
        const div = document.createElement('div');
        div.textContent = text;
        if (color) div.style.color = color;
        body.appendChild(div);
      };
      const command = '$ npm test';
      let i = 0;
      const prompt = document.createElement('div');
      prompt.style.color = '#DEDBC8';
      body.appendChild(prompt);
      const typer = setInterval(() => {
        prompt.textContent = command.slice(0, ++i);
        if (i >= command.length) {
          clearInterval(typer);
          let n = 0;
          const step = ms / lines.length;
          const stream = setInterval(() => {
            const line = lines[n++];
            const color = line.startsWith('ℹ')
              ? /fail 0|pass|tests/.test(line) ? '#DEDBC8' : '#6b6b6b'
              : line.trim().startsWith('✔') ? '#A9BBA2' : line.startsWith('▶') ? '#C8B58E' : undefined;
            add(line, color);
            if (n >= lines.length) clearInterval(stream);
          }, step);
        }
      }, 70);
    },
    { lines: testLines, ms: Math.max(4000, (s - 4) * 1000) },
  );
  // meanwhile, put the closing section under the terminal
  const closing = await bounds('main > section:last-of-type');
  await page.evaluate((y) => window.__lenis.scrollTo(y, { immediate: true, force: true }), closing.top);
});

await beat('closing', async () => {
  await page.evaluate(() => {
    const overlay = document.getElementById('__terminal');
    overlay.style.transition = 'opacity 1s';
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 1100);
  });
  await glide(W * 0.9, H * 1.1, 1200);
});

await sleep(1500);
const end = now();
clearInterval(ticker);
await cdp.send('Page.stopScreencast').catch(() => {});
encoder.stdin.end();
await encoded;
await context.close();
await browser.close();

// ---------------------------------------------------------------- encode
const start = Math.max(0, markers[0].t - 0.2);
const duration = end - start;
const mp4 = path.join(OUT, `crud-walkthrough-${LANG}.mp4`);
log('encoding mp4…');
const ff = spawnSync(
  'ffmpeg',
  ['-y', '-loglevel', 'error', '-ss', start.toFixed(2), '-i', rawPath, '-t', duration.toFixed(2),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', mp4],
  { encoding: 'utf8' },
);
if (ff.status !== 0) throw new Error(ff.stderr);
rmSync(RAW, { recursive: true, force: true });

// ---------------------------------------------------------------- script + subtitles
const times = markers.map((m, i) => ({
  ...m,
  from: m.t - start,
  cueFrom: m.cue !== undefined ? m.cue - start : undefined,
  voiceFrom: m.voice !== undefined ? m.voice - start : undefined,
  to: (markers[i + 1]?.t ?? end) - start,
  beat: BEATS.find((b) => b.id === m.id),
}));
const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const srtClock = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

const T = {
  en: {
    title: 'Narration script (English)',
    intro: `Read each block when the video reaches its timecode. The video lasts ${clock(duration)} and has no audio, so you can record your voice over it. Every beat is held on screen a little longer than it takes to read its text at a calm pace (about 145 words per minute). The subtitles file \`narration-en.srt\` has the same text, if you prefer to read along while the video plays.`,
    screen: 'On screen',
    after: 'when the result appears',
  },
  es: {
    title: 'Guion de narración (español)',
    intro: `Lee cada bloque cuando el video llegue a su tiempo. El video dura ${clock(duration)} y no tiene audio, así que puedes grabar tu voz encima. Cada parte se mantiene en pantalla un poco más de lo que toma leer su texto con calma (unas 150 palabras por minuto). El archivo de subtítulos \`narration-es.srt\` tiene el mismo texto, por si prefieres leerlo mientras se reproduce el video.`,
    screen: 'En pantalla',
    after: 'cuando aparece el resultado',
  },
}[LANG];

const script = [
  `# ${T.title}`,
  '',
  `Video: \`crud-walkthrough-${LANG}.mp4\``,
  '',
  T.intro,
  '',
  ...times.flatMap((m) => [
    `## ${clock(m.from)} · ${m.beat.section[LANG]}`,
    '',
    `*${T.screen}:* ${m.beat.screen[LANG]}`,
    '',
    ...(() => {
      const [first, second] = parts(m.beat, LANG);
      if (!second || m.cueFrom === undefined) return [`> ${first}`, ''];
      return [`> ${first}`, '', `**${clock(m.cueFrom)}** · ${T.after}:`, '', `> ${second}`, ''];
    })(),
  ]),
].join('\n');
writeFileSync(path.join(OUT, `narration-script-${LANG}.md`), script);

const cues = times.flatMap((m) => {
  const [first, second] = parts(m.beat, LANG);
  if (!second || m.cueFrom === undefined) return [{ from: m.from, to: m.to, text: first }];
  return [
    { from: m.from, to: m.cueFrom, text: first },
    { from: m.cueFrom, to: m.to, text: second },
  ];
});
const srt = cues
  .map((c, i) => `${i + 1}\n${srtClock(c.from)} --> ${srtClock(Math.max(c.from + 1, c.to - 0.1))}\n${c.text}\n`)
  .join('\n');
writeFileSync(path.join(OUT, `narration-${LANG}.srt`), srt);
writeFileSync(path.join(OUT, `markers-${LANG}.json`), JSON.stringify(times.map(({ id, from, cueFrom, voiceFrom, to }) => ({ id, from, cueFrom, voiceFrom, to })), null, 2));

await fetch(`${API}/playground/coffees/reset`, { method: 'POST' });
log(`done: ${mp4} (${clock(duration)})`);
