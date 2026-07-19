import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useSelectionStore } from "../../stores/useSelectionStore";

export default function BackgroundStars() {
  const count = 15000;
  const materialRef = useRef<THREE.PointsMaterial>(null);
  const selectedStar = useSelectionStore((s) => s.selectedStar);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const colorChoices = [
      new THREE.Color("#ffffff"),
      new THREE.Color("#e0f2fe"),
      new THREE.Color("#fef3c7"),
      new THREE.Color("#fee2e2"),
    ];

    for (let i = 0; i < count; i++) {
      const r = 300 + Math.random() * 500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      const baseColor = colorChoices[Math.floor(Math.random() * colorChoices.length)];
      const brightness = 0.3 + Math.random() * 0.7;

      col[i * 3] = baseColor.r * brightness;
      col[i * 3 + 1] = baseColor.g * brightness;
      col[i * 3 + 2] = baseColor.b * brightness;
    }

    return [pos, col];
  }, []);

  const starTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1.0)");
      gradient.addColorStop(0.2, "rgba(240, 248, 255, 0.8)");
      gradient.addColorStop(0.5, "rgba(240, 248, 255, 0.2)");
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 16, 16);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Frame loop logic to fade background stars during system zoom-in
  useFrame(({ camera }) => {
    if (!materialRef.current) return;

    let fadeFactor = 1.0;

    if (selectedStar) {
      const starPos = new THREE.Vector3(...selectedStar.position);
      const dist = camera.position.distanceTo(starPos);

      if (dist < 3.0) {
        fadeFactor = Math.max(0, Math.min(1, (dist - 0.8) / (3.0 - 0.8)));
      }
    }

    materialRef.current.opacity = 0.75 * fadeFactor;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={materialRef}
        size={1.0}
        sizeAttenuation={true}
        vertexColors={true}
        transparent={true}
        opacity={0.75}
        map={starTexture}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
