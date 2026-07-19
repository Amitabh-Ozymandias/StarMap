import { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useLoader } from "@react-three/fiber";
import { useSelectionStore } from "../../stores/useSelectionStore";

export default function GalaxyMap() {
  const texture = useLoader(THREE.TextureLoader, "/textures/milky_way.png");
  const selectedStar = useSelectionStore((s) => s.selectedStar);

  // Configure texture parameters
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearMipMapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.anisotropy = 16;
    texture.generateMipmaps = true;
  }, [texture]);

  // Unified materials for high performance and batch updates
  const mainMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [texture]);

  const secondaryMaterial = useMemo(() => {
    return new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [texture]);

  // Frame-by-frame distance checks to smoothly fade out the galaxy map at close range
  useFrame(({ camera }) => {
    let fadeFactor = 1.0;

    if (selectedStar) {
      const starPos = new THREE.Vector3(...selectedStar.position);
      const dist = camera.position.distanceTo(starPos);

      // Fade out from 3.0 units down to 0.8 units
      if (dist < 3.0) {
        fadeFactor = Math.max(0, Math.min(1, (dist - 0.8) / (3.0 - 0.8)));
      }
    }

    // Apply fade factor to opacity directly in the render loop (avoids react re-renders)
    mainMaterial.opacity = 0.92 * fadeFactor;
    secondaryMaterial.opacity = 0.12 * fadeFactor;
  });

  return (
    <group>
      {/* Main galaxy disk */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mainMaterial}>
        <circleGeometry args={[55, 128]} />
      </mesh>

      {/* Layer slightly above for depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]} material={secondaryMaterial}>
        <circleGeometry args={[55, 128]} />
      </mesh>

      {/* Layer slightly below for depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.15, 0]} material={secondaryMaterial}>
        <circleGeometry args={[55, 128]} />
      </mesh>
    </group>
  );
}
