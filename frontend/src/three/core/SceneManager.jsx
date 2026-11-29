import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import FootballPitch from "../pitch/FootballPitch";
import PlayerManager from "../players/PlayerManager";
import BallController from "./BallController";
import CameraController from "./CameraController";
import DragController from "../interactions/DragController";
import PathRenderer from "../interactions/PathRenderer";
import HeatmapRenderer from "../visualization/HeatmapRenderer";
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
  const setIsDraggingPlayer = useTactixStore((s) => s.setIsDraggingPlayer);
  const holoMode = useTactixStore((s) => s.holoMode);

  return (
    <div
      className="w-full h-full relative bg-[#02060f] select-none"
      onPointerUp={() => setIsDraggingPlayer(false)}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 48, 54], fov: 45, near: 0.5, far: 500 }}
        onPointerMissed={() => setIsDraggingPlayer(false)}
      >
        <color attach="background" args={[holoMode ? "#02060f" : "#050912"]} />
        <fog attach="fog" args={[holoMode ? "#02060f" : "#050912", holoMode ? 140 : 190, holoMode ? 320 : 440]} />

        {holoMode && (
          <Stars radius={160} depth={55} count={1800} factor={3.5} saturation={0} fade speed={0.4} />
        )}

        <ambientLight intensity={holoMode ? 0.55 : 0.72} />
        <hemisphereLight args={[holoMode ? "#67e8f9" : "#e2e8f0", "#020617", 0.6]} />

        {/* Main Stadium Floodlights */}
        <directionalLight
          position={[45, 68, 38]}
          intensity={holoMode ? 1.2 : 1.6}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-70}
          shadow-camera-right={70}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
        />
        <directionalLight
          position={[-45, 65, -35]}
          intensity={holoMode ? 0.6 : 1.2}
          color={holoMode ? "#22d3ee" : "#f1f5f9"}
        />
        <directionalLight
          position={[0, 50, -45]}
          intensity={0.5}
          color="#38bdf8"
        />

        <FootballPitch />
        <HeatmapRenderer />
        <PathRenderer />
        <PlayerManager />
        <BallController />
        <DragController />
        <CameraController />
        <PlaybackLoop />
      </Canvas>
    </div>
  );
}
