import { Color } from "three";

export type WeatherPreset = "clear" | "cloudy" | "rain" | "fog";
export function weatherAtmosphere(weather: WeatherPreset, sky: string, fog: string) {
  const skyColor = new Color(sky);
  const fogColor = new Color(fog);
  if (weather === "cloudy") { skyColor.lerp(new Color("#899ba9"), .42); fogColor.lerp(new Color("#9da8a9"), .3); }
  if (weather === "rain") { skyColor.lerp(new Color("#627a8b"), .6); fogColor.lerp(new Color("#748997"), .45); }
  if (weather === "fog") { skyColor.lerp(new Color("#abb9b8"), .65); fogColor.lerp(new Color("#bac3bc"), .68); }
  return { sky: skyColor, fog: fogColor, fogNear: weather === "fog" ? 12 : weather === "rain" ? 22 : weather === "cloudy" ? 27 : 30, fogFar: weather === "fog" ? 43 : weather === "rain" ? 66 : weather === "cloudy" ? 75 : 85, sunFactor: weather === "rain" ? .5 : weather === "cloudy" ? .7 : weather === "fog" ? .6 : 1, rain: weather === "rain" ? 1 : 0, cloud: weather === "clear" ? 0 : 1 };
}
