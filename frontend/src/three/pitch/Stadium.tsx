import React, { useMemo } from "react";
import * as THREE from "three";

interface GrandstandProps {
  position: [number, number, number];
  rotationY?: number;
  length: number;
  depth?: number;
  height?: number;
}

function Grandstand({
  position,
  rotationY = 0,
  length,
  depth = 22.0,
  height = 16.0,
}: GrandstandProps) {
  // Crowd texture generator for realistic spectator appearance
  const crowdTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    // Concrete tiered terrace background
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 512, 256);

    const colors = [
      "#ffffff",
      "#ef4444",
      "#3b82f6",
      "#0284c7",
      "#f59e0b",
      "#10b981",
      "#e2e8f0",
      "#0f172a",
    ];

    // Rows of spectator seats with aisle steps
    for (let y = 0; y < 256; y += 4) {
      // Step tread shadow
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, y, 512, 1);

      for (let x = 0; x < 512; x += 4) {
        // Leave vertical aisle gangways
        if (x % 96 < 12) {
          ctx.fillStyle = "#334155";
          ctx.fillRect(x, y + 1, 4, 3);
          continue;
        }
        if (Math.random() > 0.12) {
          ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
          ctx.fillRect(x + 1, y + 1, 3, 3);
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(length / 24, 4);
    return tex;
  }, [length]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} name="Grandstand">
      {/* Tiered Seating Bank (slanted plane) */}
      <mesh
        position={[0, height / 2, depth / 2]}
        rotation={[-0.48, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[length, Math.hypot(depth, height)]} />
        <meshStandardMaterial map={crowdTexture} roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Concrete Back Wall */}
      <mesh position={[0, height / 2, depth]}>
        <boxGeometry args={[length, height, 1.2]} />
        <meshStandardMaterial color="#0f172a" roughness={0.9} />
      </mesh>

      {/* Cantilevered Roof Canopy */}
      <mesh position={[0, height + 3.2, depth / 2 - 3]} rotation={[-0.08, 0, 0]}>
        <boxGeometry args={[length + 2, 0.45, depth + 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
      </mesh>

      {/* Heavy Steel Support Trusses */}
      {[-length / 3, 0, length / 3].map((tx, idx) => (
        <mesh key={`truss-${idx}`} position={[tx, height + 1.6, depth - 2]}>
          <boxGeometry args={[0.35, 3.6, 0.35]} />
          <meshStandardMaterial color="#475569" roughness={0.3} metalness={0.7} />
        </mesh>
      ))}

      {/* Roof Edge Floodlight Strip */}
      <mesh position={[0, height + 3.0, 0]}>
        <boxGeometry args={[length * 0.94, 0.25, 0.5]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
    </group>
  );
}

function AdvertisingBoards() {
  const adCanvas = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#020617";
    ctx.fillRect(0, 0, 1024, 64);

    const brands = [
      { name: "TACTIX · AI FOOTBALL", color: "#22d3ee", bg: "#083344" },
      { name: "PRECISION TACTICS", color: "#10b981", bg: "#064e3b" },
      { name: "RAPIER 3D ENGINE", color: "#f59e0b", bg: "#78350f" },
      { name: "TACTICAL INTELLIGENCE", color: "#a855f7", bg: "#581c87" },
    ];

    const segW = 1024 / brands.length;
    brands.forEach((b, i) => {
      ctx.fillStyle = b.bg;
      ctx.fillRect(i * segW + 2, 3, segW - 4, 58);

      ctx.fillStyle = b.color;
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.name, i * segW + segW / 2, 32);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.set(4, 1);
    return tex;
  }, []);

  const boardHeight = 1.05;

  return (
    <group position={[0, boardHeight / 2, 0]} name="AdvertisingBoards">
      {/* West Touchline Ad Board (along X = -36.5m, Z from -55m to +55m) */}
      <mesh position={[-36.5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[112, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* East Touchline Ad Board (along X = +36.5m, Z from -55m to +55m) */}
      <mesh position={[36.5, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[112, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* North Goal-Line Ad Board (along Z = -55.5m, X from -37m to +37m) */}
      <mesh position={[0, 0, -55.5]}>
        <boxGeometry args={[74, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>

      {/* South Goal-Line Ad Board (along Z = +55.5m, X from -37m to +37m) */}
      <mesh position={[0, 0, 55.5]} rotation={[0, Math.PI, 0]}>
        <boxGeometry args={[74, boardHeight, 0.25]} />
        <meshStandardMaterial map={adCanvas} emissive="#0f172a" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
}

export default function Stadium() {
  return (
    <group name="Stadium">
      {/* Perimeter LED Sponsor Ribbon Boards */}
      <AdvertisingBoards />

      {/* West Grandstand (facing East towards pitch) */}
      <Grandstand position={[-39.5, 0, 0]} rotationY={Math.PI / 2} length={118} />

      {/* East Grandstand (facing West towards pitch) */}
      <Grandstand position={[39.5, 0, 0]} rotationY={-Math.PI / 2} length={118} />

      {/* North Grandstand (facing South towards pitch) */}
      <Grandstand position={[0, 0, -58.5]} rotationY={0} length={84} />

      {/* South Grandstand (facing North towards pitch) */}
      <Grandstand position={[0, 0, 58.5]} rotationY={Math.PI} length={84} />

      {/* Outer Stadium Apron Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[115, 148]} />
        <meshStandardMaterial color="#08140e" roughness={0.92} metalness={0.05} />
      </mesh>
    </group>
  );
}
