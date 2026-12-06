import { useEffect, useRef } from "react";

export type DriveInput = { throttle: number; steer: number; handbrake: boolean };
const drivingCodes = new Set(["KeyW", "ArrowUp", "KeyS", "ArrowDown", "KeyA", "ArrowLeft", "KeyD", "ArrowRight", "Space"]);

export function useDriveInput(paused: boolean, touchInput: DriveInput) {
  const keys = useRef(new Set<string>());
  const touch = useRef(touchInput);
  touch.current = touchInput;
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (!drivingCodes.has(event.code)) return;
      if (event.target instanceof HTMLElement && event.target.closest("button, input, select, textarea, a, [role=dialog]")) return;
      event.preventDefault(); keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => { if (drivingCodes.has(event.code)) { event.preventDefault(); keys.current.delete(event.code); } };
    const clear = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); document.removeEventListener("visibilitychange", clear); };
  }, []);
  if (paused) keys.current.clear();
  return () => {
    if (paused) return { throttle: 0, steer: 0, handbrake: false };
    const pressed = keys.current;
    const axis = (positive: string, altPositive: string, negative: string, altNegative: string) => Number(pressed.has(positive) || pressed.has(altPositive)) - Number(pressed.has(negative) || pressed.has(altNegative));
    return { throttle: axis("KeyW", "ArrowUp", "KeyS", "ArrowDown") || touch.current.throttle, steer: axis("KeyA", "ArrowLeft", "KeyD", "ArrowRight") || touch.current.steer, handbrake: pressed.has("Space") || touch.current.handbrake };
  };
}
