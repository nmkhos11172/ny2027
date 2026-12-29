/* ============================================================
   Web Audio Synthesizer — Zero-dependency Festive SFX
   ============================================================ */
window.GameAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', gainVal = 0.14, freqEnd = null, delay = 0) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function noise(duration, gainVal = 0.08, highpass = 1200) {
    const c = ensure();
    if (!c) return;
    const sampleRate = c.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = c.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.45));
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = highpass;
    const gain = c.createGain();
    gain.gain.value = gainVal;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    pop() {
      tone(420, 0.09, 'triangle', 0.15, 760);
    },
    boing() {
      tone(220, 0.24, 'sine', 0.18, 620);
      tone(620, 0.16, 'triangle', 0.12, 310, 0.1);
    },
    tick() {
      tone(880, 0.035, 'square', 0.06, 600);
    },
    bonk() {
      tone(320, 0.1, 'triangle', 0.2, 120);
      tone(540, 0.08, 'sine', 0.12, 820, 0.03);
    },
    buzz() {
      tone(160, 0.22, 'sawtooth', 0.12, 95);
    },
    rattle() {
      noise(0.06, 0.12, 1800);
      tone(520 + Math.random() * 260, 0.04, 'triangle', 0.07);
    },
    scratch() {
      noise(0.045, 0.05, 3000);
    },
    screech() {
      tone(980, 0.18, 'sawtooth', 0.1, 240);
      tone(260, 0.22, 'triangle', 0.15, 520, 0.14);
    },
    stamp() {
      tone(140, 0.12, 'triangle', 0.24, 65);
      noise(0.07, 0.1, 900);
    },
    fanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        tone(n, 0.24, 'triangle', 0.15, null, idx * 0.09);
      });
      setTimeout(() => {
        noise(0.18, 0.1, 1400);
      }, 280);
    },
  };
})();
