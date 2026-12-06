export type TimePreset = "auto" | "sunrise" | "day" | "sunset" | "night";
type Palette = { sky: string; fog: string; ambient: string; sun: string; sunPower: number; ambientPower: number; lamp: number; window: number; headlight: number };

export const palettes: Record<Exclude<TimePreset, "auto">, Palette> = {
  sunrise: { sky: "#a9a8b1", fog: "#c5aa9b", ambient: "#d8b8a3", sun: "#ffd29d", sunPower: 1.6, ambientPower: 1.45, lamp: 0.9, window: 0.4, headlight: 0.25 },
  day: { sky: "#86afbf", fog: "#bdd0c8", ambient: "#dfecdf", sun: "#fff3d5", sunPower: 2.45, ambientPower: 1.75, lamp: 0, window: 0.18, headlight: 0 },
  sunset: { sky: "#665f82", fog: "#ad8795", ambient: "#b8a4bd", sun: "#ffb86e", sunPower: 1.55, ambientPower: 1.05, lamp: 1.5, window: 0.7, headlight: 0.55 },
  night: { sky: "#202b51", fog: "#4b5784", ambient: "#a2a8d1", sun: "#a6b6ec", sunPower: 1.2, ambientPower: 1.58, lamp: 3.3, window: 1.9, headlight: 1.8 },
};

export function localTimePhase(now: Date = new Date()): { from: Exclude<TimePreset, "auto">; to: Exclude<TimePreset, "auto">; mix: number } {
  const hour = now.getHours() + now.getMinutes() / 60;
  if (hour < 5) return { from: "night", to: "night", mix: 0 };
  if (hour < 6) return { from: "night", to: "sunrise", mix: hour - 5 };
  if (hour < 8) return { from: "sunrise", to: "day", mix: (hour - 6) / 2 };
  if (hour < 16.5) return { from: "day", to: "day", mix: 0 };
  if (hour < 18) return { from: "day", to: "sunset", mix: (hour - 16.5) / 1.5 };
  if (hour < 19) return { from: "sunset", to: "night", mix: hour - 18 };
  return { from: "night", to: "night", mix: 0 };
}

export function environmentFor(preset: TimePreset) {
  if (preset !== "auto") return { ...palettes[preset], phase: preset };
  const { from, to, mix } = localTimePhase();
  const a = palettes[from], b = palettes[to];
  const blend = (x: number, y: number) => x + (y - x) * mix;
  const color = (x: string, y: string) => {
    const start = parseInt(x.slice(1), 16), end = parseInt(y.slice(1), 16);
    const channel = (shift: number) => Math.round(blend((start >> shift) & 255, (end >> shift) & 255)).toString(16).padStart(2, "0");
    return `#${channel(16)}${channel(8)}${channel(0)}`;
  };
  return { sky: color(a.sky,b.sky), fog: color(a.fog,b.fog), ambient: color(a.ambient,b.ambient), sun: color(a.sun,b.sun), sunPower: blend(a.sunPower, b.sunPower), ambientPower: blend(a.ambientPower, b.ambientPower), lamp: blend(a.lamp, b.lamp), window: blend(a.window, b.window), headlight: blend(a.headlight, b.headlight), phase: from };
}
