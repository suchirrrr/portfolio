import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export function SignPlane({ lines, width = 3, height = 1, color = "#f1eee5", background = "#182833", position, rotation = [0, 0, 0] }: { lines: string[]; width?: number; height?: number; color?: string; background?: string; position: [number, number, number]; rotation?: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas"); canvas.width = 1024; canvas.height = 256;
    const context = canvas.getContext("2d")!;
    context.fillStyle = background; context.fillRect(0, 0, 1024, 256);
    context.fillStyle = color; context.textAlign = "center"; context.textBaseline = "middle";
    lines.forEach((line, index) => { context.font = `${index === 0 ? "700 86px" : "500 35px"} Arial, sans-serif`; context.fillText(line, 512, lines.length === 1 ? 128 : 94 + index * 90, 920); });
    const result = new CanvasTexture(canvas); result.colorSpace = SRGBColorSpace; return result;
  }, [lines.join("|"), color, background]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh position={position} rotation={rotation}><planeGeometry args={[width, height]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>;
}
