import { useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraStore } from "../../stores/useCameraStore";

export function CameraFly() {
  const { camera, controls } = useThree();
  const flyTarget = useCameraStore((s) => s.flyTarget);
  const isFlyingTo = useCameraStore((s) => s.isFlyingTo);
  const clearFlyTarget = useCameraStore((s) => s.clearFlyTarget);

  // Initial angle (30 degrees obliqueness)
  useEffect(() => {
    camera.position.set(0, 45, 55);
    if (controls) {
      (controls as any).target.set(0, 0, 0);
      (controls as any).update();
    }
  }, [camera, controls]);

  // Cancel fly-to if the user starts dragging/panning manually
  useEffect(() => {
    if (controls) {
      const handleStart = () => {
        if (isFlyingTo) {
          clearFlyTarget();
        }
      };
      (controls as any).addEventListener("start", handleStart);
      return () => {
        (controls as any).removeEventListener("start", handleStart);
      };
    }
  }, [controls, isFlyingTo, clearFlyTarget]);

  useFrame(() => {
    if (!isFlyingTo || !flyTarget || !controls) return;

    const target = new THREE.Vector3(...flyTarget);

    // Zoom-in offset: place camera very close to star (0.61 units distance)
    // to trigger LOD 3 (Solar System View) and fade the galaxy map.
    const cameraOffset = new THREE.Vector3(0, 0.35, 0.5);
    const cameraDest = target.clone().add(cameraOffset);

    // Smooth lerping of position and orbit control target
    camera.position.lerp(cameraDest, 0.04);

    const currentTarget = (controls as any).target as THREE.Vector3;
    currentTarget.lerp(target, 0.04);
    (controls as any).update();

    // Check if close enough to stop animation
    if (camera.position.distanceTo(cameraDest) < 0.01) {
      camera.position.copy(cameraDest);
      currentTarget.copy(target);
      (controls as any).update();
      clearFlyTarget();
    }
  });

  return null;
}
