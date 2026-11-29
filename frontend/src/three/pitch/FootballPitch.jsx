import React, { useMemo } from "react";
import * as THREE from "three";
import { Line } from "@react-three/drei";
import StadiumEnvironment from "./StadiumEnvironment";
import { PITCH_LENGTH, PITCH_WIDTH } from "../../data/fallbackFootballData";
import { useTactixStore } from "../../store/useTactixStore";

function createArcPoints(cx, cz, radius, startAngle, endAngle, segments = 32) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / segments;
    pts.push([cx + Math.cos(a) * radius, 0.04, cz + Math.sin(a) * radius]);
  }
  return pts;
}

function Goal({ xPos, flip = 1, holoMode = false }) {
  const goalWidth = 7.32;
  const goalHeight = 2.44;
  const goalDepth = 2.3;
  const halfW = goalWidth / 2;
  const frameColor = holoMode ? "#22d3ee" : "#ffffff";
  const netColor = holoMode ? "#22d3ee" : "#e2e8f0";

  return (
    <group position={[xPos, 0, 0]}>
      {/* Upright Posts & Crossbar */}
      <mesh position={[0, goalHeight / 2, -halfW]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, goalHeight, 16]} />
        <meshStandardMaterial
          color={frameColor}
          roughness={holoMode ? 0.3 : 0.2}
          metalness={holoMode ? 0.1 : 0.65}
          emissive={holoMode ? "#06b6d4" : "#ffffff"}
          emissiveIntensity={holoMode ? 1.5 : 0.08}
        />
      </mesh>
      <mesh position={[0, goalHeight / 2, halfW]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, goalHeight, 16]} />
        <meshStandardMaterial
          color={frameColor}
          roughness={holoMode ? 0.3 : 0.2}
          metalness={holoMode ? 0.1 : 0.65}
          emissive={holoMode ? "#06b6d4" : "#ffffff"}
          emissiveIntensity={holoMode ? 1.5 : 0.08}
        />
      </mesh>
      <mesh position={[0, goalHeight, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, goalWidth + 0.14, 16]} />
        <meshStandardMaterial
          color={frameColor}
          roughness={holoMode ? 0.3 : 0.2}
          metalness={holoMode ? 0.1 : 0.65}
          emissive={holoMode ? "#06b6d4" : "#ffffff"}
          emissiveIntensity={holoMode ? 1.5 : 0.08}
        />
      </mesh>

      {/* Back Support Stanchions / Struts */}
      <mesh position={[flip * (goalDepth * 0.7), goalHeight * 0.52, -halfW]} rotation={[0, 0, -flip * 0.62]}>
        <cylinderGeometry args={[0.035, 0.035, goalDepth * 1.15, 8]} />
        <meshStandardMaterial color={holoMode ? frameColor : "#64748b"} metalness={0.6} />
      </mesh>
      <mesh position={[flip * (goalDepth * 0.7), goalHeight * 0.52, halfW]} rotation={[0, 0, -flip * 0.62]}>
        <cylinderGeometry args={[0.035, 0.035, goalDepth * 1.15, 8]} />
        <meshStandardMaterial color={holoMode ? frameColor : "#64748b"} metalness={0.6} />
      </mesh>

      {/* Bottom Ground Frame */}
      <mesh position={[flip * (goalDepth / 2), 0.04, -halfW]}>
        <cylinderGeometry args={[0.035, 0.035, goalDepth, 8]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color={holoMode ? frameColor : "#475569"} metalness={0.5} />
      </mesh>
      <mesh position={[flip * (goalDepth / 2), 0.04, halfW]}>
        <cylinderGeometry args={[0.035, 0.035, goalDepth, 8]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color={holoMode ? frameColor : "#475569"} metalness={0.5} />
      </mesh>
      <mesh position={[flip * goalDepth, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.035, 0.035, goalWidth, 8]} />
        <meshStandardMaterial color={holoMode ? frameColor : "#475569"} metalness={0.5} />
      </mesh>

      {/* 3D Net Geometry Panels (Back, Top, Sides) */}
      <mesh position={[flip * goalDepth, goalHeight / 2, 0]}>
        <boxGeometry args={[0.02, goalHeight, goalWidth]} />
        <meshBasicMaterial
          color={netColor}
          transparent
          opacity={holoMode ? 0.36 : 0.22}
          wireframe
        />
      </mesh>
      <mesh position={[(flip * goalDepth) / 2, goalHeight, 0]}>
        <boxGeometry args={[goalDepth, 0.02, goalWidth]} />
        <meshBasicMaterial
          color={netColor}
          transparent
          opacity={holoMode ? 0.36 : 0.22}
          wireframe
        />
      </mesh>
      <mesh position={[(flip * goalDepth) / 2, goalHeight / 2, -halfW]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshBasicMaterial
          color={netColor}
          transparent
          opacity={holoMode ? 0.36 : 0.22}
          wireframe
        />
      </mesh>
      <mesh position={[(flip * goalDepth) / 2, goalHeight / 2, halfW]}>
        <boxGeometry args={[goalDepth, goalHeight, 0.02]} />
        <meshBasicMaterial
          color={netColor}
          transparent
          opacity={holoMode ? 0.36 : 0.22}
          wireframe
        />
      </mesh>
    </group>
  );
}

export default function FootballPitch() {
  const holoMode = useTactixStore((s) => s.holoMode);
  const halfL = PITCH_LENGTH / 2; // 52.5
  const halfW = PITCH_WIDTH / 2; // 34.0

  // High-fidelity procedural pitch grass texture with alternating mower bands & subtle noise
  const grassTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    // 18 precision mown turf stripes (alternating emerald deep green)
    const stripes = 18;
    const stripeW = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#135429" : "#196634";
      ctx.fillRect(i * stripeW, 0, stripeW + 1, canvas.height);
    }

    // Add delicate micro-stipple turf grain texture
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let p = 0; p < data.length; p += 4) {
      const noise = (Math.random() - 0.5) * 14;
      data[p] = Math.max(0, Math.min(255, data[p] + noise * 0.4));
      data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + noise));
      data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + noise * 0.3));
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, []);

  const lineColor = holoMode ? "#22d3ee" : "#ffffff";
  const lineWidth = holoMode ? 2.8 : 2.4;

  const gridLines = useMemo(() => {
    const lines = [];
    for (let x = -halfL + 10.5; x < halfL; x += 10.5) {
      lines.push([
        [x, 0.02, -halfW],
        [x, 0.02, halfW],
      ]);
    }
    for (let z = -halfW + 8.5; z < halfW; z += 8.5) {
      lines.push([
        [-halfL, 0.02, z],
        [halfL, 0.02, z],
      ]);
    }
    return lines;
  }, [halfL, halfW]);

  const outerBoundary = [
    [-halfL, 0.04, -halfW],
    [halfL, 0.04, -halfW],
    [halfL, 0.04, halfW],
    [-halfL, 0.04, halfW],
    [-halfL, 0.04, -halfW],
  ];

  const halfwayLine = [
    [0, 0.04, -halfW],
    [0, 0.04, halfW],
  ];

  const centerCircle = useMemo(() => createArcPoints(0, 0, 9.15, 0, Math.PI * 2, 56), []);

  const leftPenaltyBox = [
    [-halfL, 0.04, -20.16],
    [-halfL + 16.5, 0.04, -20.16],
    [-halfL + 16.5, 0.04, 20.16],
    [-halfL, 0.04, 20.16],
  ];

  const rightPenaltyBox = [
    [halfL, 0.04, -20.16],
    [halfL - 16.5, 0.04, -20.16],
    [halfL - 16.5, 0.04, 20.16],
    [halfL, 0.04, 20.16],
  ];

  const leftSixYard = [
    [-halfL, 0.04, -9.16],
    [-halfL + 5.5, 0.04, -9.16],
    [-halfL + 5.5, 0.04, 9.16],
    [-halfL, 0.04, 9.16],
  ];

  const rightSixYard = [
    [halfL, 0.04, -9.16],
    [halfL - 5.5, 0.04, -9.16],
    [halfL - 5.5, 0.04, 9.16],
    [halfL, 0.04, 9.16],
  ];

  const leftArc = useMemo(() => createArcPoints(-halfL + 11, 0, 9.15, -0.92, 0.92, 24), [halfL]);
  const rightArc = useMemo(
    () => createArcPoints(halfL - 11, 0, 9.15, Math.PI - 0.92, Math.PI + 0.92, 24),
    [halfL]
  );

  const corners = useMemo(
    () => [
      createArcPoints(-halfL, -halfW, 1.2, 0, Math.PI / 2, 12),
      createArcPoints(halfL, -halfW, 1.2, Math.PI / 2, Math.PI, 12),
      createArcPoints(halfL, halfW, 1.2, Math.PI, Math.PI * 1.5, 12),
      createArcPoints(-halfL, halfW, 1.2, Math.PI * 1.5, Math.PI * 2, 12),
    ],
    [halfL, halfW]
  );

  return (
    <group>
      {/* 3D Stadium Surrounding the Pitch (in Realistic Mode) */}
      {!holoMode && <StadiumEnvironment />}

      {/* Main 105m x 68m Regulation Pitch Surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[PITCH_LENGTH, PITCH_WIDTH]} />
        {holoMode ? (
          <meshStandardMaterial
            color="#041021"
            emissive="#021428"
            emissiveIntensity={0.65}
            roughness={0.5}
            metalness={0.25}
          />
        ) : (
          <meshStandardMaterial
            map={grassTexture}
            roughness={0.78}
            metalness={0.08}
          />
        )}
      </mesh>

      {/* Holographic Tactical Sector Grid */}
      {holoMode &&
        gridLines.map((pts, idx) => (
          <Line
            key={`grid-${idx}`}
            points={pts}
            color="#0ea5e9"
            lineWidth={1.2}
            transparent
            opacity={0.18}
          />
        ))}

      {/* 4 Corner Flagpoles with Pennants */}
      {[
        [-halfL, -halfW],
        [halfL, -halfW],
        [halfL, halfW],
        [-halfL, halfW],
      ].map(([fx, fz], idx) => (
        <group key={`corner-flag-${idx}`} position={[fx, 0, fz]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.6, 8]} />
            <meshStandardMaterial color={holoMode ? "#22d3ee" : "#facc15"} metalness={0.4} />
          </mesh>
          <mesh position={[0.16, 1.45, 0]}>
            <planeGeometry args={[0.32, 0.22]} />
            <meshStandardMaterial
              color={holoMode ? "#22d3ee" : "#ef4444"}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {/* Regulation Pitch Markings */}
      <Line points={outerBoundary} color={lineColor} lineWidth={lineWidth} />
      <Line points={halfwayLine} color={lineColor} lineWidth={lineWidth} />
      <Line points={centerCircle} color={lineColor} lineWidth={lineWidth} />
      <Line points={leftPenaltyBox} color={lineColor} lineWidth={lineWidth} />
      <Line points={rightPenaltyBox} color={lineColor} lineWidth={lineWidth} />
      <Line points={leftSixYard} color={lineColor} lineWidth={lineWidth} />
      <Line points={rightSixYard} color={lineColor} lineWidth={lineWidth} />
      <Line points={leftArc} color={lineColor} lineWidth={lineWidth} />
      <Line points={rightArc} color={lineColor} lineWidth={lineWidth} />
      {corners.map((pts, i) => (
        <Line key={i} points={pts} color={lineColor} lineWidth={lineWidth} />
      ))}

      {/* Penalty Spots & Center Kickoff Spot */}
      {[
        [0, 0.04, 0],
        [-halfL + 11, 0.04, 0],
        [halfL - 11, 0.04, 0],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.26, 16]} />
          <meshBasicMaterial color={lineColor} />
        </mesh>
      ))}

      {/* Goals */}
      <Goal xPos={-halfL} flip={-1} holoMode={holoMode} />
      <Goal xPos={halfL} flip={1} holoMode={holoMode} />
    </group>
  );
}
