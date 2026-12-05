import { Track } from '../types';

type PresetName = Track['synthPreset'];

interface PresetConfig {
  roots: number[];
  scaleOffsets: number[];
  waveType: OscillatorType;
  subType: OscillatorType;
  filterFreq: number;
  subdivision: number;
}

const PRESETS: Record<PresetName, PresetConfig> = {
  cinematic: {
    roots: [146.83, 116.54, 130.81, 110.0], // Dm - Bb - C - A
    scaleOffsets: [0, 3, 7, 10, 12, 15],
    waveType: 'triangle',
    subType: 'sine',
    filterFreq: 1400,
    subdivision: 2,
  },
  cyberpunk: {
    roots: [92.5, 92.5, 110.0, 123.47], // F#m - F#m - A - B
    scaleOffsets: [0, 7, 12, 15, 19, 24],
    waveType: 'sawtooth',
    subType: 'square',
    filterFreq: 1850,
    subdivision: 4,
  },
  romantic: {
    roots: [130.81, 174.61, 196.0, 164.81], // C - F - G - Em
    scaleOffsets: [0, 4, 7, 11, 12, 16],
    waveType: 'sine',
    subType: 'triangle',
    filterFreq: 1200,
    subdivision: 2,
  },
  trance: {
    roots: [98.0, 116.54, 130.81, 146.83], // Gm - Bb - C - Dm
    scaleOffsets: [0, 12, 7, 15, 19, 24],
    waveType: 'sawtooth',
    subType: 'triangle',
    filterFreq: 2200,
    subdivision: 4,
  },
  ambient: {
    roots: [110.0, 130.81, 146.83, 164.81], // Am - C - Dm - Em
    scaleOffsets: [0, 7, 12, 15, 19],
    waveType: 'sine',
    subType: 'sine',
    filterFreq: 820,
    subdivision: 1,
  },
  epic: {
    roots: [82.41, 123.47, 130.81, 110.0], // Em - B - C - A
    scaleOffsets: [0, 7, 12, 14, 15, 19],
    waveType: 'sawtooth',
    subType: 'triangle',
    filterFreq: 1650,
    subdivision: 2,
  },
};

class SpatialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private currentVolume = 0.75;
  private activePreset: PresetName = 'cinematic';
  private activeBpm = 92;

  private ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.currentVolume * 0.25;
      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 1400;
      this.filterNode.Q.value = 1.4;
      this.filterNode.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setVolume(vol: number) {
    this.currentVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume * 0.25, this.ctx.currentTime, 0.04);
    }
  }

  public start(preset: PresetName, bpm: number) {
    this.stop();
    this.ensureContext();
    if (!this.ctx || !this.filterNode) return;

    this.activePreset = preset;
    this.activeBpm = bpm;
    const cfg = PRESETS[preset];
    this.filterNode.frequency.setTargetAtTime(cfg.filterFreq, this.ctx.currentTime, 0.08);

    const intervalMs = Math.max(110, Math.round((60 / Math.max(60, this.activeBpm) / cfg.subdivision) * 1000));
    this.triggerStep();
    this.stepTimer = window.setInterval(() => {
      this.triggerStep();
    }, intervalMs);
  }

  public stop() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private triggerStep() {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    const cfg = PRESETS[this.activePreset];
    const barIdx = Math.floor(this.stepIndex / 8) % cfg.roots.length;
    const rootFreq = cfg.roots[barIdx];

    // Warm pad/bass on downbeats
    if (this.stepIndex % 4 === 0) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = cfg.subType;
      bassOsc.frequency.setValueAtTime(rootFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.32, now + 0.05);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      bassOsc.connect(bassGain);
      bassGain.connect(this.filterNode);
      bassOsc.start(now);
      bassOsc.stop(now + 0.95);
    }

    // Harmonic arpeggio voice
    const noteOffset = cfg.scaleOffsets[this.stepIndex % cfg.scaleOffsets.length];
    const leadFreq = rootFreq * 2 * Math.pow(2, noteOffset / 12);
    const osc = this.ctx.createOscillator();
    const noteGain = this.ctx.createGain();
    osc.type = cfg.waveType;
    osc.frequency.setValueAtTime(leadFreq, now);

    const decay = this.activePreset === 'ambient' ? 1.4 : 0.42;
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.22, now + 0.025);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + decay);

    osc.connect(noteGain);
    noteGain.connect(this.filterNode);
    osc.start(now);
    osc.stop(now + decay + 0.05);

    this.stepIndex += 1;
  }
}

export const audioEngine = new SpatialAudioEngine();

export function downloadLicenseCertificate(title: string, licenseCode: string, holderName: string) {
  const content = [
    '====================================================',
    '        PERSIAN AI MUZIC — OFFICIAL LICENSE         ',
    '====================================================',
    `License Code : ${licenseCode}`,
    `Track / Work : ${title}`,
    `License Holder: ${holderName}`,
    'Rights       : 100% Royalty-Free Commercial Usage',
    'Format       : 24-bit WAV Studio Master + Stems',
    `Issued At    : ${new Date().toISOString().slice(0, 10)}`,
    'Verified By  : Persian AI Muzic Studio Registry',
    '====================================================',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${licenseCode}-license-certificate.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadSynthesizedWavSample(filename: string, baseFreq = 220) {
  const sampleRate = 22050;
  const duration = 3;
  const numSamples = sampleRate * duration;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const env = Math.sin((Math.PI * t) / duration);
    const wave =
      0.4 * Math.sin(2 * Math.PI * baseFreq * t) +
      0.25 * Math.sin(2 * Math.PI * (baseFreq * 1.5) * t) +
      0.15 * Math.sin(2 * Math.PI * (baseFreq * 2) * t);
    const sample = Math.max(-1, Math.min(1, wave * env));
    view.setInt16(44 + i * 2, sample * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.wav`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
