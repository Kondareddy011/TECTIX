import React, { useMemo } from "react";
import * as THREE from "three";

export const GOAL_CONSTANTS = {
  WIDTH: 7.32,
  HEIGHT: 2.44,
  DEPTH: 2.2,
  POST_RADIUS: 0.06, // 12cm diameter
};

interface GoalProps {
  side: "north" | "south";
  zPos?: number;
  postColor?: string;
  netColor?: string;
  netOpacity?: number;
}

export default function Goal({
  side,
  zPos = side === "north" ? -52.5 : 52.5,
  postColor = "#ffffff",
  netColor = "#f1f5f9",
  netOpacity = 0.28,
}: GoalProps) {
  const { WIDTH: width, HEIGHT: height, DEPTH: depth, POST_RADIUS: postRadius } = GOAL_CONSTANTS;
  const halfWidth = width / 2; // 3.66m
  // Invert depth direction depending on side:
  // North goal sits at Z = -52.5, net extends towards -Z (zDir = -1)
  // South goal sits at Z = +52.5, net extends towards +Z (zDir = +1)
  const zDir = side === "north" ? -1 : 1;

  // Procedural netting texture for PBR realistic soccer net appearance
  const netTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, 128, 128);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 2;

    // Hexagonal / diamond soccer mesh
    const step = 16;
    for (let x = -128; x < 256; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 128, 128);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + 128, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 6);
    return tex;
  }, []);

  return (
    <group position={[0, 0, zPos]} name={`Goal-${side}`}>
      {/* Left Upright Post (at X = -3.66) */}
      <mesh position={[-halfWidth, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[postRadius, postRadius, height, 16]} />
        <meshStandardMaterial color={postColor} roughness={0.2} metalness={0.15} />
      </mesh>

      {/* Right Upright Post (at X = +3.66) */}
      <mesh position={[halfWidth, height / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[postRadius, postRadius, height, 16]} />
        <meshStandardMaterial color={postColor} roughness={0.2} metalness={0.15} />
      </mesh>

      {/* Crossbar (at Y = 2.44, along X from -3.66 to +3.66) */}
      <mesh
        position={[0, height, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[postRadius, postRadius, width + postRadius * 2, 16]} />
        <meshStandardMaterial color={postColor} roughness={0.2} metalness={0.15} />
      </mesh>

      {/* Back Support Stanchions (diagonal tension struts) */}
      <mesh
        position={[-halfWidth, height * 0.52, zDir * (depth * 0.5)]}
        rotation={[zDir * 0.44, 0, 0]}
      >
        <cylinderGeometry args={[0.035, 0.035, depth * 1.15, 8]} />
        <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
      </mesh>

      <mesh
        position={[halfWidth, height * 0.52, zDir * (depth * 0.5)]}
        rotation={[zDir * 0.44, 0, 0]}
      >
        <cylinderGeometry args={[0.035, 0.035, depth * 1.15, 8]} />
        <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Ground Frame Tubes (Left, Right, and Back) */}
      <mesh position={[-halfWidth, 0.04, zDir * (depth / 2)]}>
        <cylinderGeometry args={[0.035, 0.035, depth, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
      </mesh>

      <mesh position={[halfWidth, 0.04, zDir * (depth / 2)]}>
        <cylinderGeometry args={[0.035, 0.035, depth, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
      </mesh>

      <mesh position={[0, 0.04, zDir * depth]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, width, 8]} />
        <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
      </mesh>

      {/* Realistic 3D Net Geometry Panels */}
      {/* 1. Back Net Panel */}
      <mesh position={[0, height / 2, zDir * depth]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={netTexture}
          color={netColor}
          transparent
          opacity={netOpacity}
          roughness={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 2. Top Net Panel (Roof) */}
      <mesh
        position={[0, height - 0.02, zDir * (depth / 2)]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          map={netTexture}
          color={netColor}
          transparent
          opacity={netOpacity}
          roughness={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 3. Left Net Panel */}
      <mesh
        position={[-halfWidth, height / 2, zDir * (depth / 2)]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          map={netTexture}
          color={netColor}
          transparent
          opacity={netOpacity}
          roughness={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 4. Right Net Panel */}
      <mesh
        position={[halfWidth, height / 2, zDir * (depth / 2)]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          map={netTexture}
          color={netColor}
          transparent
          opacity={netOpacity}
          roughness={0.9}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
