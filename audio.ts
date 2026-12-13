/**
 * Procedural sound effects built with the Web Audio API.
 * The AudioContext is created lazily on the first user-triggered sound
 * so browsers don't block it by autoplay policy.
 */
class CosmicAudio {
  enabled = true;
  private ctx: AudioContext | null = null;
  private noise: AudioBuffer | null = null;
  private lastHover = 0;

  private context(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noise = buf;
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return this.ctx;
  }

  private tone(
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    peak: number,
    delay = 0,
    exponential = true
  ) {
    const ctx = this.context();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (exponential) osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
    else osc.frequency.linearRampToValueAtTime(f1, t + dur);
    gain.gain.setValueAtTime(peak, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  private burst(dur: number, peak: number, fromHz: number, toHz: number) {
    const ctx = this.context();
    if (!ctx || !this.noise) return;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(fromHz, t);
    filter.frequency.linearRampToValueAtTime(toHz, t + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, t);
    gain.gain.linearRampToValueAtTime(0.01, t + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t);
    src.stop(t + dur);
  }

  hoverCard() {
    const now = Date.now();
    if (now - this.lastHover < 90) return;
    this.lastHover = now;
    this.tone("sine", 1400, 1800, 0.03, 0.02);
  }

  explosion() {
    this.tone("triangle", 120, 28, 0.28, 0.24);
    this.burst(0.25, 0.18, 900, 80);
  }

  meteorBlast() {
    this.tone("square", 280, 45, 0.2, 0.25);
  }

  planetSector(id: string) {
    switch (id) {
      case "Horror":
        this.tone("sawtooth", 80, 55, 0.35, 0.18);
        break;
      case "Racing":
        this.tone("sawtooth", 140, 700, 0.22, 0.12);
        break;
      case "Action":
        this.tone("square", 320, 580, 0.16, 0.14);
        break;
      case "Shooting":
        this.tone("sawtooth", 900, 220, 0.14, 0.14);
        break;
      case "Favorites":
        this.tone("sine", 660, 880, 0.25, 0.15, 0, false);
        break;
      default:
        this.tone("sine", 440, 880, 0.15, 0.12);
    }
  }

  astroChirp() {
    const notes = [520, 780, 1040, 1320, 920];
    const pick = () => notes[Math.floor(Math.random() * notes.length)];
    this.tone("sine", pick(), pick(), 0.08, 0.14);
    this.tone("sine", pick(), pick(), 0.14, 0.14, 0.08);
  }

  launchGame() {
    this.tone("sawtooth", 200, 850, 0.4, 0.16);
  }

  warpDrive() {
    this.tone("sawtooth", 80, 1200, 1.25, 0.2);
    this.tone("sine", 60, 600, 1.25, 0.2);
  }

  levelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone("triangle", f, f, 0.35, 0.15, i * 0.08));
  }

  xpChime() {
    this.tone("sine", 880, 1760, 0.08, 0.08);
  }

  hangarEquip() {
    this.tone("sawtooth", 180, 40, 0.12, 0.18);
  }

  uiClick() {
    this.tone("sine", 600, 300, 0.04, 0.1);
  }
}

export const sfx = new CosmicAudio();
