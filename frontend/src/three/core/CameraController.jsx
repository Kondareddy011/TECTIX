import React, { useEffect, useRef } from "react";
import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { pitchTo3D } from "../../data/fallbackFootballData";
import { playbackClock } from "../../store/playbackClock";
import { useTactixStore } from "../../store/useTactixStore";

const CAMERA_PRESETS = {
  broadcast: { pos: [0, 48, 54], target: [0, 0, 0] },
  eafc_cam: { pos: [-8, 4.5, 9], target: [5, 1.2, 0] },
  topdown: { pos: [0, 84, 0.01], target: [0, 0, 0] },
  thirdperson: { pos: [-45, 16, 0], target: [15, 0, 0] },
  touchline: { pos: [0, 14, 46], target: [0, 1.2, 0] },
};

export default function CameraController() {
  const controlsRef = useRef();
  const { camera } = useThree();
  const cameraPreset = useTactixStore((s) => s.cameraPreset);
  const isDraggingPlayer = useTactixStore((s) => s.isDraggingPlayer);
  const interactionMode = useTactixStore((s) => s.interactionMode);
  const ball = useTactixStore((s) => s.ball);
  const players = useTactixStore((s) => s.players);
  const selectedPlayerId = useTactixStore((s) => s.selectedPlayerId);
  const simulationResult = useTactixStore((s) => s.simulationResult);

  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset] || CAMERA_PRESETS.broadcast;
    if (cameraPreset === "eafc_cam") {
      const activePlayer = players.find((p) => p.id === selectedPlayerId) || players.find((p) => p.number === 5) || players[0];
      const [px, , pz] = pitchTo3D(activePlayer.x, activePlayer.z, 0);
      camera.position.set(px - 10, 4.2, pz + 6);
      if (controlsRef.current) {
        controlsRef.current.target.set(px + 4, 1.4, pz);
        controlsRef.current.update();
      }
      return;
    }

    camera.position.set(...preset.pos);
    if (controlsRef.current) {
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  }, [cameraPreset, camera, selectedPlayerId, players]);

  useFrame(() => {
    if (!controlsRef.current) return;

    if (cameraPreset === "eafc_cam") {
      // Dynamic EA Sports FC style follow-camera (tracking ball / active runner)
      const frames = simulationResult?.playback_frames;
      const prog = playbackClock.progress;
      let bx = ball.x;
      let bz = ball.z;

      if (frames?.length >= 2 && prog > 0) {
        const scaled = prog * (frames.length - 1);
        const idx = Math.min(frames.length - 2, Math.floor(scaled));
        const localT = scaled - idx;
        const b0 = frames[idx]?.ball;
        const b1 = frames[idx + 1]?.ball;
        if (b0 && b1) {
          bx = b0[0] + (b1[0] - b0[0]) * localT;
          bz = b0[1] + (b1[1] - b0[1]) * localT;
        }
      } else {
        const activePlayer = players.find((p) => p.id === selectedPlayerId) || players[0];
        bx = activePlayer.x;
        bz = activePlayer.z;
      }

      const [wx, , wz] = pitchTo3D(bx, bz, 0);
      // Smooth dynamic chase cam
      controlsRef.current.target.lerp({ x: wx + 4, y: 1.4, z: wz }, 0.08);
      camera.position.lerp({ x: wx - 11, y: 4.8, z: wz + 8 }, 0.06);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isDraggingPlayer && interactionMode === "move"}
      enableDamping
      dampingFactor={0.08}
      minDistance={5}
      maxDistance={140}
      maxPolarAngle={Math.PI / 2 - 0.03}
    />
  );
}
