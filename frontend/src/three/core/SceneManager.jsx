import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import Environment from "../pitch/Environment";
import CameraManager from "../camera/CameraManager";
import { playbackClock } from "../../store/playbackClock";
import { useTactixStore } from "../../store/useTactixStore";

function PlaybackLoop() {
  const isPlaying = useTactixStore((s) => s.isPlaying);
  const playbackSpeed = useTactixStore((s) => s.playbackSpeed);
  const setPlaybackProgress = useTactixStore((s) => s.setPlaybackProgress);
  const setIsPlaying = useTactixStore((s) => s.setIsPlaying);
  const lastUiSync = useRef(0);

  useFrame((_, delta) => {
    if (!isPlaying) return;
    const next = playbackClock.progress + delta * 0.2 * playbackSpeed;
    if (next >= 1) {
      playbackClock.progress = 1;
      setPlaybackProgress(1);
      setIsPlaying(false);
    } else {
      playbackClock.progress = next;
      if (Math.abs(next - lastUiSync.current) >= 0.025) {
        lastUiSync.current = next;
        setPlaybackProgress(next);
      }
    }
  });

  return null;
}

export default function SceneManager() {
  const holoMode = useTactixStore((s) => s.holoMode);
  const cameraSystemMode = useTactixStore((s) => s.cameraSystemMode);
  const cameraTarget = useTactixStore((s) => s.cameraTarget);
  const lightingMode = useTactixStore((s) => s.lightingMode);
  const showEnvironmentStands = useTactixStore((s) => s.showEnvironmentStands);
  const showEnvironmentLighting = useTactixStore((s) => s.showEnvironmentLighting);

  const isDay = lightingMode === "day";

  return (
    <div className="w-full h-full relative bg-[#02060f] select-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[holoMode ? "#02060f" : isDay ? "#38bdf8" : "#050a14"]} />
        <fog
          attach="fog"
          args={[
            holoMode ? "#02060f" : isDay ? "#bae6fd" : "#050a14",
            holoMode ? 140 : 160,
            holoMode ? 320 : 420,
          ]}
        />

        {holoMode && (
          <Stars radius={160} depth={55} count={1800} factor={3.5} saturation={0} fade speed={0.4} />
        )}

        {/* Modular 3D Football Environment (Milestone 02) */}
        <Environment
          showStadium={showEnvironmentStands}
          showLighting={showEnvironmentLighting}
          showMarkings={true}
          showGoals={true}
          lightingMode={lightingMode}
        />

        {/* Dual Camera System: Tactical (Orthographic) vs Match (Perspective) */}
        <CameraManager
          mode={cameraSystemMode}
          target={cameraTarget}
          enableDamping={true}
        />

        <PlaybackLoop />
      </Canvas>
    </div>
  );
}
