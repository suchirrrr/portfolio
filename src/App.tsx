import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ContentPanel } from "./interface/ContentPanel";
import { JourneyHud } from "./interface/JourneyHud";
import type { StudioDestination } from "./types/studio";
import { environmentFor, type TimePreset } from "./world/environment/time";
import { WorldAudio } from "./audio/WorldAudio";
import { journeySpawn } from "./journey/drive";
import { nearestStop, stopById, stops, type JourneyStop } from "./journey/route";
import type { WeatherPreset } from "./world/environment/weather";
import type { QualityChoice } from "./types/graphics";

const PortfolioFallback = lazy(() => import("./content/PortfolioFallback"));
const WorldCanvas = lazy(() => import("./interface/WorldCanvas").then((module) => ({ default: module.WorldCanvas })));

function App() {
  const [activeSection, setActiveSection] = useState<StudioDestination | null>(null);
  const [showFallback, setShowFallback] = useState(() => new URLSearchParams(window.location.search).get("view") === "text");
  const [nearStop, setNearStop] = useState<JourneyStop>(stops[0]);
  const [speed, setSpeed] = useState(0);
  const [position, setPosition] = useState(() => { const { x, z, yaw } = journeySpawn(); return { x, z, yaw }; });
  const [travelRequest, setTravelRequest] = useState<{ id: string; nonce: number } | null>(null);
  const [timePreset, setTimePreset] = useState<TimePreset>("auto");
  const [weather, setWeather] = useState<WeatherPreset>("clear");
  const [muted, setMuted] = useState(true);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [volume, setVolume] = useState(.45);
  const [quality, setQuality] = useState<QualityChoice>("auto");
  const [, setClockMinute] = useState(0);
  const [touchInput, setTouchInput] = useState({ throttle: 0, steer: 0, handbrake: false });
  const [resetCount, setResetCount] = useState(0);
  const triggerRef = useRef<HTMLElement | null>(null);
  const audio = useRef<WorldAudio | null>(null);

  useEffect(() => { if (timePreset !== "auto") return; const timer = window.setInterval(() => setClockMinute((minute) => minute + 1), 60_000); return () => window.clearInterval(timer); }, [timePreset]);
  useEffect(() => { audio.current?.update({ muted, volume, speed, shore: .15, night: environmentFor(timePreset).phase === "night", rain: weather === "rain" }); }, [muted, volume, speed, timePreset, weather, position]);
  useEffect(() => () => audio.current?.dispose(), []);

  const toggleSound = () => { if (muted) { audio.current ??= new WorldAudio(); if (!audio.current.start()) { setAudioUnavailable(true); return; } } setMuted((value) => !value); };
  const travelTo = useCallback((id: string) => setTravelRequest((previous) => ({ id, nonce: (previous?.nonce ?? 0) + 1 })), []);
  const openSection = useCallback((section: StudioDestination) => { const focused = document.activeElement; triggerRef.current = focused instanceof HTMLElement && focused !== document.body ? focused : null; setTouchInput({ throttle: 0, steer: 0, handbrake: false }); setActiveSection(section); audio.current?.confirm(); }, []);
  const visitStop = useCallback((id: string) => { const stop = stopById(id); if (stop?.section) openSection(stop.section); }, [openSection]);
  const closeSection = useCallback(() => { setActiveSection(null); requestAnimationFrame(() => (triggerRef.current ?? document.querySelector<HTMLButtonElement>(".journey-nav button"))?.focus()); }, []);
  useEffect(() => { if (activeSection) return; const onKey = (event: KeyboardEvent) => { if (event.target instanceof HTMLElement && event.target.closest("button, input, select, textarea, a")) return; if (event.code === "KeyE") { event.preventDefault(); visitStop(nearStop.id); } if (event.code === "KeyR") { event.preventDefault(); setResetCount((count) => count + 1); } }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [activeSection, nearStop, visitStop]);

  if (showFallback) return <Suspense fallback={<div className="v2-fallback-loading" role="status">Opening portfolio…</div>}><PortfolioFallback onWorld={() => setShowFallback(false)} /></Suspense>;
  return <main className="v3-app journey-app">
    <Suspense fallback={<div className="v3-loading" role="status">Preparing your journey…</div>}><WorldCanvas activeSection={activeSection} onVisit={visitStop} onFallback={() => setShowFallback(true)} onNearStop={setNearStop} onSpeed={setSpeed} onPosition={setPosition} travelRequest={travelRequest} timePreset={timePreset} weather={weather} quality={quality} touchInput={touchInput} resetCount={resetCount} /></Suspense>
    <header className="journey-header"><button className="journey-brand" type="button" onClick={() => travelTo("welcome")} aria-label="Return to Welcome">SUCHIR<span>.DEV</span></button><span>AN INTERACTIVE PORTFOLIO</span><button type="button" onClick={() => setShowFallback(true)}>Text view ↗</button></header>
    <JourneyHud current={nearestStop(position.z)} speed={speed} onTravel={travelTo} onOpen={visitStop} onResume={() => openSection("resume")} timePreset={timePreset} onTimePreset={setTimePreset} weather={weather} onWeather={setWeather} muted={muted} audioUnavailable={audioUnavailable} onMuted={toggleSound} volume={volume} onVolume={setVolume} quality={quality} onQuality={setQuality} onReset={() => setResetCount((count) => count + 1)} onTouchInput={setTouchInput} />
    {activeSection && <ContentPanel section={activeSection} onClose={closeSection} />}
  </main>;
}
export default App;
