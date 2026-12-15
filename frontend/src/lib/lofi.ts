/**
 * A small generative lo-fi beat built with the Web Audio API: jazzy keys, a soft bass,
 * a swung boom-bap drum pattern, sparse melody notes and vinyl crackle. Nothing is
 * downloaded: every sound is synthesized in the browser, so there is no audio file
 * to license. Browsers only allow audio after a user gesture, so start() must be
 * called from one.
 */

const BPM = 72;
const STEP = 60 / BPM / 2; // eighth notes
const STEPS_PER_BAR = 8;
const SWING = 0.16; // late offbeats, in fractions of a step
const VOLUME = 0.6;

const mtof = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** ii–V–I–vi in C: Dm9, G13, Cmaj9, Am9 (bass note + keys voicing, in MIDI numbers). */
const CHORDS = [
  { bass: 38, keys: [60, 65, 69, 76] },
  { bass: 43, keys: [59, 65, 69, 76] },
  { bass: 36, keys: [59, 64, 67, 74] },
  { bass: 45, keys: [60, 64, 67, 71] },
];
const MELODY = [69, 72, 74, 76, 79, 81]; // A minor pentatonic
const KICKS = new Set([0, 3, 5]);
const SNARES = new Set([2, 6]);

export class LofiPlayer {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private keysBus!: GainNode;
  private echoIn!: GainNode;
  private wobble!: GainNode;
  private noise!: AudioBuffer;
  private crackle: AudioBufferSourceNode | null = null;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private stopTimer: number | null = null;
  playing = false;

  private setup() {
    const ctx = new AudioContext();
    this.ctx = ctx;

    // master: gain → warm low-pass → gentle compressor → speakers
    const compressor = new DynamicsCompressorNode(ctx, { threshold: -18, ratio: 3, attack: 0.01, release: 0.25 });
    const tone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 3200, Q: 0.3 });
    this.master = new GainNode(ctx, { gain: 0 });
    this.master.connect(tone).connect(compressor).connect(ctx.destination);

    // keys get their own darker filter
    const keysFilter = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1700, Q: 0.5 });
    this.keysBus = new GainNode(ctx, { gain: 0.5 });
    this.keysBus.connect(keysFilter).connect(this.master);

    // tape echo for the melody
    const delay = new DelayNode(ctx, { delayTime: STEP * 3 });
    const feedback = new GainNode(ctx, { gain: 0.32 });
    const echoTone = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1400 });
    this.echoIn = new GainNode(ctx, { gain: 1 });
    this.echoIn.connect(this.master);
    this.echoIn.connect(delay).connect(echoTone).connect(feedback).connect(delay);
    echoTone.connect(new GainNode(ctx, { gain: 0.5 })).connect(this.master);

    // slow pitch wobble shared by the tonal voices (worn tape)
    const lfo = new OscillatorNode(ctx, { frequency: 0.35 });
    this.wobble = new GainNode(ctx, { gain: 7 }); // cents
    lfo.connect(this.wobble);
    lfo.start();

    // one second of white noise for drums and vinyl
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** Must run inside a user gesture (click / key press). */
  async start() {
    if (this.stopTimer !== null) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (!this.ctx) this.setup();
    const ctx = this.ctx!;
    await ctx.resume();
    if (!this.crackle) this.startCrackle();
    if (this.timer === null) {
      this.nextTime = ctx.currentTime + 0.08;
      this.timer = window.setInterval(() => this.schedule(), 30);
    }
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(VOLUME, now + 2.5);
    this.playing = true;
  }

  /** Fades out, then suspends the audio context so it costs nothing while muted. */
  stop() {
    this.playing = false;
    const ctx = this.ctx;
    if (!ctx) return;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.6);
    this.stopTimer = window.setTimeout(() => {
      if (this.timer !== null) clearInterval(this.timer);
      this.timer = null;
      this.crackle?.stop();
      this.crackle = null;
      ctx.suspend();
      this.stopTimer = null;
    }, 700);
  }

  /** Pauses while the tab is hidden, without changing the user's choice. */
  setHidden(hidden: boolean) {
    if (!this.ctx || !this.playing) return;
    if (hidden) this.ctx.suspend();
    else {
      this.ctx.resume();
      this.nextTime = Math.max(this.nextTime, this.ctx.currentTime + 0.05);
    }
  }

  private schedule() {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + 0.15) {
      const inBar = this.step % STEPS_PER_BAR;
      const time = this.nextTime + (inBar % 2 ? STEP * SWING : 0);
      this.playStep(inBar, Math.floor(this.step / STEPS_PER_BAR), time);
      this.nextTime += STEP;
      this.step++;
    }
  }

  private playStep(inBar: number, bar: number, time: number) {
    const chord = CHORDS[bar % CHORDS.length];
    const phrase = bar % 8; // drums drop out for a bar now and then

    if (inBar === 0) this.keys(chord.keys, time, STEP * 7, 0.11);
    if (inBar === 5 && Math.random() < 0.5) this.keys(chord.keys.slice(1), time, STEP * 2.5, 0.05);

    if (inBar === 0) this.bass(chord.bass, time, STEP * 2.6);
    if (inBar === 3) this.bass(chord.bass + 12, time, STEP * 0.8, 0.12);
    if (inBar === 6) this.bass(chord.bass + 7, time, STEP * 1.6);

    if (phrase !== 7) {
      if (KICKS.has(inBar)) this.kick(time);
      if (SNARES.has(inBar)) this.snare(time);
      this.hat(time, inBar % 2 ? 0.025 : 0.04);
    }

    if (inBar % 2 === 0 && Math.random() < 0.16) {
      this.melody(MELODY[Math.floor(Math.random() * MELODY.length)], time);
    }
  }

  private envelope(gain: AudioParam, time: number, peak: number, attack: number, length: number) {
    gain.setValueAtTime(0.0001, time);
    gain.exponentialRampToValueAtTime(peak, time + attack);
    gain.exponentialRampToValueAtTime(0.0001, time + length);
  }

  private keys(notes: number[], time: number, length: number, level: number) {
    const ctx = this.ctx!;
    notes.forEach((note, i) => {
      const t = time + i * 0.025; // soft strum
      const voice = new GainNode(ctx, { gain: 0 });
      voice.connect(this.keysBus);
      this.envelope(voice.gain, t, level, 0.03, length);
      for (const [type, mult, amount] of [['sine', 1, 1], ['triangle', 2, 0.25]] as const) {
        const osc = new OscillatorNode(ctx, { type, frequency: mtof(note) * mult });
        this.wobble.connect(osc.detune);
        osc.onended = () => this.wobble.disconnect(osc.detune);
        const g = new GainNode(ctx, { gain: amount });
        osc.connect(g).connect(voice);
        osc.start(t);
        osc.stop(t + length + 0.05);
      }
    });
  }

  private bass(note: number, time: number, length: number, level = 0.22) {
    const ctx = this.ctx!;
    const osc = new OscillatorNode(ctx, { type: 'sine', frequency: mtof(note) });
    const gain = new GainNode(ctx, { gain: 0 });
    osc.connect(gain).connect(this.master);
    this.envelope(gain.gain, time, level, 0.02, length);
    osc.start(time);
    osc.stop(time + length + 0.05);
  }

  private kick(time: number) {
    const ctx = this.ctx!;
    const osc = new OscillatorNode(ctx, { type: 'sine', frequency: 120 });
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.12);
    const gain = new GainNode(ctx, { gain: 0 });
    osc.connect(gain).connect(this.master);
    this.envelope(gain.gain, time, 0.55, 0.005, 0.38);
    osc.start(time);
    osc.stop(time + 0.4);
  }

  private snare(time: number) {
    const ctx = this.ctx!;
    const src = new AudioBufferSourceNode(ctx, { buffer: this.noise });
    const band = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 1900, Q: 0.7 });
    const gain = new GainNode(ctx, { gain: 0 });
    src.connect(band).connect(gain).connect(this.master);
    this.envelope(gain.gain, time, 0.16, 0.004, 0.2);
    src.start(time, Math.random() * 0.5, 0.25);

    const body = new OscillatorNode(ctx, { type: 'triangle', frequency: 190 });
    const bodyGain = new GainNode(ctx, { gain: 0 });
    body.connect(bodyGain).connect(this.master);
    this.envelope(bodyGain.gain, time, 0.08, 0.003, 0.1);
    body.start(time);
    body.stop(time + 0.12);
  }

  private hat(time: number, level: number) {
    const ctx = this.ctx!;
    const src = new AudioBufferSourceNode(ctx, { buffer: this.noise });
    const high = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 7500 });
    const gain = new GainNode(ctx, { gain: 0 });
    src.connect(high).connect(gain).connect(this.master);
    this.envelope(gain.gain, time, level * (0.7 + Math.random() * 0.6), 0.002, 0.05);
    src.start(time, Math.random() * 0.5, 0.06);
  }

  private melody(note: number, time: number) {
    const ctx = this.ctx!;
    const osc = new OscillatorNode(ctx, { type: 'sine', frequency: mtof(note) });
    this.wobble.connect(osc.detune);
    osc.onended = () => this.wobble.disconnect(osc.detune);
    const gain = new GainNode(ctx, { gain: 0 });
    osc.connect(gain).connect(this.echoIn);
    this.envelope(gain.gain, time, 0.06, 0.02, STEP * 2);
    osc.start(time);
    osc.stop(time + STEP * 2 + 0.05);
  }

  /** Looping vinyl: faint hiss plus random pops. */
  private startCrackle() {
    const ctx = this.ctx!;
    const length = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.04;
      if (Math.random() < 0.0004) data[i] = (Math.random() * 2 - 1) * 0.9;
    }
    const src = new AudioBufferSourceNode(ctx, { buffer, loop: true });
    const band = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2500, Q: 0.4 });
    const gain = new GainNode(ctx, { gain: 0.12 });
    src.connect(band).connect(gain).connect(this.master);
    src.start();
    this.crackle = src;
  }
}
