// Procedural Web Audio SFX engine — zero external assets needed
class MemeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rollOsc = null;
    this.rollGain = null;
    this.rollFilter = null;
    this.oiiaTimer = 0;
    this.oiiaStep = 0;
  }

  ensure() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(m) {
    this.muted = m;
    if (m) this.stopRoll();
  }

  playMeowVariant(mood = "normal") {
    if (this.muted) return;
    if (mood === "happy") {
      this.playMeow(690, 960, 0.16, 0.085);
      setTimeout(() => this.playMeow(820, 1080, 0.14, 0.075), 115);
    } else if (mood === "scared") {
      this.playMeow(980, 1340, 0.12, 0.08);
      setTimeout(() => this.playTone(1260, 0.11, "sine", 0.06, 680), 80);
    } else if (mood === "angry") {
      // Spicy cat hiss + low growl
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.18);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.55;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.value = 3200;
      hp.Q.value = 1.6;
      const g = ctx.createGain();
      g.gain.value = 0.14;
      src.connect(hp);
      hp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
      this.playMeow(320, 210, 0.22, 0.075);
    } else {
      this.playMeow(620 + Math.random() * 140, 420, 0.18, 0.08);
    }
  }

  playPurr() {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = 54;
    lfo.frequency.value = 24;
    lfoGain.gain.value = 0.04;
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.38);
    lfo.stop(now + 0.38);
  }

  playCatnipZoom() {
    if (this.muted) return;
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.11, "triangle", 0.085, f * 1.15), i * 32);
    });
    setTimeout(() => this.playMeowVariant("happy"), 120);
  }

  playBoxPop() {
    if (this.muted) return;
    this.playTone(150, 0.13, "triangle", 0.16, 62);
    setTimeout(() => this.playMeowVariant("scared"), 55);
  }

  // Iconic pure-synth cat meme sound for each bowling ball (zero TTS!)
  playBallMemeSound(ballId) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    if (ballId === "oiia") {
      // Snappy bouncy O-I-I-A rhythmic motif
      const pattern = [
        [330, 0, 0.06, "triangle"],
        [392, 65, 0.055, "square"],
        [392, 125, 0.055, "square"],
        [440, 185, 0.08, "triangle"],
        [523, 270, 0.065, "square"],
        [440, 340, 0.06, "triangle"],
        [392, 405, 0.11, "triangle"],
      ];
      pattern.forEach(([f, delay, dur, type]) => {
        setTimeout(() => this.playTone(f, dur, type, type === "square" ? 0.05 : 0.095), delay);
      });
    } else if (ballId === "chonky") {
      // Deep smug bass meow + cool sunglasses glint chime
      this.playMeow(270, 180, 0.28, 0.11);
      setTimeout(() => {
        this.playTone(1318, 0.09, "sine", 0.065);
        this.playTone(1975, 0.16, "triangle", 0.05);
      }, 210);
    } else if (ballId === "banana") {
      // Trembling weeping kitten meow (sad descending vibrato)
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(860, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.38);
      lfo.frequency.value = 18;
      lfoG.gain.value = 26;
      lfo.connect(lfoG);
      lfoG.connect(osc.frequency);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1250, now);
      filter.Q.value = 3.8;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.095, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.44);
      lfo.stop(now + 0.44);
    } else {
      // Mushroom cat: hollow boing + short deadpan "meow?"
      this.playTone(185, 0.16, "sine", 0.14, 410);
      setTimeout(() => this.playMeow(560, 720, 0.13, 0.08), 85);
    }
  }

  // Distinct cat meme sound for each king-oyster-mushroom pin variant
  playPinMemeSound(variant, isBoss = false) {
    if (this.muted) return;
    if (isBoss) {
      this.playMeowVariant("angry");
      setTimeout(() => this.playMeow(230, 140, 0.32, 0.11), 110);
      return;
    }
    if (variant === 0) {
      // Deadpan ginger cat: rising questioning "meow?"
      this.playMeow(540, 740, 0.16, 0.085);
    } else if (variant === 1) {
      // HUH? calico cat: rising surprised double-blip formant
      this.playTone(340, 0.09, "triangle", 0.09, 680);
      setTimeout(() => this.playMeow(460, 880, 0.15, 0.09), 65);
    } else if (variant === 2) {
      // Screaming white cat: comical high panic squeak-meow
      this.playMeowVariant("scared");
    } else {
      // Unimpressed side-eye tabby: flat low "heh... meow"
      this.playTone(260, 0.08, "sawtooth", 0.045, 190);
      setTimeout(() => this.playMeow(330, 240, 0.18, 0.07), 90);
    }
  }

  startRoll(ballId) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    this.stopRoll();

    // Wooden lane low rumble (filtered noise)
    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = ballId === "chonky" ? 110 : 160;

    const gain = ctx.createGain();
    gain.gain.value = 0.01;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();

    this.rollOsc = noise;
    this.rollFilter = filter;
    this.rollGain = gain;
    this.oiiaTimer = 0;
    this.oiiaStep = 0;
  }

  updateRoll(speedRatio, ballId, dt) {
    if (this.muted || !this.ctx || !this.rollGain) return;
    const vol = Math.min(0.18, Math.max(0.0, speedRatio * 0.16));
    this.rollGain.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.04);
    if (this.rollFilter) {
      const baseFreq = ballId === "chonky" ? 85 : 135;
      this.rollFilter.frequency.setTargetAtTime(baseFreq + speedRatio * 140, this.ctx.currentTime, 0.05);
    }

    // Play iconic playful rhythmic blips for OIIA spinning cat
    if (ballId === "oiia" && speedRatio > 0.18) {
      this.oiiaTimer += dt;
      const interval = Math.max(0.065, 0.13 - speedRatio * 0.05);
      if (this.oiiaTimer >= interval) {
        this.oiiaTimer = 0;
        const notes = [330, 392, 392, 440, 330, 523, 392, 440];
        this.playTone(notes[this.oiiaStep % notes.length], 0.055, "triangle", 0.045 * speedRatio);
        this.oiiaStep++;
      }
    } else if (ballId === "banana" && speedRatio > 0.2) {
      this.oiiaTimer += dt;
      if (this.oiiaTimer >= 0.17) {
        this.oiiaTimer = 0;
        this.playMeow(620 + Math.random() * 140, 420, 0.12, 0.035);
      }
    }
  }

  stopRoll() {
    if (this.rollOsc) {
      try {
        this.rollOsc.stop();
        this.rollOsc.disconnect();
      } catch {}
      this.rollOsc = null;
    }
    this.rollGain = null;
    this.rollFilter = null;
  }

  playTone(freq, dur = 0.12, type = "sine", vol = 0.1, endFreq = null) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playRelease(power) {
    this.playTone(180 + power * 180, 0.14, "sine", 0.09, 360 + power * 240);
  }

  playPinHit(intensity = 0.7, withMeow = false) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.28, 0.07 + intensity * 0.18);

    // Crisp wooden clack
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    const f = 520 + Math.random() * 480;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(140 + Math.random() * 90, now + 0.09);
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    // Impact crunch burst
    const len = Math.floor(ctx.sampleRate * 0.06);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const ng = ctx.createGain();
    ng.gain.value = vol * 0.55;
    src.connect(ng);
    ng.connect(ctx.destination);
    src.start(now);

    if (withMeow) {
      const start = 580 + Math.random() * 240;
      const peak = start + 140 + Math.random() * 140;
      this.playMeow(start, peak - 280, 0.16, Math.min(0.09, vol * 0.5));
    }
  }

  playMeow(startFreq = 640, endFreq = 420, dur = 0.2, vol = 0.08) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.24, now + dur * 0.3);
    osc.frequency.exponentialRampToValueAtTime(Math.max(120, endFreq), now + dur);

    filter.type = "bandpass";
    filter.Q.value = 4.2;
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + dur * 0.35);
    filter.frequency.exponentialRampToValueAtTime(650, now + dur);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playStrike(turkey = false) {
    if (this.muted) return;
    const notes = turkey
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => {
        this.playTone(n, 0.28, "triangle", 0.14);
        this.playTone(n * 0.5, 0.32, "sine", 0.08);
      }, i * 75);
    });
    setTimeout(() => this.playMeow(780, 980, 0.26, 0.09), 260);
  }

  playSpare() {
    if (this.muted) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.2, "triangle", 0.11), i * 65);
    });
  }

  playGutter() {
    if (this.muted) return;
    // Sad trombone slide
    const seq = [
      [311.13, 0, 0.22],
      [293.66, 0.24, 0.22],
      [277.18, 0.48, 0.22],
      [261.63, 0.72, 0.48, 220],
    ];
    seq.forEach(([f, delay, dur, endF]) => {
      setTimeout(() => this.playTone(f, dur, "sawtooth", 0.055, endF ?? null), delay * 1000);
    });
    setTimeout(() => this.playMeow(420, 210, 0.36, 0.06), 680);
  }

  playUiTick() {
    this.playTone(720, 0.05, "sine", 0.05, 880);
  }

  playBumperBoing() {
    this.playTone(220, 0.14, "triangle", 0.13, 520);
    setTimeout(() => this.playTone(460, 0.09, "sine", 0.08, 280), 45);
  }

  playArmorClink() {
    this.playTone(980, 0.11, "square", 0.075, 620);
    this.playTone(1540, 0.08, "triangle", 0.06, 880);
  }

  playUltimateActivate() {
    if (this.muted) return;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.2, "sawtooth", 0.065), i * 48);
    });
  }

  playUltimateBoom(kind) {
    if (this.muted) return;
    if (kind === "tornado") {
      [440, 554, 659, 880, 659, 987, 1174].forEach((n, i) => {
        setTimeout(() => this.playTone(n, 0.08, "triangle", 0.09), i * 42);
      });
    } else if (kind === "split") {
      this.playTone(320, 0.12, "sawtooth", 0.12, 860);
      setTimeout(() => this.playTone(540, 0.16, "square", 0.08, 220), 60);
    } else if (kind === "wave") {
      this.playTone(240, 0.42, "sine", 0.14, 90);
      setTimeout(() => this.playMeow(720, 380, 0.3, 0.08), 80);
    } else {
      // meteor slam
      this.playTone(180, 0.45, "sawtooth", 0.18, 42);
      this.playPinHit(1.0, true);
    }
  }

  playStageClear() {
    if (this.muted) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.25, "triangle", 0.13), i * 85);
    });
  }
}

window.MemeAudio = MemeAudio;
