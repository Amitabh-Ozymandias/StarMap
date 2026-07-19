export interface CelestialBody {
  id: string;
  name: string;
  type: string;
  spectralClass?: string;
  description?: string;
  distanceFromSun?: number; // light-years
  galacticRadius?: number; // light-years from galactic center
  position: [number, number, number]; // scene coordinates
  color?: string;
  size?: number;
  isMajor?: boolean;
}
