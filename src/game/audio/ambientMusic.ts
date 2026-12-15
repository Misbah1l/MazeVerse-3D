/**
 * Soft generative ambient music built only on the Web Audio API.
 *
 * A slow pad progression (Dm9 – B♭maj7 – Fmaj9 – Cmaj9) crossfades
 * continuously through a warm low-pass filter, with sparse sine plucks
 * drifting over the chords through a gentle feedback delay. A lookahead
 * scheduler (250 ms tick, 1.2 s horizon) keeps the loop gapless without
 * noticeable CPU cost. A single module-level instance is shared by every
 * screen/mode, so switching modes never restarts or duplicates the music.
 */

const CHORDS: readonly (readonly number[])[] = [
  [50, 53, 57, 64], // Dm9
  [46, 50, 53, 57], // Bbmaj7
  [53, 57, 60, 67], // Fmaj9
  [48, 52, 55, 62], // Cmaj9
];

const MELODY_NOTES: readonly number[] = [74, 77, 79, 81, 84, 86];

const CHORD_SECONDS = 7;
const PAD_SECONDS = 10;
const SCHEDULER_MS = 250;
const SCHEDULE_AHEAD_SECONDS = 1.2;
const FADE_IN_SECONDS = 2.5;
const FADE_OUT_SECONDS = 1.2;

function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

class AmbientMusicEngine {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private delaySend: GainNode | null = null;
  private schedulerTimer: number | null = null;
  private suspendTimer: number | null = null;
  private nextChordAt = 0;
  private nextMelodyAt = 0;
  private chordIndex = 0;
  private volume = 0.6;
  private started = false;
  private listeningVisibility = false;

  private onVisibilityChange = (): void => {
    if (!this.context || !this.started) return;
    if (document.hidden) {
      void this.context.suspend().catch(() => undefined);
    } else {
      void this.context.resume().catch(() => undefined);
    }
  };

  private ensureContext(): boolean {
    if (this.context) return true;
    const ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!ctor) return false;

    const context = new ctor();
    this.context = context;

    // Master chain: pads/plucks -> music bus (fade) -> low-pass warmth ->
    // volume -> compressor (gentle glue/limiting) -> speakers.
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 24;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.05;
    compressor.release.value = 0.4;
    compressor.connect(context.destination);

    const masterGain = context.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(compressor);
    this.masterGain = masterGain;

    const warmth = context.createBiquadFilter();
    warmth.type = 'lowpass';
    warmth.frequency.value = 1100;
    warmth.Q.value = 0.4;
    warmth.connect(masterGain);

    const musicBus = context.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(warmth);
    this.musicBus = musicBus;

    // Dreamy feedback-delay send for the plucked melody notes.
    const delay = context.createDelay(2);
    delay.delayTime.value = 0.42;
    const feedbackFilter = context.createBiquadFilter();
    feedbackFilter.type = 'lowpass';
    feedbackFilter.frequency.value = 1400;
    const feedback = context.createGain();
    feedback.gain.value = 0.34;
    delay.connect(feedbackFilter);
    feedbackFilter.connect(feedback);
    feedback.connect(delay);
    const wet = context.createGain();
    wet.gain.value = 0.35;
    delay.connect(wet);
    wet.connect(musicBus);
    const delaySend = context.createGain();
    delaySend.gain.value = 1;
    delaySend.connect(delay);
    this.delaySend = delaySend;

    return true;
  }

  private volumeToGain(volume: number): number {
    return Math.pow(clamp01(volume), 1.6) * 0.85;
  }

  /** Starts (or resumes) playback with a smooth fade-in. Safe to call repeatedly. */
  start(volume: number): void {
    this.volume = clamp01(volume);
    if (!this.ensureContext() || !this.context || !this.masterGain || !this.musicBus) {
      return;
    }
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    void this.context.resume().catch(() => undefined);

    const now = this.context.currentTime;
    this.masterGain.gain.setTargetAtTime(
      this.volumeToGain(this.volume),
      now,
      0.08,
    );
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(1, now, FADE_IN_SECONDS / 3);

    if (!this.listeningVisibility) {
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      this.listeningVisibility = true;
    }

    if (this.started) return;
    this.started = true;
    this.nextChordAt = now + 0.1;
    this.nextMelodyAt = now + 2.2;
    this.chordIndex = 0;
    this.tick();
    this.schedulerTimer = window.setInterval(() => this.tick(), SCHEDULER_MS);
  }

  /** Fades playback out and suspends the context; the instance stays reusable. */
  stop(): void {
    if (!this.started || !this.context || !this.musicBus) return;
    this.started = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    const now = this.context.currentTime;
    this.musicBus.gain.cancelScheduledValues(now);
    this.musicBus.gain.setTargetAtTime(0, now, FADE_OUT_SECONDS / 3);
    const context = this.context;
    this.suspendTimer = window.setTimeout(() => {
      this.suspendTimer = null;
      if (!this.started) void context.suspend().catch(() => undefined);
    }, FADE_OUT_SECONDS * 1000 + 400);
  }

  /** Adjusts loudness live (no-op before the first start, remembered for it). */
  setVolume(volume: number): void {
    this.volume = clamp01(volume);
    if (!this.context || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(
      this.volumeToGain(this.volume),
      this.context.currentTime,
      0.08,
    );
  }

  /** Releases the scheduler, listeners and the AudioContext itself. */
  dispose(): void {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.suspendTimer !== null) {
      window.clearTimeout(this.suspendTimer);
      this.suspendTimer = null;
    }
    if (this.listeningVisibility) {
      document.removeEventListener('visibilitychange', this.onVisibilityChange);
      this.listeningVisibility = false;
    }
    this.started = false;
    const context = this.context;
    this.context = null;
    this.masterGain = null;
    this.musicBus = null;
    this.delaySend = null;
    if (context) void context.close().catch(() => undefined);
  }

  private tick(): void {
    if (!this.context || !this.started) return;
    const horizon = this.context.currentTime + SCHEDULE_AHEAD_SECONDS;
    while (this.nextChordAt < horizon) {
      const chord = CHORDS[this.chordIndex % CHORDS.length];
      this.schedulePad(chord, this.nextChordAt);
      this.chordIndex += 1;
      this.nextChordAt += CHORD_SECONDS;
    }
    while (this.nextMelodyAt < horizon) {
      this.schedulePluck(this.nextMelodyAt);
      this.nextMelodyAt += 2.8 + Math.random() * 3.4;
    }
  }

  private schedulePad(notes: readonly number[], at: number): void {
    const context = this.context;
    const bus = this.musicBus;
    if (!context || !bus) return;
    const releaseAt = at + PAD_SECONDS - 3.5;
    for (const midi of notes) {
      for (const detune of [-4, 4]) {
        const osc = context.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = midiToFrequency(midi);
        osc.detune.value = detune;
        const gain = context.createGain();
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.032, at + 3.5);
        gain.gain.setValueAtTime(0.032, releaseAt);
        gain.gain.linearRampToValueAtTime(0, at + PAD_SECONDS);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(at);
        osc.stop(at + PAD_SECONDS + 0.1);
      }
    }
  }

  private schedulePluck(at: number): void {
    const context = this.context;
    const bus = this.musicBus;
    if (!context || !bus) return;
    const chord = CHORDS[Math.floor(this.chordIndex) % CHORDS.length];
    let midi: number;
    if (Math.random() < 0.62 && chord.length > 0) {
      const tone = chord[Math.floor(Math.random() * chord.length)];
      midi = tone + (Math.random() < 0.5 ? 24 : 12);
    } else {
      midi = MELODY_NOTES[Math.floor(Math.random() * MELODY_NOTES.length)];
    }
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = midiToFrequency(midi);
    const gain = context.createGain();
    const peak = 0.045 + Math.random() * 0.03;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 3.4);
    osc.connect(gain);
    gain.connect(bus);
    if (this.delaySend) gain.connect(this.delaySend);
    osc.start(at);
    osc.stop(at + 3.6);
  }
}

/** The one shared music engine for the whole application. */
export const ambientMusic = new AmbientMusicEngine();
