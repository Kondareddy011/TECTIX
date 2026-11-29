import React, { useRef, useState, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { pitchTo3D } from "../../data/fallbackFootballData";
import { playbackClock } from "../../store/playbackClock";
import { useTactixStore } from "../../store/useTactixStore";

// Match exact role names from Image 1 & standard tactical nomenclature
const FULL_ROLE_NAME = {
  GK: "GOALKEEPER",
  CB: "CENTER BACK",
  RCB: "CENTER BACK",
  LCB: "CENTER BACK",
  CCB: "CENTER BACK",
  RB: "RIGHT BACK",
  LB: "LEFT BACK",
  RWB: "RIGHT BACK",
  LWB: "LEFT BACK",
  CDM: "DEFENSIVE MIDFIELDER",
  RDM: "DEFENSIVE MIDFIELDER",
  LDM: "DEFENSIVE MIDFIELDER",
  CM: "CENTER MIDFIELDER",
  RCM: "CENTER MIDFIELDER",
  LCM: "CENTER MIDFIELDER",
  RM: "RIGHT WINGER",
  LM: "LEFT WINGER",
  CAM: "ATTACKING MIDFIELDER",
  RAM: "ATTACKING MIDFIELDER",
  LAM: "ATTACKING MIDFIELDER",
  RW: "RIGHT WINGER",
  LW: "LEFT WINGER",
  ST: "FORWARD",
  RST: "FORWARD",
  LST: "FORWARD",
  SS: "FORWARD",
};

function samplePlayerFrame(playerId, fallbackX, fallbackZ, frames, progress) {
  if (!frames || frames.length < 2 || progress <= 0) {
    return [fallbackX, fallbackZ, 0, 0];
  }
  const scaled = progress * (frames.length - 1);
  const idx = Math.min(frames.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const p0 = frames[idx]?.players?.[playerId];
  const p1 = frames[idx + 1]?.players?.[playerId];
  if (!p0 || !p1) return [fallbackX, fallbackZ, 0, 0];
  const x = p0[0] + (p1[0] - p0[0]) * localT;
  const z = p0[1] + (p1[1] - p0[1]) * localT;
  return [x, z, p1[0] - p0[0], p1[1] - p0[1]];
}

export default function PlayerModel({
  player,
  frames,
  kickEvents,
  isSelected,
  isPlaying,
  onSelect,
  onStartDrag,
}) {
  const holoMode = useTactixStore((s) => s.holoMode);
  const rootRef = useRef();
  const bodyRef = useRef();
  const torsoRef = useRef();
  const leftHipRef = useRef();
  const leftKneeRef = useRef();
  const rightHipRef = useRef();
  const rightKneeRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const kickRingRef = useRef();
  const [kickingNow, setKickingNow] = useState(false);

  const [initX, , initZ] = pitchTo3D(player.x, player.z, 0);

  const isHome = player.team === "home";
  const isGK = player.role === "goalkeeper";

  // Tactical Ring Colors (Matching Image 3: Green for Home, Yellow/Orange for Away)
  const ringColor = isHome ? "#10b981" : "#f59e0b";
  const holoColor = isGK
    ? isHome
      ? "#38bdf8"
      : "#c084fc"
    : isHome
      ? "#22d3ee"
      : "#fb7185";

  // Authentic Jersey Textures for Realistic Mode (Real Madrid White vs Atletico Stripes)
  const jerseyTexture = useMemo(() => {
    if (holoMode) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    if (isGK) {
      // Goalkeeper vibrant jersey
      ctx.fillStyle = isHome ? "#0284c7" : "#d97706";
      ctx.fillRect(0, 0, 128, 128);
    } else if (isHome) {
      // Home: Clean White Kit with gold/navy accents (Real Madrid style like Bellingham #5)
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 128, 12); // collar trim
      ctx.fillStyle = "#d97706";
      ctx.fillRect(0, 12, 128, 3); // gold stripe
    } else {
      // Away: Red & Navy Vertical Stripes (Atletico Madrid style)
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#1e3a8a";
      for (let x = 16; x < 128; x += 32) {
        ctx.fillRect(x, 0, 16, 128);
      }
    }

    // Number stamped on chest/back
    ctx.fillStyle = isHome && !isGK ? "#0f172a" : "#ffffff";
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${player.number}`, 64, 70);

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, [holoMode, isHome, isGK, player.number]);

  // Skin tones
  const skinColor = useMemo(() => {
    const tones = ["#d4a373", "#c68642", "#8d5524", "#e0ac69", "#5a3d28"];
    return tones[(player.number || 1) % tones.length];
  }, [player.number]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const prog = playbackClock.progress;
    const usePlayback = isPlaying || prog > 0;

    let vx = 0;
    let vz = 0;
    if (rootRef.current) {
      if (usePlayback && frames?.length >= 2) {
        const [px, pz, dx, dz] = samplePlayerFrame(player.id, player.x, player.z, frames, prog);
        const [wx, , wz] = pitchTo3D(px, pz, 0);
        rootRef.current.position.set(wx, 0, wz);
        vx = dx;
        vz = dz;
      } else {
        const [wx, , wz] = pitchTo3D(player.x, player.z, 0);
        rootRef.current.position.set(wx, 0, wz);
      }
    }

    let activeKick = null;
    if (usePlayback && kickEvents?.length) {
      for (const ev of kickEvents) {
        if (ev.actor_id === player.id && prog >= ev.kick_t - 0.14 && prog <= ev.kick_t + 0.16) {
          activeKick = ev;
          break;
        }
      }
    }
    const isKickingBool = Boolean(activeKick);
    if (isKickingBool !== kickingNow) {
      setKickingNow(isKickingBool);
    }

    if (bodyRef.current) {
      if (activeKick) {
        const dx = activeKick.to_pos[0] - activeKick.from_pos[0];
        const dz = activeKick.to_pos[1] - activeKick.from_pos[1];
        bodyRef.current.rotation.y = Math.atan2(dx, dz);
      } else if (Math.hypot(vx, vz) > 0.04) {
        bodyRef.current.rotation.y = Math.atan2(vx, vz);
      } else {
        bodyRef.current.rotation.y = isHome ? Math.PI / 2 : -Math.PI / 2;
      }

      if (isSelected && !isPlaying) {
        bodyRef.current.position.y = Math.sin(t * 4) * 0.05;
      } else {
        bodyRef.current.position.y = 0;
      }
    }

    // Skeletal motion animation (Sprinting, Kicking, Idle stance)
    if (
      torsoRef.current &&
      leftHipRef.current &&
      leftKneeRef.current &&
      rightHipRef.current &&
      rightKneeRef.current &&
      leftArmRef.current &&
      rightArmRef.current
    ) {
      if (activeKick) {
        const kPhase = Math.max(0, Math.min(1, (prog - (activeKick.kick_t - 0.14)) / 0.30));
        const hipAngle =
          kPhase < 0.42
            ? 0.85 * (kPhase / 0.42)
            : 0.85 - 1.8 * Math.min(1, (kPhase - 0.42) / 0.36);
        const kneeAngle =
          kPhase < 0.42
            ? 1.15 * (kPhase / 0.42)
            : 1.15 * (1 - Math.min(1, (kPhase - 0.42) / 0.32));

        rightHipRef.current.rotation.x = hipAngle;
        rightKneeRef.current.rotation.x = kneeAngle;
        leftHipRef.current.rotation.x = -0.22;
        leftKneeRef.current.rotation.x = 0.3;
        torsoRef.current.rotation.x = kPhase < 0.42 ? -0.1 : 0.22;
        leftArmRef.current.rotation.x = -0.75;
        rightArmRef.current.rotation.x = 0.55;
      } else if (isPlaying) {
        const strideAmp = Math.min(0.7, 0.35 + Math.hypot(vx, vz) * 0.65);
        const phase = t * 10.5 + player.number;
        leftHipRef.current.rotation.x = Math.sin(phase) * strideAmp;
        rightHipRef.current.rotation.x = -Math.sin(phase) * strideAmp;
        leftKneeRef.current.rotation.x = Math.max(0, -Math.sin(phase) * 0.6);
        rightKneeRef.current.rotation.x = Math.max(0, Math.sin(phase) * 0.6);
        torsoRef.current.rotation.x = 0.14;
        leftArmRef.current.rotation.x = -Math.sin(phase) * strideAmp * 0.75;
        rightArmRef.current.rotation.x = Math.sin(phase) * strideAmp * 0.75;
      } else {
        leftHipRef.current.rotation.x = 0;
        rightHipRef.current.rotation.x = 0;
        leftKneeRef.current.rotation.x = 0;
        rightKneeRef.current.rotation.x = 0;
        torsoRef.current.rotation.x = 0;
        leftArmRef.current.rotation.x = 0;
        rightArmRef.current.rotation.x = 0;
      }
    }

    if (kickRingRef.current) {
      kickRingRef.current.visible = isKickingBool;
      if (isKickingBool) {
        const pulse = 1 + Math.abs(Math.sin(t * 14)) * 0.5;
        kickRingRef.current.scale.set(pulse, pulse, 1);
      }
    }
  });

  const fullRole =
    FULL_ROLE_NAME[(player.tactical_role || "").toUpperCase()] ||
    (player.role || "PLAYER").toUpperCase();

  return (
    <group
      ref={rootRef}
      position={[initX, 0, initZ]}
      onPointerDown={(e) => {
        e.stopPropagation();
        onSelect(player.id);
        onStartDrag(player.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "grab";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {/* Tactical Pitch Ring (Matching Image 3: Green for Home, Orange for Away) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[isSelected ? 1.15 : 0.85, isSelected ? 1.55 : 1.1, 32]} />
        <meshBasicMaterial
          color={isSelected ? "#ffffff" : holoMode ? holoColor : ringColor}
          transparent
          opacity={isSelected ? 0.95 : 0.78}
        />
      </mesh>

      {/* Holographic Inner Glow Pad */}
      {holoMode && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <circleGeometry args={[1.15, 24]} />
          <meshBasicMaterial color={holoColor} transparent opacity={0.16} />
        </mesh>
      )}

      {/* Dynamic Kick Shockwave Ring */}
      <mesh ref={kickRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07, 0]}>
        <ringGeometry args={[1.5, 2.1, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.95} />
      </mesh>

      {/* 3D Humanoid Football Player */}
      <group ref={bodyRef} scale={holoMode ? 1.2 : 1.05}>
        {/* Pelvis / Shorts */}
        <mesh position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.27, 0.28, 12]} />
          {holoMode ? (
            <meshStandardMaterial
              color={holoColor}
              emissive={holoColor}
              emissiveIntensity={0.8}
              transparent
              opacity={0.55}
              wireframe
            />
          ) : (
            <meshStandardMaterial
              color={isGK ? (isHome ? "#0f172a" : "#451a03") : isHome ? "#ffffff" : "#1e3a8a"}
              roughness={0.65}
            />
          )}
        </mesh>

        {/* Left Leg */}
        <group ref={leftHipRef} position={[-0.14, 0.86, 0]}>
          {/* Thigh */}
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.085, 0.4, 10]} />
            {holoMode ? (
              <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} transparent opacity={0.6} wireframe />
            ) : (
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            )}
          </mesh>
          <group ref={leftKneeRef} position={[0, -0.4, 0]}>
            {/* Calf / Sock */}
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.085, 0.068, 0.4, 10]} />
              {holoMode ? (
                <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} transparent opacity={0.6} wireframe />
              ) : (
                <meshStandardMaterial color={isGK ? "#0284c7" : isHome ? "#ffffff" : "#ef4444"} roughness={0.6} />
              )}
            </mesh>
            {/* Cleat / Boot */}
            <mesh position={[0, -0.42, 0.06]} castShadow>
              <boxGeometry args={[0.11, 0.09, 0.26]} />
              {holoMode ? (
                <meshStandardMaterial color={holoColor} wireframe />
              ) : (
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              )}
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightHipRef} position={[0.14, 0.86, 0]}>
          {/* Thigh */}
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.085, 0.4, 10]} />
            {holoMode ? (
              <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} transparent opacity={0.6} wireframe />
            ) : (
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            )}
          </mesh>
          <group ref={rightKneeRef} position={[0, -0.4, 0]}>
            {/* Calf / Sock */}
            <mesh position={[0, -0.2, 0]} castShadow>
              <cylinderGeometry args={[0.085, 0.068, 0.4, 10]} />
              {holoMode ? (
                <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} transparent opacity={0.6} wireframe />
              ) : (
                <meshStandardMaterial color={isGK ? "#0284c7" : isHome ? "#ffffff" : "#ef4444"} roughness={0.6} />
              )}
            </mesh>
            {/* Cleat / Boot */}
            <mesh position={[0, -0.42, 0.06]} castShadow>
              <boxGeometry args={[0.11, 0.09, 0.26]} />
              {holoMode ? (
                <meshStandardMaterial
                  color={kickingNow ? "#ffffff" : holoColor}
                  emissive={kickingNow ? "#38bdf8" : holoColor}
                  emissiveIntensity={kickingNow ? 1.6 : 0.85}
                  wireframe
                />
              ) : (
                <meshStandardMaterial color={kickingNow ? "#f59e0b" : "#0f172a"} roughness={0.4} />
              )}
            </mesh>
          </group>
        </group>

        {/* Torso & Jersey */}
        <group ref={torsoRef} position={[0, 1.05, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.25, 0.72, 12]} />
            {holoMode ? (
              <meshStandardMaterial
                color={holoColor}
                emissive={holoColor}
                emissiveIntensity={0.9}
                transparent
                opacity={0.6}
                wireframe
              />
            ) : (
              <meshStandardMaterial map={jerseyTexture} roughness={0.4} metalness={0.05} />
            )}
          </mesh>

          {/* Left Arm */}
          <mesh ref={leftArmRef} position={[-0.4, 0.56, 0]} rotation={[0, 0, 0.16]} castShadow>
            <cylinderGeometry args={[0.08, 0.065, 0.58, 8]} />
            {holoMode ? (
              <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} wireframe />
            ) : (
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            )}
          </mesh>

          {/* Right Arm */}
          <mesh ref={rightArmRef} position={[0.4, 0.56, 0]} rotation={[0, 0, -0.16]} castShadow>
            <cylinderGeometry args={[0.08, 0.065, 0.58, 8]} />
            {holoMode ? (
              <meshStandardMaterial color={holoColor} emissive={holoColor} emissiveIntensity={0.85} wireframe />
            ) : (
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            )}
          </mesh>

          {/* Head & Hair */}
          <mesh position={[0, 0.94, 0]} castShadow>
            <sphereGeometry args={[0.22, 16, 16]} />
            {holoMode ? (
              <meshStandardMaterial
                color={holoColor}
                emissive={holoColor}
                emissiveIntensity={1.0}
                transparent
                opacity={0.75}
                wireframe
              />
            ) : (
              <meshStandardMaterial color={skinColor} roughness={0.65} />
            )}
          </mesh>
          {!holoMode && (
            <mesh position={[0, 1.04, -0.03]} castShadow>
              <sphereGeometry args={[0.21, 14, 14]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
          )}
        </group>
      </group>

      {/* Floating Tactical Label (Exact uppercase positions matching Image 1 in Holo mode) */}
      <Html position={[0, 3.15, 0]} center distanceFactor={48} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
        <div
          className={`px-2 py-0.5 rounded font-bold tracking-wider whitespace-nowrap shadow-lg border select-none transition ${
            holoMode
              ? "text-[10px] uppercase font-mono bg-slate-950/80 text-cyan-300 border-cyan-400/50 shadow-cyan-950/60"
              : isSelected
                ? "text-[11px] bg-sky-500 text-slate-950 border-white font-black"
                : isHome
                  ? "text-[10px] bg-slate-950/85 text-emerald-300 border-emerald-500/50"
                  : "text-[10px] bg-slate-950/85 text-amber-300 border-amber-500/50"
          }`}
        >
          {kickingNow
            ? `⚡ KICK · #${player.number}`
            : holoMode
              ? fullRole
              : `#${player.number} ${player.tactical_role || ""}`}
        </div>
      </Html>
    </group>
  );
}
