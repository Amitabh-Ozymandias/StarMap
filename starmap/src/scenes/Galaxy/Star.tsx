import { useRef, useMemo, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useSelectionStore } from "../../stores/useSelectionStore";
import { useCameraStore } from "../../stores/useCameraStore";
import type { CelestialBody } from "../../types/celestial";
import SolarSystem from "../Solar/SolarSystem";

interface StarProps {
  star: CelestialBody;
}

export default function Star({ star }: StarProps) {
  const {
    id,
    name,
    position,
    color = "#FFF4E0",
    size = 0.04,
    isMajor = false,
  } = star;

  const hitboxRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const billboardScale = 10;
  const markerGroupRef = useRef<THREE.Group>(null);
  const pulsingRingRef = useRef<THREE.Sprite>(null);
  const starSphereRef = useRef<THREE.Mesh>(null);

  const { camera } = useThree();
  const selectedStar = useSelectionStore((s) => s.selectedStar);
  const select = useSelectionStore((s) => s.select);
  const setHovered = useSelectionStore((s) => s.setHovered);
  const flyTo = useCameraStore((s) => s.flyTo);

  const isSelected = selectedStar?.id === id;
  const [isHovered, setIsHovered] = useState(false);
  const [lod, setLod] = useState<0 | 1 | 2 | 3>(0);

  // Soft halo texture for billboard (LOD 1)
  const haloTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1.0)");
      gradient.addColorStop(0.2, "rgba(255, 230, 180, 0.8)");
      gradient.addColorStop(0.5, "rgba(255, 150, 50, 0.2)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Pulsing marker ring texture (LOD 0)
  const markerRingTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(32, 32, 25, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.arc(32, 32, 25, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Selection outline ring texture
  const selectedRingTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.strokeStyle = "rgba(100, 200, 255, 0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(32, 32, 29, 0, Math.PI * 2);
      ctx.stroke();

      // Corners/crosshairs
      ctx.strokeStyle = "rgba(100, 200, 255, 0.5)";
      ctx.lineWidth = 2;
      // Top tick
      ctx.beginPath(); ctx.moveTo(32, 0); ctx.lineTo(32, 6); ctx.stroke();
      // Bottom tick
      ctx.beginPath(); ctx.moveTo(32, 64); ctx.lineTo(32, 58); ctx.stroke();
      // Left tick
      ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(6, 32); ctx.stroke();
      // Right tick
      ctx.beginPath(); ctx.moveTo(64, 32); ctx.lineTo(58, 32); ctx.stroke();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;

    // 1. Calculate distance to camera
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const dist = camera.position.distanceTo(worldPos);

    // 2. Decide LOD level
    let newLod: 0 | 1 | 2 | 3 = 0;
    if (dist > 18) newLod = 0;
    else if (dist > 5) newLod = 1;
    else if (dist > 0.8) newLod = 2;
    else newLod = 3;

    if (newLod !== lod) {
      setLod(newLod);
    }

    // 3. Dynamic scaling for LOD 0 Galaxy Marker (constant screen size)
    if (lod === 0 && markerGroupRef.current && hitboxRef.current) {
      const scaleFactor = Math.max(0.05, dist * 0.015);
      markerGroupRef.current.scale.set(scaleFactor, scaleFactor, scaleFactor);
      hitboxRef.current.scale.set(scaleFactor, scaleFactor, scaleFactor);
    }
      
    // Animate pulsing ring
    if (pulsingRingRef.current) {
      const pulse = 1.0 + Math.sin(state.clock.getElapsedTime() * 3.5) * 0.12;
      pulsingRingRef.current.scale.set(pulse, pulse, 1);
    }

    // 4. Slow rotation for detailed 3D star (LOD 2 and LOD 3)
    if (starSphereRef.current) {
      starSphereRef.current.rotation.y += 0.005;
    }
  });

  const handleClick = (e: THREE.Event) => {
    (e as any).stopPropagation();
    select(star);
  };

  const handleDoubleClick = (e: THREE.Event) => {
    (e as any).stopPropagation();
    select(star);
    flyTo(position);
  };

  const handlePointerOver = (e: THREE.Event) => {
    (e as any).stopPropagation();
    setIsHovered(true);
    setHovered(id);
    document.body.style.cursor = "pointer";
  };

  const handlePointerOut = () => {
    setIsHovered(false);
    setHovered(null);
    document.body.style.cursor = "auto";
  };

  // Determine if we should show the label at the current LOD
  const showLabel = useMemo(() => {
    if (lod === 3) return false; // Hide label inside solar system
    if (isSelected || isHovered) return true; // Always show for active stars
    if (lod === 0) return isMajor; // LOD 0: only show for major stars
    return true; // LOD 1 & 2: show for all stars
  }, [lod, isSelected, isHovered, isMajor]);

  // Click handler wrapper
  const interactProps = {
    onClick: handleClick,
    onDoubleClick: handleDoubleClick,
    onPointerOver: handlePointerOver,
    onPointerOut: handlePointerOut,
  };

  return (
    <group ref={groupRef} position={position}>
      {/* Invisible hitbox for easy clicking - scale changes with distance */}
      <mesh ref={hitboxRef} visible={false} {...interactProps}>
        <sphereGeometry args={[lod === 0 ? 1.5 : 0.2, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* LOD 0: GALAXY MARKER */}
      {lod === 0 && (
        <group ref={markerGroupRef}>
          {/* Pulsing Outer Target Ring */}
          <sprite ref={pulsingRingRef}>
            <spriteMaterial
              map={markerRingTexture}
              transparent={true}
              opacity={isSelected ? 1.0 : isHovered ? 0.8 : 0.45}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              color={color}
            />
          </sprite>

          {/* Central Bright Dot */}
          <sprite scale={[0.25, 0.25, 1]}>
            <spriteMaterial
              map={haloTexture}
              transparent={true}
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              color={color}
            />
          </sprite>
        </group>
      )}

      {/* LOD 1: STAR BILLBOARD */}
      {lod === 1 && (
        <group>
          <sprite scale={[size * billboardScale, size * billboardScale, 1]} {...interactProps}>
            <spriteMaterial
              map={haloTexture}
              transparent={true}
              opacity={isHovered ? 0.95 : 0.8}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              depthTest={true}
              color={color}
            />
          </sprite>
        </group>
      )}

      {/* LOD 2: DETAILED 3D STAR */}
      {lod === 2 && (
        <group {...interactProps}>
          {/* Central Point Light */}
          {id === "sun" && (
            <pointLight intensity={2.0} distance={15} decay={2.0} color="#fff4cc" />
          )}

          {/* 3D Rotating Sphere */}
          <mesh ref={starSphereRef}>
            <sphereGeometry args={[size, 32, 32]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>

          {/* Glowing Corona Shell */}
          <mesh>
            <sphereGeometry args={[size * 1.15, 32, 32]} />
            <meshBasicMaterial
              color={color}
              transparent={true}
              opacity={0.35}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Soft outer glow halo */}
          <sprite scale={[size * 7, size * 7, 1]}>
            <spriteMaterial
              map={haloTexture}
              transparent={true}
              opacity={0.8}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              color={color}
            />
          </sprite>
        </group>
      )}

      {/* LOD 3: SOLAR SYSTEM SCENE */}
      {lod === 3 && (
        <group>
          {/* Lit star sphere in center of its system */}
          <group {...interactProps}>
            {id === "sun" && (
              <pointLight intensity={3.5} distance={12} decay={1.8} color="#fff4cc" />
            )}
            <mesh ref={starSphereRef}>
              <sphereGeometry args={[size, 32, 32]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
            <mesh>
              <sphereGeometry args={[size * 1.12, 32, 32]} />
              <meshBasicMaterial
                color={color}
                transparent={true}
                opacity={0.25}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          </group>

          {/* The Orbiting Planets System */}
          <SolarSystem starId={id} />
        </group>
      )}

      {/* Selected Crosshair Ring (Overlay for LOD 0, 1, 2) */}
      {isSelected && lod < 3 && (
        <group>
          <sprite scale={[lod === 0 ? camera.position.distanceTo(new THREE.Vector3(...position)) * 0.024 : size * 16, lod === 0 ? camera.position.distanceTo(new THREE.Vector3(...position)) * 0.024 : size * 16, 1]}>
            <spriteMaterial
              map={selectedRingTexture}
              transparent={true}
              opacity={0.9}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>
      )}

      {/* HUD Label */}
      {showLabel && (
        <Html
          distanceFactor={lod === 0 ? 15 : 12}
          position={[0, lod === 0 ? 0.45 : size * 6 + 0.15, 0]}
          center
          pointerEvents="none"
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              userSelect: "none",
              fontFamily: "'Inter', 'SF Pro Text', system-ui, sans-serif",
            }}
          >
            {/* Target Reticle line */}
            <div
              style={{
                width: "1px",
                height: isSelected ? "12px" : "8px",
                background: isSelected
                  ? "rgba(100, 200, 255, 0.85)"
                  : "rgba(255, 255, 255, 0.4)",
                marginBottom: "2px",
                transition: "all 0.2s ease",
              }}
            />
            {/* Label badge */}
            <div
              style={{
                padding: isSelected ? "3px 10px" : "2px 8px",
                borderRadius: "3px",
                border: isSelected
                  ? "1px solid rgba(100, 200, 255, 0.7)"
                  : "1px solid rgba(255, 255, 255, 0.15)",
                background: isSelected
                  ? "rgba(8, 14, 28, 0.95)"
                  : isHovered
                    ? "rgba(20, 20, 25, 0.92)"
                    : "rgba(3, 3, 5, 0.88)",
                color: isSelected
                  ? "#64c8ff"
                  : isHovered
                    ? "#ffffff"
                    : "rgba(255, 255, 255, 0.75)",
                fontSize: lod === 0 ? "9px" : "10px",
                fontWeight: isSelected ? 600 : 500,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                whiteSpace: "nowrap",
                boxShadow: isSelected
                  ? "0 0 16px rgba(100, 200, 255, 0.25)"
                  : "0 4px 10px rgba(0, 0, 0, 0.4)",
                backdropFilter: "blur(4px)",
                WebkitBackdropFilter: "blur(4px)",
                transition: "all 0.2s ease",
              }}
            >
              {name}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
