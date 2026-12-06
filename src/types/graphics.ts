export type QualityChoice = "auto" | "low" | "medium" | "high";
export type RenderQuality = Exclude<QualityChoice, "auto">;

export function resolveQuality(choice: QualityChoice, width: number, pixelRatio: number): RenderQuality {
  if (choice !== "auto") return choice;
  if (width < 700 || pixelRatio > 2.25) return "low";
  if (width < 1200 || pixelRatio > 1.6) return "medium";
  return "high";
}
