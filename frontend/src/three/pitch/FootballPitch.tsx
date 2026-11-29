import React, { useMemo } from "react";
import * as THREE from "three";
import PitchMarkings, { PITCH_CONSTANTS } from "./PitchMarkings";
import Goal from "./Goal";

interface FootballPitchProps {
  showMarkings?: boolean;
  showGoals?: boolean;
  stripeCount?: number;
  grassColor1?: string;
  grassColor2?: string;
}

export default function FootballPitch({
  showMarkings = true,
  showGoals = true,
  stripeCount = 18,
  grassColor1 = "#135429",
  grassColor2 = "#196634",
}: FootballPitchProps) {
  const { LENGTH: length, WIDTH: width } = PITCH_CONSTANTS;

  // Realistic PBR grass texture with precision mower stripes and micro-turf stippling
  const grassTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");

    // Alternating mower stripes along Z (vertical in canvas)
    const stripeH = canvas.height / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? grassColor1 : grassColor2;
      ctx.fillRect(0, i * stripeH, canvas.width, stripeH + 1);
    }

    // Add delicate micro-stipple turf grain texture
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let p = 0; p < data.length; p += 4) {
      const noise = (Math.random() - 0.5) * 16;
      data[p] = Math.max(0, Math.min(255, data[p] + noise * 0.35));
      data[p + 1] = Math.max(0, Math.min(255, data[p + 1] + noise));
      data[p + 2] = Math.max(0, Math.min(255, data[p + 2] + noise * 0.3));
    }
    ctx.putImageData(imgData, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }, [stripeCount, grassColor1, grassColor2]);

  return (
    <group name="FootballPitch">
      {/* 1. Main Regulation 68m (X) x 105m (Z) Grass Pitch Surface at Y = 0 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial
          map={grassTexture}
          roughness={0.78}
          metalness={0.05}
        />
      </mesh>

      {/* 2. Surrounding Pitch Run-Off Apron (76m x 114m) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.01, 0]}
        receiveShadow
      >
        <planeGeometry args={[width + 8, length + 9]} />
        <meshStandardMaterial
          color="#104a23"
          roughness={0.88}
          metalness={0.02}
        />
      </mesh>

      {/* 3. Pitch Markings (Touchlines, penalty boxes, spots, arcs, flags) */}
      {showMarkings && <PitchMarkings />}

      {/* 4. Regulation Goals & Nets at North (Z = -52.5) and South (Z = +52.5) */}
      {showGoals && (
        <>
          <Goal side="north" zPos={-52.5} />
          <Goal side="south" zPos={52.5} />
        </>
      )}
    </group>
  );
}
