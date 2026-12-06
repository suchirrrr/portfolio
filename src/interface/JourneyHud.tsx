import type { Dispatch, SetStateAction } from "react";
import { stops, type JourneyStop } from "../journey/route";
import type { DriveInput } from "../vehicle/controls/useDriveInput";
import type { TimePreset } from "../world/environment/time";
import type { WeatherPreset } from "../world/environment/weather";
import type { QualityChoice } from "../types/graphics";

type Props = { current: JourneyStop; speed: number; onTravel: (id: string) => void; onOpen: (id: string) => void; onResume: () => void; timePreset: TimePreset; onTimePreset: (value: TimePreset) => void; weather: WeatherPreset; onWeather: (value: WeatherPreset) => void; muted: boolean; audioUnavailable: boolean; onMuted: () => void; volume: number; onVolume: (value: number) => void; quality: QualityChoice; onQuality: (value: QualityChoice) => void; onReset: () => void; onTouchInput: Dispatch<SetStateAction<DriveInput>> };

export function JourneyHud({ current, speed, onTravel, onOpen, onResume, timePreset, onTimePreset, weather, onWeather, muted, audioUnavailable, onMuted, volume, onVolume, quality, onQuality, onReset, onTouchInput }: Props) {
  const currentIndex = stops.findIndex((stop) => stop.id === current.id);
  const press = (throttle: number) => ({ onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => { event.currentTarget.setPointerCapture(event.pointerId); onTouchInput((input) => ({ ...input, throttle })); }, onPointerUp: () => onTouchInput((input) => ({ ...input, throttle: 0 })), onPointerCancel: () => onTouchInput((input) => ({ ...input, throttle: 0 })), onLostPointerCapture: () => onTouchInput((input) => ({ ...input, throttle: 0 })) });
  return <>
    <nav className="journey-nav" aria-label="Portfolio sections">
      {stops.map((stop, index) => <div className={stop.id === current.id ? "journey-nav-stop is-current" : "journey-nav-stop"} key={stop.id}>
        <button type="button" aria-label={`Go to ${stop.title}`} aria-current={stop.id === current.id ? "step" : undefined} onClick={() => onTravel(stop.id)}><span>{String(index + 1).padStart(2, "0")}</span>{stop.title}</button>
        <button className="journey-nav-read" type="button" aria-label={`Read ${stop.title}`} onClick={() => onOpen(stop.id)}>Read ↗</button>
      </div>)}
      <button className="journey-resume" type="button" onClick={onResume}>View resume ↗</button>
    </nav>
    <section className="journey-card" aria-live="polite" aria-label="Current portfolio stop">
      <div className="journey-progress"><span>{String(currentIndex + 1).padStart(2, "0")} / 07</span><span>{speed > 1 ? `${speed} km/h` : "THE JOURNEY"}</span></div>
      <p className="journey-eyebrow">{current.eyebrow}</p><h1>{current.title}</h1><p>{current.summary}</p>
      <button className="journey-open" type="button" onClick={() => onOpen(current.id)}>Explore {current.title} <span>↗</span></button>
      <small>W / ↑ forward · S / ↓ reverse · scroll to move · E to explore</small>
    </section>
    <div className="journey-tools">
      <button type="button" onClick={onMuted} aria-label={muted ? "Turn sound on" : "Mute sound"}>{muted ? "Sound off" : "Sound on"}</button>
      <details><summary>Settings</summary><div className="journey-settings">
        <label>Time <select value={timePreset} onChange={(event) => onTimePreset(event.target.value as TimePreset)}><option value="auto">Local time</option><option value="sunrise">Sunrise</option><option value="day">Day</option><option value="sunset">Sunset</option><option value="night">Night</option></select></label>
        <label>Weather <select value={weather} onChange={(event) => onWeather(event.target.value as WeatherPreset)}><option value="clear">Clear</option><option value="cloudy">Cloudy</option><option value="rain">Rain</option><option value="fog">Fog</option></select></label>
        <label>Quality <select value={quality} onChange={(event) => onQuality(event.target.value as QualityChoice)}><option value="auto">Auto</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
        <label>Volume <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => onVolume(Number(event.target.value))} /></label>
        <button type="button" onClick={onReset}>Return to start</button>
        {audioUnavailable && <p>Sound is unavailable in this browser.</p>}
      </div></details>
    </div>
    <div className="journey-mobile-controls" aria-label="Driving controls"><button type="button" {...press(-1)}>← REVERSE</button><button type="button" {...press(1)}>FORWARD →</button></div>
  </>;
}
