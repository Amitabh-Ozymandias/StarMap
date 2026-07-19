import React, { useMemo } from "react";
import * as THREE from "three";
import Planet3D from "./Planet3D";
import planetsData from "../../data/planets.json";

interface SolarSystemProps {
  starId: string;
}

interface PlanetData {
  id: string;
  starId: string;
  name: string;
  distance: number;
  size: number;
  color: string;
  speed: number;
}

export function OrbitLine({ distance }: { distance: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[distance - 0.0006, distance + 0.0006, 128]} />
      <meshBasicMaterial
        color="#64c8ff"
        transparent={true}
        opacity={0.08}
        side={THREE.DoubleSide}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

export const SolarSystem: React.FC<SolarSystemProps> = ({ starId }) => {
  // Filter planets associated with this star
  const planets = useMemo(() => {
    return (planetsData as PlanetData[]).filter((p) => p.starId === starId);
  }, [starId]);

  if (planets.length === 0) return null;

  return (
    <group>
      {/* Orbit lines & planets */}
      {planets.map((planet) => (
        <React.Fragment key={planet.id}>
          <OrbitLine distance={planet.distance} />
          <Planet3D
            id={planet.id}
            name={planet.name}
            distance={planet.distance}
            size={planet.size}
            color={planet.color}
            speed={planet.speed}
          />
        </React.Fragment>
      ))}
    </group>
  );
};

export default SolarSystem;
