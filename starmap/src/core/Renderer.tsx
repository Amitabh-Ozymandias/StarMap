import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";

import GalaxyScene from "../scenes/Galaxy";
import { useSelectionStore } from "../stores/useSelectionStore";

export default function Renderer() {
    const deselect = useSelectionStore((s) => s.deselect);

    return (
        <Canvas
            camera={{
                position: [0, 45, 55],
                fov: 50,
                near: 0.01,
                far: 2000,
            }}
            onPointerMissed={deselect}
        >
            <color attach="background" args={["#020205"]} />

            <ambientLight intensity={0.03} />

            <GalaxyScene />

            <EffectComposer>
                <Bloom
                    intensity={1.2}
                    luminanceThreshold={0.12}
                    luminanceSmoothing={0.9}
                    mipmapBlur={true}
                />
            </EffectComposer>

            <OrbitControls
                makeDefault
                enablePan={true}
                enableZoom={true}
                enableRotate={true}
                maxDistance={500}
                minDistance={0.5}
                zoomSpeed={1.2}
                rotateSpeed={0.6}
                panSpeed={0.8}
            />
        </Canvas>
    );
}
