class DailoSynth {
  constructor() {
    this.ctx = null;
    this.currentCustomAudio = null;
    this.stopTimer = null;
  }
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playCustom(url) {
    try {
      this.stopCustom();
      const audio = new Audio(url);
      audio.volume = 0.95;
      this.currentCustomAudio = audio;
      
      // Auto-cap to 15 seconds max (or clip length, whichever is smaller)
      clearTimeout(this.stopTimer);
      this.stopTimer = setTimeout(() => {
        this.stopTimer = null;
        if (this.currentCustomAudio === audio) {
          audio.pause();
          this.currentCustomAudio = null;
        }
      }, 15000);
      
      audio.onended = () => {
        clearTimeout(this.stopTimer);
        this.stopTimer = null;
        if (this.currentCustomAudio === audio) this.currentCustomAudio = null;
      };
      
      audio.play().catch(e => console.warn("Audio play error:", e));
    } catch(e) {
      console.warn("Custom audio error:", e);
    }
  }

  stopCustom() {
    clearTimeout(this.stopTimer);
    this.stopTimer = null;
    if (this.currentCustomAudio) {
      try {
        this.currentCustomAudio.onended = null;
        this.currentCustomAudio.pause();
        this.currentCustomAudio.removeAttribute("src");
      } catch(e) {}
      this.currentCustomAudio = null;
    }
  }

  play(profile, type, customSounds) {
    // Check if custom sound should be played
    const isFocus = (type === "focus_end" || type === "countdown_end");
    const isBreak = (type === "break_end");
    
    let customObj = null;
    if (customSounds) {
      if (isFocus && customSounds.focus) customObj = customSounds.focus;
      if (isBreak && customSounds.break) customObj = customSounds.break;
    }
    
    if (profile === "custom" && customObj && (customObj.dataUrl || customObj.path)) {
      this.playCustom(customObj.dataUrl || customObj.path);
      return;
    }

    if (!["zen", "chime", "digital", "pluck"].includes(profile)) return;

    // Built-in synth sounds
    this.init();
    const t = this.ctx.currentTime;
    
    if (profile === "zen") {
      // Deep sine wave gong
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'break_end' ? 220 : 164.81, t); // A3 or E3
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.6, t + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 4.0);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 4.0);
    } 
    else if (profile === "chime") {
      // Soft triangle chime (two tones)
      const playTone = (freq, delay) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t + delay);
        gain.gain.linearRampToValueAtTime(0.4, t + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, t + delay + 2.0);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + 2.0);
      };
      if (type === 'break_end') {
        playTone(523.25, 0); // C5
        playTone(659.25, 0.3); // E5
      } else {
        playTone(880.00, 0); // A5
        playTone(1046.50, 0.3); // C6
      }
    }
    else if (profile === "digital") {
      // Classic square double-beep
      const playBeep = (freq, delay) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, t + delay);
        gain.gain.setValueAtTime(0.2, t + delay + 0.01);
        gain.gain.setValueAtTime(0.2, t + delay + 0.15);
        gain.gain.linearRampToValueAtTime(0, t + delay + 0.16);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t + delay);
        osc.stop(t + delay + 0.2);
      };
      playBeep(type === 'break_end' ? 600 : 800, 0);
      playBeep(type === 'break_end' ? 600 : 800, 0.3);
    }
    else if (profile === "pluck") {
      // Filtered sawtooth
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      
      osc.type = 'sawtooth';
      osc.frequency.value = type === 'break_end' ? 329.63 : 440; // E4 or A4
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, t);
      filter.frequency.exponentialRampToValueAtTime(200, t + 1.0);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.5, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.5);
    }
  }
}

window.dailoSynth = new DailoSynth();
