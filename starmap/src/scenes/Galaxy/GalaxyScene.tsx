import { Suspense } from "react";
import BackgroundStars from "./BackgroundStars";
import GalaxyMap from "./GalaxyMap";
import Star from "./Star";
import { CameraFly } from "./CameraFly";
import starsData from "../../data/stars.json";
import type { CelestialBody } from "../../types/celestial";

const stars = starsData as CelestialBody[];

export default function GalaxyScene() {
  return (
    <>
      {/* Galaxy texture map */}
      <Suspense fallback={null}>
        <GalaxyMap />
      </Suspense>

      {/* Background star field */}
      <BackgroundStars />

      {/* Real named stars from data */}
      {stars.map((star) => (
        <Star key={star.id} star={star} />
      ))}

      {/* Camera fly-to system */}
      <CameraFly />
    </>
  );
}
