import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ContentPanel } from "./interface/ContentPanel";
import { QuickAccess } from "./interface/QuickAccess";
import { GameHud } from "./interface/GameHud";
import { CoastalCanvas } from "./interface/CoastalCanvas";
import type { StudioDestination } from "./types/studio";
import { environmentFor, type TimePreset } from "./world/environment/time";
import { WorldAudio } from "./audio/WorldAudio";
import { destinationById, type Destination, type DestinationId } from "./world/destinations/registry";
import { spawnVehicle } from "./vehicle/physics/drive";
import { distanceToCoast } from "./world/layout";
import type { WeatherPreset } from "./world/environment/weather";
import type { QualityChoice } from "./types/graphics";
const PortfolioFallback = lazy(() => import("./content/PortfolioFallback"));

export default function CoastalPortfolio() {
  const [activeSection, setActiveSection] = useState<StudioDestination | null>(null);
  const [showFallback, setShowFallback] = useState(false);
  const [nearDestination, setNearDestination] = useState<Destination | null>(null);
  const [activeDestination, setActiveDestination] = useState<DestinationId | null>(null);
  const [speed, setSpeed] = useState(0);
  const [position, setPosition] = useState(() => { const { x, z, yaw } = spawnVehicle(); return { x, z, yaw }; });
  const [hasDriven, setHasDriven] = useState(false);
  const [travelRequest, setTravelRequest] = useState<{ id: DestinationId; nonce: number } | null>(null);
  const [timePreset, setTimePreset] = useState<TimePreset>("auto");
  const [weather, setWeather] = useState<WeatherPreset>("clear");
  const [muted, setMuted] = useState(true);
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  const [volume, setVolume] = useState(.45);
  const [quality, setQuality] = useState<QualityChoice>("auto");
  const [, setClockMinute] = useState(0);
  const [tutorial, setTutorial] = useState(() => sessionStorage.getItem("suchir-v3-tutorial") !== "done");
  const [touchInput, setTouchInput] = useState({ throttle: 0, steer: 0, handbrake: false });
  const [resetCount, setResetCount] = useState(0);
  const triggerRef = useRef<HTMLElement | null>(null);
  const audio = useRef<WorldAudio | null>(null);
  useEffect(() => { if (!hasDriven || !tutorial) return; setTutorial(false); sessionStorage.setItem("suchir-v3-tutorial", "done"); }, [hasDriven, tutorial]);
  useEffect(() => { if (timePreset !== "auto") return; const timer = window.setInterval(() => setClockMinute((minute) => minute + 1), 60_000); return () => window.clearInterval(timer); }, [timePreset]);
  useEffect(() => { audio.current?.update({ muted, volume, speed, shore: Math.max(0, 1 - distanceToCoast(position.x, position.z) / 9), night: environmentFor(timePreset).phase === "night", rain: weather === "rain" }); }, [muted, volume, speed, timePreset, weather, position]);
  useEffect(() => () => audio.current?.dispose(), []);
  const toggleSound = () => { if (muted) { audio.current ??= new WorldAudio(); if (!audio.current.start()) { setAudioUnavailable(true); return; } } setMuted((value) => !value); };
  const reportSpeed = useCallback((value: number) => { setSpeed(value); if (value > 1) setHasDriven(true); }, []);
  const travelTo = useCallback((id: DestinationId) => { setHasDriven(true); setTravelRequest((previous) => ({ id, nonce: (previous?.nonce ?? 0) + 1 })); }, []);
  const openSection = useCallback((section: StudioDestination, destination: DestinationId | null = null) => { const focused = document.activeElement; triggerRef.current = focused instanceof HTMLElement && focused !== document.body ? focused : null; setTouchInput({ throttle: 0, steer: 0, handbrake: false }); setActiveDestination(destination); setActiveSection(section); audio.current?.confirm(); }, []);
  const visitDestination = useCallback((id: DestinationId) => { const destination = destinationById(id); openSection(destination.section, id); }, [openSection]);
  const closeSection = useCallback(() => { setActiveSection(null); setActiveDestination(null); requestAnimationFrame(() => (triggerRef.current ?? document.querySelector<HTMLButtonElement>(".v3-header .v2-quick-access button"))?.focus()); }, []);
  useEffect(() => { if (activeSection) return; const onKey = (event: KeyboardEvent) => { if (event.code === "KeyE" && nearDestination && !(event.target instanceof HTMLElement && event.target.closest("input, select, textarea"))) { event.preventDefault(); visitDestination(nearDestination.id); } if (event.code === "KeyR") { event.preventDefault(); setResetCount((count) => count + 1); } if (event.code === "Escape" && tutorial) setTutorial(false); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [activeSection, nearDestination, visitDestination, tutorial]);
  if (showFallback) return <Suspense fallback={<div className="v2-fallback-loading" role="status">Opening portfolio…</div>}><PortfolioFallback onWorld={() => setShowFallback(false)} /></Suspense>;
  return <main className="v3-app">
    <CoastalCanvas activeSection={activeSection} activeDestination={activeDestination} onVisit={visitDestination} onFallback={() => setShowFallback(true)} onNearDestination={setNearDestination} onSpeed={reportSpeed} onPosition={setPosition} travelRequest={travelRequest} timePreset={timePreset} weather={weather} quality={quality} touchInput={touchInput} resetCount={resetCount} introActive={!hasDriven} />
    <header className="v3-header"><a href="#top" className="v3-brand" aria-label="Suchir dot dev home"><span className="v3-brand-mark">S.</span><span>SUCHIR<span className="v3-brand-muted">.DEV</span></span></a><QuickAccess onNavigate={openSection} /><button className="v3-text-view" type="button" onClick={() => setShowFallback(true)}>Text view</button><span className="v3-header-note">BUILD BEYOND THE SCREEN</span></header>
    <GameHud nearDestination={nearDestination} position={position} hasDriven={hasDriven} onTravel={travelTo} speed={speed} timePreset={timePreset} onTimePreset={setTimePreset} weather={weather} onWeather={setWeather} muted={muted} audioUnavailable={audioUnavailable} onMuted={toggleSound} volume={volume} onVolume={setVolume} quality={quality} onQuality={setQuality} onReset={() => setResetCount((count) => count + 1)} onInteract={() => { if (nearDestination) visitDestination(nearDestination.id); }} touchInput={touchInput} onTouchInput={setTouchInput} tutorial={tutorial} onDismissTutorial={() => { setHasDriven(true); setTutorial(false); sessionStorage.setItem("suchir-v3-tutorial", "done"); }} onNavigate={openSection} />
    {activeSection && <ContentPanel section={activeSection} destinationId={activeDestination} onClose={closeSection} />}
  </main>;
}
