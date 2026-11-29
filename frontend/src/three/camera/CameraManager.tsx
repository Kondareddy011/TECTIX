import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrthographicCamera, PerspectiveCamera, OrbitControls } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";

export type CameraSystemMode = "tactical" | "match";
export type CameraPreset = "broadcast" | "topdown" | "north_goal" | "south_goal" | "corner";

export interface CameraManagerProps {
  mode: CameraSystemMode;
  target?: [number, number, number];
  preset?: CameraPreset;
  enableDamping?: boolean;
}

const PRESET_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  broadcast: [52, 28, 0],
  topdown: [0.01, 120, 0.01],
  north_goal: [0, 18, -68],
  south_goal: [0, 18, 68],
  corner: [38, 12, 58],
};

export default function CameraManager({
  mode = "match",
  target = [0, 0, 0],
  preset = "broadcast",
  enableDamping = true,
}: CameraManagerProps) {
  const orthoControlsRef = useRef<any>(null);
  const perspectiveControlsRef = useRef<any>(null);
  const currentTargetPos = useRef<THREE.Vector3>(new THREE.Vector3(...target));

  // Update target when target prop changes
  useEffect(() => {
    currentTargetPos.current.set(...target);
  }, [target]);

  // Smooth camera following and transition in Match Mode
  useFrame((_, delta) => {
    if (mode === "match" && perspectiveControlsRef.current) {
      const controls = perspectiveControlsRef.current;
      const targetVec = new THREE.Vector3(...target);
      controls.target.lerp(targetVec, Math.min(1, delta * 3.5));
      controls.update();
    }
  });

  return (
    <>
      {/* 1. TACTICAL CAMERA: Orthographic Camera (Zero perspective distortion, Full-Pitch, Pan, Zoom, Rotate) */}
      {mode === "tactical" ? (
        <>
          <OrthographicCamera
            makeDefault
            position={PRESET_POSITIONS.topdown}
            zoom={7.2}
            near={0.5}
            far={600}
            up={[0, 0, -1]} // Align pitch top towards -Z (North Goal)
          />
          <OrbitControls
            ref={orthoControlsRef}
            makeDefault
            enableRotate={true}
            enablePan={true}
            enableZoom={true}
            enableDamping={enableDamping}
            dampingFactor={0.08}
            minZoom={3.5}
            maxZoom={26.0}
            target={[0, 0, 0]}
          />
        </>
      ) : (
        /* 2. MATCH CAMERA: Perspective Camera (Smooth movement, Follow target support) */
        <>
          <PerspectiveCamera
            makeDefault
            position={PRESET_POSITIONS[preset] || PRESET_POSITIONS.broadcast}
            fov={45}
            near={0.5}
            far={600}
          />
          <OrbitControls
            ref={perspectiveControlsRef}
            makeDefault
            enableRotate={true}
            enablePan={true}
            enableZoom={true}
            enableDamping={enableDamping}
            dampingFactor={0.06}
            minDistance={8}
            maxDistance={180}
            maxPolarAngle={Math.PI / 2 - 0.04}
            target={[0, 0, 0]}
          />
        </>
      )}
    </>
  );
}
