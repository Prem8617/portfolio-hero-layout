// Web Audio API Ambient Sound Synthesizer for High-Precision Focus
// Synthesizes natural, rich ambient soundscapes completely procedurally.

export type SoundType = 'off' | 'brownian' | 'cosmic' | 'binaural' | 'rain';

class AmbientSynthesizer {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private activeNodes: { [key: string]: any[] } = {};
  private currentSound: SoundType = 'off';
  private currentVolume: number = 0.4;
  private analyserNode: AnalyserNode | null = null;

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    
    this.ctx = new AudioContextClass();
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
    this.gainNode.connect(this.ctx.destination);

    // Create analyser for visualizer linking
    this.analyserNode = this.ctx.createAnalyser();
    this.analyserNode.fftSize = 64;
    this.analyserNode.connect(this.gainNode);
  }

  setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.linearRampToValueAtTime(this.currentVolume, this.ctx.currentTime + 0.1);
    }
  }

  getVolume() {
    return this.currentVolume;
  }

  getCurrentSound() {
    return this.currentSound;
  }

  getAudioAnalyser() {
    return this.analyserNode;
  }

  stopAll() {
    Object.keys(this.activeNodes).forEach((sound) => {
      this.activeNodes[sound].forEach((node) => {
        try {
          node.stop();
        } catch (_) {
          try {
            node.disconnect();
          } catch (_) {}
        }
      });
      delete this.activeNodes[sound];
    });
    this.currentSound = 'off';
  }

  play(sound: SoundType) {
    this.init();
    this.stopAll();

    if (!this.ctx || !this.gainNode || !this.analyserNode || sound === 'off') {
      return;
    }

    // Resume AudioContext if suspended (browser behavior)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.currentSound = sound;
    this.activeNodes[sound] = [];

    if (sound === 'brownian') {
      this.createBrownianNoise();
    } else if (sound === 'cosmic') {
      this.createCosmicDrone();
    } else if (sound === 'binaural') {
      this.createBinauralBeats();
    } else if (sound === 'rain') {
      this.createRainSound();
    }
  }

  private createBrownianNoise() {
    if (!this.ctx || !this.analyserNode) return;

    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brownian calculation: filter accumulator
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5; // Compensate for loss of volume
    }

    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Filter to make it warmer
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, this.ctx.currentTime);

    source.connect(filter);
    filter.connect(this.analyserNode);

    source.start(0);
    this.activeNodes['brownian'].push(source, filter);
  }

  private createCosmicDrone() {
    if (!this.ctx || !this.analyserNode) return;

    // Low, soothing synthesizer notes centered on an ambient D minor/major chord
    const frequencies = [73.42, 110.00, 146.83, 220.00]; // D2, A2, D3, A3
    const oscs: OscillatorNode[] = [];
    const filter = this.ctx.createBiquadFilter();
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, this.ctx.currentTime);
    filter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    frequencies.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const oscGain = this.ctx!.createGain();
      
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx!.currentTime);
      // Detune a tiny bit for warmth
      osc.detune.setValueAtTime((idx * 4) - 6, this.ctx!.currentTime);

      // Low volume balancing
      oscGain.gain.setValueAtTime(0.12, this.ctx!.currentTime);

      // LFO volume modulation to simulate drifting space gases
      const lfo = this.ctx!.createOscillator();
      const lfoGain = this.ctx!.createGain();
      lfo.frequency.setValueAtTime(0.08 + idx * 0.04, this.ctx!.currentTime);
      lfoGain.gain.setValueAtTime(0.05, this.ctx!.currentTime);

      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);
      lfo.start();

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(0);

      this.activeNodes['cosmic'].push(osc, lfo, oscGain, lfoGain);
    });

    // Slow sweep LFO filter on the lowpass filter
    const sweepLFO = this.ctx.createOscillator();
    const sweepGain = this.ctx.createGain();
    sweepLFO.frequency.setValueAtTime(0.05, this.ctx.currentTime); // Slow sweep
    sweepGain.gain.setValueAtTime(80, this.ctx.currentTime);

    sweepLFO.connect(sweepGain);
    sweepGain.connect(filter.frequency);
    sweepLFO.start();

    filter.connect(this.analyserNode);

    this.activeNodes['cosmic'].push(filter, sweepLFO, sweepGain);
  }

  private createBinauralBeats() {
    if (!this.ctx || !this.analyserNode) return;

    // Left channel: 200Hz, Right channel: 210Hz (gives a 10Hz Alpha beat for active focus)
    const splitter = this.ctx.createChannelMerger(2);

    const oscL = this.ctx.createOscillator();
    oscL.frequency.setValueAtTime(200, this.ctx.currentTime);
    oscL.type = 'sine';

    const oscR = this.ctx.createOscillator();
    oscR.frequency.setValueAtTime(210, this.ctx.currentTime);
    oscR.type = 'sine';

    const gainL = this.ctx.createGain();
    gainL.gain.setValueAtTime(0.15, this.ctx.currentTime);

    const gainR = this.ctx.createGain();
    gainR.gain.setValueAtTime(0.15, this.ctx.currentTime);

    oscL.connect(gainL);
    oscR.connect(gainR);

    // Merge into distinct stereo channels
    gainL.connect(splitter, 0, 0);
    gainR.connect(splitter, 0, 1);

    splitter.connect(this.analyserNode);

    oscL.start(0);
    oscR.start(0);

    this.activeNodes['binaural'].push(oscL, oscR, gainL, gainR, splitter);
  }

  private createRainSound() {
    if (!this.ctx || !this.analyserNode) return;

    // Rain is white noise modulated with random high-pass filters and soft crackling
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const source = this.ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    // Bandpass filter to isolate rain frequency range
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
    filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

    // Lowpass filter for deep wet ambient rain sound
    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1800, this.ctx.currentTime);

    // Dynamic wind modulation (gusts)
    const windLFO = this.ctx.createOscillator();
    const windGain = this.ctx.createGain();
    windLFO.frequency.setValueAtTime(0.15, this.ctx.currentTime); // slow wind gust cycles
    windGain.gain.setValueAtTime(400, this.ctx.currentTime);

    windLFO.connect(windGain);
    windGain.connect(filter.frequency);
    windLFO.start();

    source.connect(filter);
    filter.connect(lowpass);
    lowpass.connect(this.analyserNode);

    source.start(0);

    this.activeNodes['rain'].push(source, filter, lowpass, windLFO, windGain);
  }
}

export const audioSynth = new AmbientSynthesizer();
