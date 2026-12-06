export class WorldAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private engine: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private dayGain: GainNode | null = null;
  private nightGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private roadGain: GainNode | null = null;
  private previousSpeed = 0;
  private nodes: AudioNode[] = [];

  start(): boolean {
    if (this.context) { void this.context.resume(); return true; }
    let context: AudioContext;
    try { context = new AudioContext(); } catch { return false; }
    this.context = context;
    const master = context.createGain(); master.gain.value = 0; master.connect(context.destination); this.master = master;
    const engine = context.createOscillator(); engine.type = "sawtooth"; engine.frequency.value = 58;
    const engineFilter = context.createBiquadFilter(); engineFilter.type = "lowpass"; engineFilter.frequency.value = 260;
    const engineGain = context.createGain(); engineGain.gain.value = 0.025;
    engine.connect(engineFilter); engineFilter.connect(engineGain); engineGain.connect(master); engine.start();
    this.engine = engine; this.engineGain = engineGain; this.nodes.push(engine, engineFilter, engineGain);

    const noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const channel = noise.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
    const wind = context.createBufferSource(); wind.buffer = noise; wind.loop = true;
    const windFilter = context.createBiquadFilter(); windFilter.type = "lowpass"; windFilter.frequency.value = 190;
    const windGain = context.createGain(); windGain.gain.value = 0.05;
    wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(master); wind.start();
    this.windGain = windGain; this.nodes.push(wind, windFilter, windGain);

    const day = context.createBufferSource(); day.buffer = noise; day.loop = true;
    const dayFilter = context.createBiquadFilter(); dayFilter.type = "bandpass"; dayFilter.frequency.value = 940; dayFilter.Q.value = 0.65;
    const dayGain = context.createGain(); dayGain.gain.value = 0;
    day.connect(dayFilter); dayFilter.connect(dayGain); dayGain.connect(master); day.start();
    this.dayGain = dayGain; this.nodes.push(day, dayFilter, dayGain);

    const rain = context.createBufferSource(); rain.buffer = noise; rain.loop = true;
    const rainFilter = context.createBiquadFilter(); rainFilter.type = "bandpass"; rainFilter.frequency.value = 2100; rainFilter.Q.value = .5;
    const rainGain = context.createGain(); rainGain.gain.value = 0;
    rain.connect(rainFilter); rainFilter.connect(rainGain); rainGain.connect(master); rain.start();
    this.rainGain = rainGain; this.nodes.push(rain, rainFilter, rainGain);

    const water = context.createBufferSource(); water.buffer = noise; water.loop = true;
    const waterFilter = context.createBiquadFilter(); waterFilter.type = "lowpass"; waterFilter.frequency.value = 580;
    const waterGain = context.createGain(); waterGain.gain.value = .018;
    water.connect(waterFilter); waterFilter.connect(waterGain); waterGain.connect(master); water.start();
    this.waterGain = waterGain; this.nodes.push(water, waterFilter, waterGain);

    const road = context.createBufferSource(); road.buffer = noise; road.loop = true;
    const roadFilter = context.createBiquadFilter(); roadFilter.type = "bandpass"; roadFilter.frequency.value = 360; roadFilter.Q.value = .7;
    const roadGain = context.createGain(); roadGain.gain.value = 0;
    road.connect(roadFilter); roadFilter.connect(roadGain); roadGain.connect(master); road.start();
    this.roadGain = roadGain; this.nodes.push(road, roadFilter, roadGain);

    const night = context.createOscillator(); night.type = "sine"; night.frequency.value = 4200;
    const nightGate = context.createGain(); nightGate.gain.value = 0.5;
    const nightGain = context.createGain(); nightGain.gain.value = 0;
    const pulse = context.createOscillator(); pulse.frequency.value = 8; const pulseDepth = context.createGain(); pulseDepth.gain.value = 0.45;
    pulse.connect(pulseDepth); pulseDepth.connect(nightGate.gain);
    night.connect(nightGate); nightGate.connect(nightGain); nightGain.connect(master); night.start(); pulse.start();
    this.nightGain = nightGain; this.nodes.push(night, nightGate, nightGain, pulse, pulseDepth);
    return true;
  }

  update({ muted, volume, speed, shore, night, rain }: { muted: boolean; volume: number; speed: number; shore: number; night: boolean; rain: boolean }) {
    const context = this.context; if (!context) return;
    const now = context.currentTime;
    this.master?.gain.setTargetAtTime(muted || document.hidden ? 0 : volume * 0.45, now, 0.22);
    this.engine?.frequency.setTargetAtTime(58 + Math.min(speed, 105) * 1.3, now, 0.08);
    this.engineGain?.gain.setTargetAtTime(0.018 + Math.min(speed, 105) / 2100, now, 0.12);
    this.dayGain?.gain.setTargetAtTime(night ? 0 : 0.035, now, 0.7);
    this.nightGain?.gain.setTargetAtTime(night ? 0.008 : 0, now, 0.7);
    this.windGain?.gain.setTargetAtTime(0.025 + Math.min(speed, 105) / 2200, now, 0.4);
    this.rainGain?.gain.setTargetAtTime(rain ? .08 : 0, now, .8);
    this.waterGain?.gain.setTargetAtTime((rain ? .008 : .01) + Math.max(0,Math.min(1,shore))*.034, now, 1.5);
    const braking = this.previousSpeed - speed > 3;
    this.roadGain?.gain.setTargetAtTime(Math.min(speed, 105) / 1600 + (braking ? .045 : 0), now, .18);
    this.previousSpeed = speed;
    if (document.hidden) void context.suspend();
    else if (!muted && context.state === "suspended") void context.resume();
  }

  confirm() {
    const context = this.context; const master = this.master; if (!context || !master) return;
    const tone = context.createOscillator(); const gain = context.createGain();
    tone.type = "sine"; tone.frequency.setValueAtTime(660, context.currentTime); tone.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.11);
    gain.gain.setValueAtTime(0, context.currentTime); gain.gain.linearRampToValueAtTime(0.1, context.currentTime + 0.01); gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.18);
    tone.connect(gain); gain.connect(master); tone.start(); tone.stop(context.currentTime + 0.2);
  }

  dispose() { this.nodes.forEach((node) => { if ("stop" in node) try { (node as OscillatorNode).stop(); } catch { /* already stopped */ } node.disconnect(); }); void this.context?.close(); this.context = null; }
}
