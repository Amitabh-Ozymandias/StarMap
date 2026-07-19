import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";

interface PlanetProps {
  id: string;
  name: string;
  distance: number;
  size: number;
  color: string;
  speed: number;
}

export default function Planet3D({
  id,
  name,
  distance,
  size,
  color,
  speed,
}: PlanetProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Orbit rotation in XZ plane
  useFrame((state) => {
    if (groupRef.current) {
      // Scale down elapsed time to get a realistic, smooth orbital movement
      const t = state.clock.getElapsedTime() * speed * 0.15;
      const x = Math.cos(t) * distance;
      const z = Math.sin(t) * distance;
      groupRef.current.position.set(x, 0, z);
    }

    if (planetRef.current) {
      // Rotation on axis
      planetRef.current.rotation.y += 0.01;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Dynamic sphere for planet */}
      <mesh
        ref={planetRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setIsHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setIsHovered(false);
          document.body.style.cursor = "auto";
        }}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={color}
          roughness={0.8}
          metalness={0.1}
          emissive={color}
          emissiveIntensity={0.15} // Slight self-illumination for visibility
        />

        {/* Saturn's Rings */}
        {id === "saturn" && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[size * 1.5, size * 2.8, 64]} />
            <meshStandardMaterial
              color="#d2b48c"
              side={THREE.DoubleSide}
              transparent={true}
              opacity={0.8}
              roughness={0.6}
            />
          </mesh>
        )}
      </mesh>

      {/* Orbit Marker Glow when hovered */}
      {isHovered && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[size * 1.1, size * 1.25, 32]} />
          <meshBasicMaterial
            color="#64c8ff"
            side={THREE.DoubleSide}
            transparent={true}
            opacity={0.6}
          />
        </mesh>
      )}

      {/* Planet Label */}
      {isHovered && (
        <Html
          distanceFactor={1.5}
          position={[0, size * 1.8 + 0.02, 0]}
          center
          pointerEvents="none"
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              padding: "2px 6px",
              background: "rgba(0, 0, 0, 0.85)",
              border: "1px solid rgba(100, 200, 255, 0.4)",
              borderRadius: "3px",
              color: "#64c8ff",
              fontSize: "8px",
              fontFamily: "'Inter', sans-serif",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 4px rgba(0,0,0,0.5)",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {name}
          </div>
        </Html>
      )}
    </group>
  );
}
