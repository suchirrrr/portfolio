import { useRef, type Dispatch, type SetStateAction } from "react";
import type { StudioDestination } from "../types/studio";
import type { DriveInput } from "../vehicle/controls/useDriveInput";
import type { TimePreset } from "../world/environment/time";
import type { Destination, DestinationId } from "../world/destinations/registry";
import type { WeatherPreset } from "../world/environment/weather";
import { QuickAccess } from "./QuickAccess";
import { MiniMap } from "./MiniMap";
import type { QualityChoice } from "../types/graphics";

type Props = {
  nearDestination: Destination | null; speed: number; timePreset: TimePreset; onTimePreset: (value: TimePreset) => void;
  position: { x: number; z: number; yaw: number }; hasDriven: boolean; onTravel: (id: DestinationId) => void;
  weather: WeatherPreset; onWeather: (value: WeatherPreset) => void;
  muted: boolean; audioUnavailable: boolean; onMuted: () => void; volume: number; onVolume: (value: number) => void;
  quality: QualityChoice; onQuality: (value: QualityChoice) => void;
  onReset: () => void; onInteract: () => void;
  touchInput: DriveInput; onTouchInput: Dispatch<SetStateAction<DriveInput>>;
  tutorial: boolean; onDismissTutorial: () => void; onNavigate: (section: StudioDestination) => void;
};

function TouchButton({ label, field, value, onTouchInput }: { label: string; field: keyof DriveInput; value: number | boolean; onTouchInput: Dispatch<SetStateAction<DriveInput>> }) {
  const update = (pressed: boolean) => onTouchInput((current) => ({ ...current, [field]: pressed ? value : field === "handbrake" ? false : 0 }));
  return <button type="button" className="v3-touch-button" aria-label={label} onContextMenu={(event) => event.preventDefault()} onDragStart={(event) => event.preventDefault()} onPointerDown={(event) => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); update(true); }} onPointerUp={() => update(false)} onPointerCancel={() => update(false)} onLostPointerCapture={() => update(false)}>{label}</button>;
}

export function GameHud({ nearDestination, position, hasDriven, onTravel, speed, timePreset, onTimePreset, weather, onWeather, muted, audioUnavailable, onMuted, volume, onVolume, quality, onQuality, onReset, onInteract, onTouchInput, tutorial, onDismissTutorial, onNavigate }: Props) {
  const mobileNav = useRef<HTMLDetailsElement>(null);
  return <>
    <section className={`v3-intro${hasDriven ? " v3-intro--compact" : ""}`} id="top" aria-label="Introduction">
      <p className="v3-eyebrow">AN INTERACTIVE PORTFOLIO / 2026</p>
      <h1>Build beyond<br /><em>the screen.</em></h1>
      <p>I'm Suchir. Take the wheel and explore what I make.</p>
    </section>
    <MiniMap position={position} location={nearDestination?.name ?? "Coastal Garage"} onTravel={onTravel} />
    <div className="v3-speed" aria-label={`Speed ${speed} kilometres per hour`}><strong>{String(speed).padStart(2,"0")}</strong><span>KM/H</span></div>
    {nearDestination && <button type="button" className={`v3-interact${tutorial ? " v3-interact--tutorial" : ""}`} onClick={onInteract}><kbd>E</kbd><span>EXPLORE {nearDestination.name.toUpperCase()}</span></button>}
    <div className="v3-controls">
      <button type="button" onClick={onReset} title="Reset vehicle (R)">↺ <span>RESET</span></button>
      <details className="v3-settings"><summary>SETTINGS <span aria-hidden="true">⌄</span></summary><div className="v3-settings-panel">
      <label className="v3-select-label">LIGHT
        <select value={timePreset} onChange={(event) => onTimePreset(event.target.value as TimePreset)} aria-label="Environment lighting">
          <option value="auto">LOCAL TIME</option><option value="sunrise">SUNRISE</option><option value="day">DAY</option><option value="sunset">SUNSET</option><option value="night">NIGHT</option>
        </select>
      </label>
      <label className="v3-select-label">WEATHER
        <select value={weather} onChange={(event) => onWeather(event.target.value as WeatherPreset)} aria-label="Simulated weather"><option value="clear">CLEAR</option><option value="cloudy">CLOUDY</option><option value="rain">LIGHT RAIN</option><option value="fog">FOG</option></select>
      </label>
      <label className="v3-select-label v3-quality">DETAIL
        <select value={quality} onChange={(event) => onQuality(event.target.value as QualityChoice)} aria-label="Graphics quality"><option value="auto">AUTO</option><option value="low">LOW</option><option value="medium">MEDIUM</option><option value="high">HIGH</option></select>
      </label>
      <button type="button" onClick={onMuted} disabled={audioUnavailable} aria-label={audioUnavailable ? "Audio unavailable" : muted ? "Enable audio" : "Mute audio"}>{muted ? "◌" : "◉"} <span>{audioUnavailable ? "AUDIO UNAVAILABLE" : muted ? "SOUND OFF" : "SOUND ON"}</span></button>
      <label className="v3-volume">VOL <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => onVolume(Number(event.target.value))} aria-label="Audio volume" /></label>
      </div></details>
    </div>
    {tutorial && <section className="v3-tutorial" aria-label="Driving guide"><button className="v3-tutorial-close" onClick={onDismissTutorial} aria-label="Dismiss driving guide">×</button><span className="v3-eyebrow">WELCOME TO THE COAST</span><h2>Start at the garage.</h2><p className="v3-tutorial-desktop">Follow the main road through the coastal world. The car gently follows the route; steer into a destination's short entrance when you want to stop. Quick Access opens every section immediately.</p><p className="v3-tutorial-phone">Tap Drive to explore, or open any section from the menu.</p><div className="v3-key-row"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Drive</span><span><kbd>SPACE</kbd> Brake</span><span><kbd>E</kbd> Explore</span></div><button className="v3-tutorial-start" onClick={onDismissTutorial}>LET'S DRIVE <span>↗</span></button></section>}
    <details ref={mobileNav} className="v3-mobile-nav"><summary>Explore sections <span aria-hidden="true">⌄</span></summary><QuickAccess onNavigate={(section) => { mobileNav.current?.removeAttribute("open"); onNavigate(section); }} /></details>
    <div className={`v3-touch-controls${tutorial ? " v3-touch-controls--tutorial" : ""}`} aria-label="Driving controls">
      <div className="v3-touch-steer"><TouchButton label="◀" field="steer" value={1} onTouchInput={onTouchInput} /><TouchButton label="▶" field="steer" value={-1} onTouchInput={onTouchInput} /></div>
      <div className="v3-touch-pedals"><TouchButton label="BRAKE" field="throttle" value={-1} onTouchInput={onTouchInput} /><TouchButton label="GO" field="throttle" value={1} onTouchInput={onTouchInput} /></div>
    </div>
  </>;
}
