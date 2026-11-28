import React, { useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { Pause, Play, RotateCcw } from "lucide-react";

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);

function SoccerBallMesh() {
  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.32} metalness={0.05} />
      </mesh>
      {/* Pentagon visual markers so spin is clearly visible */}
      {[
        [0, 0.19, 0],
        [0, -0.19, 0],
        [0.19, 0, 0],
        [-0.19, 0, 0],
        [0, 0, 0.19],
        [0, 0, -0.19],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function MiniGoal({ x = 3.2 }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.85, -1.1]}>
        <cylinderGeometry args={[0.04, 0.04, 1.7, 8]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.85, 1.1]}>
        <cylinderGeometry args={[0.04, 0.04, 1.7, 8]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 2.24, 8]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0.45, 0.85, 0]}>
        <boxGeometry args={[0.9, 1.7, 2.2]} />
        <meshStandardMaterial color="#cbd5e1" transparent opacity={0.14} wireframe />
      </mesh>
    </group>
  );
}

function evaluateBallAtPhase(technique, t) {
  const rig = technique?.rig || {};
  const bx = rig.ballX ?? 0.58;
  const by = rig.ballY ?? 0.21;
  const bz = rig.ballZ ?? 0.0;
  const type = rig.arcType || "ground";
  const cat = technique?.category_code || "A";

  if (type === "none") {
    return [bx, by, bz];
  }

  // Incoming pass for ball control / first touch / headers / keeper catches
  const isReceive = type === "cushion" || type === "down" || cat === "G";
  if (isReceive) {
    if (t < 0.52) {
      const k = smooth(t / 0.52);
      const startY = type === "down" ? by + 1.45 : by + 0.35;
      return [lerp(bx + 2.3, bx, k), lerp(startY, by, k), lerp(bz + 0.25, bz, k)];
    }
    const k = smooth((t - 0.52) / 0.48);
    if (cat === "G") {
      return [lerp(bx, bx - 0.2, k), lerp(by, 1.1, k), bz];
    }
    return [lerp(bx, bx + 0.55, k), lerp(by, 0.21, k), lerp(bz, bz * 0.4, k)];
  }

  // Outgoing kick / pass / shot / dribble: ball waits until strike at t = 0.52
  if (t <= 0.52) {
    return [bx, by, bz];
  }
  const k = smooth((t - 0.52) / 0.48);
  if (type === "loft") {
    return [
      bx + k * 2.55,
      Math.max(0.21, by + 4 * k * (1 - k) * 1.05 + k * 0.75),
      bz,
    ];
  }
  if (type === "curve") {
    const p0 = [bx, by, bz];
    const p1 = [bx + 1.15, by + 0.48, bz + 0.72];
    const p2 = [bx + 2.55, Math.max(0.21, by + 0.52), bz - 0.22];
    const inv = 1 - k;
    return [
      inv * inv * p0[0] + 2 * inv * k * p1[0] + k * k * p2[0],
      inv * inv * p0[1] + 2 * inv * k * p1[1] + k * k * p2[1],
      inv * inv * p0[2] + 2 * inv * k * p1[2] + k * k * p2[2],
    ];
  }
  if (type === "lateral") {
    return [bx + k * 1.1, Math.max(0.21, by), bz + k * 1.45];
  }
  return [
    bx + k * (type === "driven" ? 2.75 : 2.25),
    Math.max(0.21, by + (type === "driven" ? k * 0.28 : 0)),
    bz,
  ];
}

function getTechniqueMotionKind(technique) {
  const cat = technique?.category_code || "A";
  const id = technique?.id || "";
  if (id === "TECH_D10") return "bicycle";
  if (id === "TECH_E02") return "slide";
  if (cat === "F" || id === "TECH_G03" || id === "TECH_G08") return "jump_header";
  if (id === "TECH_G04" || id === "TECH_G05") return "dive_save";
  if (cat === "A") return "control";
  if (cat === "C") return "dribble";
  if (cat === "E") return "defend";
  return "kick";
}

function AnimatedTechniqueScene({ technique, teamSide = "home", isPlaying, speed, progressRef, onProgressTick }) {
  const rig = technique?.rig || {};
  const isGK = technique?.category_code === "G";
  const motionKind = getTechniqueMotionKind(technique);
  const showGoal = ["D", "G"].includes(technique?.category_code) || ["TECH_F01", "TECH_H02", "TECH_H04"].includes(technique?.id);

  const rootRef = useRef();
  const pelvisRef = useRef();
  const torsoRef = useRef();
  const headRef = useRef();
  const lLegHipRef = useRef();
  const lLegKneeRef = useRef();
  const rLegHipRef = useRef();
  const rLegKneeRef = useRef();
  const lArmShRef = useRef();
  const lArmElRef = useRef();
  const rArmShRef = useRef();
  const rArmElRef = useRef();
  const ballRef = useRef();
  const ballShadowRef = useRef();
  const pulseRef = useRef();

  const kitColor = isGK ? (teamSide === "away" ? "#a855f7" : "#f59e0b") : teamSide === "away" ? "#ef4444" : "#10b981";
  const shortsColor = isGK ? "#581c87" : teamSide === "away" ? "#7f1d1d" : "#064e3b";
  const sockColor = isGK ? "#d97706" : teamSide === "away" ? "#b91c1c" : "#047857";

  const trajectoryPoints = useMemo(() => {
    if ((rig.arcType || "ground") === "none") return null;
    const pts = [];
    const isReceive = rig.arcType === "cushion" || rig.arcType === "down" || isGK;
    for (let i = 0; i <= 24; i++) {
      const t = isReceive ? (i / 24) * 0.52 : 0.52 + (i / 24) * 0.48;
      pts.push(evaluateBallAtPhase(technique, t));
    }
    return pts;
  }, [technique, rig.arcType, isGK]);

  useFrame((_, delta) => {
    if (isPlaying) {
      progressRef.current = (progressRef.current + delta * 0.31 * speed) % 1;
    }
    const u = progressRef.current;
    onProgressTick(u);

    // Kinematic state across 4 biomechanical phases:
    // 0.00..0.30: Approach stride
    // 0.30..0.48: Plant & wind-up
    // 0.48..0.62: Strike / Peak action (impact at u=0.52)
    // 0.62..1.00: Follow-through & recovery
    let rootX = 0;
    let rootY = 0;
    let bodyRoll = 0;
    let torsoLean = -(rig.torsoLean || 0.15);
    let torsoTwist = 0;
    let headTilt = -(rig.headTilt || 0.08);
    let lHip = 0;
    let lKnee = -0.15;
    let rHip = 0;
    let rKnee = -0.15;
    let lArmZ = 0;
    let rArmZ = 0;
    let lArmX = -0.25;
    let rArmX = 0.25;

    if (motionKind === "kick") {
      if (u < 0.30) {
        const k = u / 0.30;
        rootX = lerp(-0.95, -0.15, smooth(k));
        const stride = Math.sin(k * Math.PI * 2.2);
        lHip = stride * 0.45;
        rHip = -stride * 0.45;
        lKnee = stride < 0 ? stride * 0.75 : -0.15;
        rKnee = stride > 0 ? -stride * 0.75 : -0.15;
        lArmZ = -stride * 0.5;
        rArmZ = stride * 0.5;
        torsoLean = -0.18;
      } else if (u < 0.48) {
        // Plant left leg firmly beside ball & coil right kicking leg BACK
        const k = smooth((u - 0.30) / 0.18);
        rootX = lerp(-0.15, 0.0, k);
        lHip = lerp(0.15, 0.32, k);
        lKnee = lerp(-0.2, -0.35, k);
        rHip = lerp(-0.2, -0.92, k);   // Backswing coil!
        rKnee = lerp(-0.3, -1.25, k);  // Heel cocked behind!
        torsoLean = lerp(-0.18, -(rig.torsoLean || 0.18) * 0.5, k);
        torsoTwist = lerp(0, (rig.torsoTwist || 0.3) * 1.1, k);
        lArmX = lerp(-0.25, -0.95, k); // Balance arm out wide
        lArmZ = lerp(0, 0.55, k);
        rArmZ = lerp(0, -0.45, k);
      } else if (u < 0.64) {
        // Explosive whip FORWARD through the ball!
        const k = smooth((u - 0.48) / 0.16);
        rootX = lerp(0.0, 0.12, k);
        lHip = lerp(0.32, -0.18, k);
        lKnee = -0.32;
        rHip = lerp(-0.92, 0.88, k);   // Powerful leg swing forward!
        rKnee = lerp(-1.25, -0.08, k); // Snaps straight at impact!
        torsoLean = lerp(-(rig.torsoLean || 0.18) * 0.5, -(rig.torsoLean || 0.22) * 1.1, k);
        torsoTwist = lerp((rig.torsoTwist || 0.3) * 1.1, -(rig.torsoTwist || 0.25) * 0.6, k);
        lArmX = -0.85;
        lArmZ = lerp(0.55, -0.55, k);
        rArmZ = lerp(-0.45, 0.65, k);
      } else {
        // Follow-through & landing stride
        const k = smooth((u - 0.64) / 0.36);
        rootX = lerp(0.12, 0.48, k);
        lHip = lerp(-0.18, -0.35, k);
        lKnee = lerp(-0.32, -0.45, k);
        rHip = lerp(0.88, 0.35, k);
        rKnee = lerp(-0.08, -0.25, k);
        torsoLean = lerp(-(rig.torsoLean || 0.22), -0.12, k);
        lArmX = lerp(-0.85, -0.3, k);
        lArmZ = lerp(-0.55, 0.1, k);
        rArmZ = lerp(0.65, -0.1, k);
      }
    } else if (motionKind === "control") {
      const kPeak = u < 0.52 ? smooth(u / 0.52) : 1 - 0.5 * smooth((u - 0.52) / 0.48);
      rootX = u < 0.52 ? lerp(-0.35, 0.0, kPeak) : lerp(0.0, 0.35, (u - 0.52) / 0.48);
      torsoLean = -(rig.torsoLean || 0.1) * kPeak;
      torsoTwist = (rig.torsoTwist || 0.2) * kPeak;
      lHip = 0.15 * kPeak;
      lKnee = -0.28 * kPeak;
      // Lift receiving foot/thigh smoothly to meet ball, then withdraw to cushion
      const cushion = u >= 0.46 && u <= 0.68 ? Math.sin(((u - 0.46) / 0.22) * Math.PI) * -0.25 : 0;
      rHip = (Math.abs(rig.rHip || -0.5) * 1.15) * kPeak + cushion;
      rKnee = -(rig.rKnee || 0.45) * kPeak;
      lArmX = -0.65 * kPeak;
      rArmX = 0.65 * kPeak;
    } else if (motionKind === "jump_header") {
      if (u < 0.32) {
        const k = smooth(u / 0.32);
        rootX = lerp(-0.65, -0.1, k);
        rootY = -0.14 * Math.sin(k * Math.PI); // Gather crouch before takeoff
        lKnee = -0.55 * k;
        rKnee = -0.55 * k;
        lArmZ = -0.5 * k;
        rArmZ = -0.5 * k;
      } else if (u < 0.62) {
        const k = smooth((u - 0.32) / 0.30);
        const arc = Math.sin(k * Math.PI);
        rootX = lerp(-0.1, 0.18, k);
        rootY = 0.68 * arc;
        // Back arches backward early, then snaps head forward into ball at u=0.52
        torsoLean = u < 0.48 ? 0.35 : lerp(0.35, -0.38, (u - 0.48) / 0.14);
        headTilt = u < 0.48 ? 0.25 : -0.35;
        lArmX = -1.05;
        rArmX = 1.05;
        lKnee = -0.65 * arc;
        rKnee = -0.45 * arc;
      } else {
        const k = smooth((u - 0.62) / 0.38);
        rootX = lerp(0.18, 0.35, k);
        rootY = 0;
        lKnee = lerp(-0.45, -0.15, k);
        rKnee = lerp(-0.45, -0.15, k);
      }
    } else if (motionKind === "dive_save") {
      const k = u < 0.55 ? smooth(u / 0.55) : 1 - smooth((u - 0.55) / 0.45);
      rootY = 0.35 * k;
      bodyRoll = (rig.bodyRoll || 1.2) * k;
      lArmZ = 2.1 * k;
      rArmZ = 2.1 * k;
      lArmX = -0.25 * k;
      rArmX = 0.25 * k;
      lKnee = -0.35 * k;
      rKnee = -0.35 * k;
    } else if (motionKind === "slide") {
      const k = u < 0.55 ? smooth(u / 0.55) : 1 - smooth((u - 0.55) / 0.45);
      rootX = lerp(-0.6, 0.45, u);
      rootY = -0.48 * k;
      torsoLean = 0.85 * k;
      rHip = 1.15 * k;
      rKnee = -0.1 * k;
      lHip = -0.2 * k;
      lKnee = -1.15 * k;
      lArmX = -0.6 * k;
    } else if (motionKind === "bicycle") {
      const k = u < 0.55 ? smooth(u / 0.55) : 1 - smooth((u - 0.55) / 0.45);
      rootY = 0.85 * k;
      torsoLean = 1.45 * k;
      rHip = 1.65 * k;
      lHip = 0.75 * k;
      lKnee = -0.4 * k;
      rKnee = -0.15 * k;
    } else {
      // Dribble / Defend: dynamic footwork & feint sway
      const sway = Math.sin(u * Math.PI * 2);
      rootX = lerp(-0.45, 0.45, u);
      lHip = sway * 0.45;
      rHip = -sway * 0.45;
      lKnee = -0.35 - Math.abs(sway) * 0.25;
      rKnee = -0.35 - Math.abs(sway) * 0.25;
      torsoLean = -(rig.torsoLean || 0.22);
      bodyRoll = (rig.bodyRoll || 0.12) * sway;
      lArmZ = -sway * 0.45;
      rArmZ = sway * 0.45;
    }

    if (rootRef.current) {
      rootRef.current.position.set(rootX, rootY, 0);
      rootRef.current.rotation.x = bodyRoll;
    }
    if (pelvisRef.current) {
      pelvisRef.current.rotation.y = torsoTwist;
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.z = torsoLean;
    }
    if (headRef.current) {
      headRef.current.rotation.z = headTilt;
    }
    if (lLegHipRef.current && lLegKneeRef.current) {
      lLegHipRef.current.rotation.z = lHip;
      lLegKneeRef.current.rotation.z = lKnee;
    }
    if (rLegHipRef.current && rLegKneeRef.current) {
      rLegHipRef.current.rotation.z = rHip;
      rLegKneeRef.current.rotation.z = rKnee;
    }
    if (lArmShRef.current && rArmShRef.current) {
      lArmShRef.current.rotation.set(lArmX, 0, lArmZ);
      rArmShRef.current.rotation.set(rArmX, 0, rArmZ);
    }
    if (lArmElRef.current && rArmElRef.current) {
      lArmElRef.current.rotation.z = 0.35;
      rArmElRef.current.rotation.z = 0.35;
    }

    if (ballRef.current && ballShadowRef.current) {
      const [bx, by, bz] = evaluateBallAtPhase(technique, u);
      ballRef.current.position.set(bx, by, bz);
      ballRef.current.rotation.z -= delta * (u > 0.52 ? 12 : 3);
      ballRef.current.rotation.y += delta * (rig.arcType === "curve" ? 10 : 2);
      ballShadowRef.current.position.set(bx, 0.015, bz);
      const shScale = Math.max(0.45, 1 - (by - 0.21) * 0.25);
      ballShadowRef.current.scale.set(shScale, shScale, 1);
    }

    if (pulseRef.current) {
      const distFromImpact = Math.abs(u - 0.52);
      const visible = distFromImpact < 0.14;
      pulseRef.current.visible = visible;
      if (visible) {
        const s = 0.7 + (1 - distFromImpact / 0.14) * 1.6;
        pulseRef.current.scale.set(s, s, s);
      }
    }
  });

  return (
    <>
      {showGoal && <MiniGoal x={3.2} />}

      <group ref={rootRef}>
        <group ref={pelvisRef} position={[0, 0.92, 0]}>
          {/* Shorts Pelvis */}
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.24, 0.42]} />
            <meshStandardMaterial color={shortsColor} roughness={0.65} />
          </mesh>

          {/* Left Leg (Support/Plant) */}
          <group ref={lLegHipRef} position={[0, -0.06, -0.14]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <cylinderGeometry args={[0.105, 0.085, 0.42, 12]} />
              <meshStandardMaterial color={shortsColor} />
            </mesh>
            <group ref={lLegKneeRef} position={[0, -0.42, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.065, 0.4, 12]} />
                <meshStandardMaterial color={sockColor} />
              </mesh>
              {/* Detailed Football Boot */}
              <mesh position={[0.07, -0.43, 0]} castShadow>
                <boxGeometry args={[0.26, 0.09, 0.12]} />
                <meshStandardMaterial color="#0f172a" roughness={0.4} />
              </mesh>
            </group>
          </group>

          {/* Right Leg (Active Striking/Control Limb - cyan boot) */}
          <group ref={rLegHipRef} position={[0, -0.06, 0.14]}>
            <mesh position={[0, -0.21, 0]} castShadow>
              <cylinderGeometry args={[0.105, 0.085, 0.42, 12]} />
              <meshStandardMaterial color={shortsColor} />
            </mesh>
            <group ref={rLegKneeRef} position={[0, -0.42, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow>
                <cylinderGeometry args={[0.08, 0.065, 0.4, 12]} />
                <meshStandardMaterial color={sockColor} />
              </mesh>
              <mesh position={[0.07, -0.43, 0]} castShadow>
                <boxGeometry args={[0.26, 0.095, 0.125]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.3} roughness={0.35} />
              </mesh>
            </group>
          </group>

          {/* Athletic Tapered Torso */}
          <group ref={torsoRef} position={[0, 0.12, 0]}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.27, 0.21, 0.62, 14]} />
              <meshStandardMaterial color={kitColor} roughness={0.45} />
            </mesh>
            {/* Shoulder pads */}
            <mesh position={[0, 0.58, 0]} castShadow>
              <boxGeometry args={[0.26, 0.14, 0.64]} />
              <meshStandardMaterial color={kitColor} roughness={0.45} />
            </mesh>

            {/* Left Arm */}
            <group ref={lArmShRef} position={[0, 0.56, -0.32]}>
              <mesh position={[0, -0.17, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.058, 0.32, 10]} />
                <meshStandardMaterial color={kitColor} />
              </mesh>
              <group ref={lArmElRef} position={[0, -0.32, 0]}>
                <mesh position={[0, -0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.045, 0.28, 10]} />
                  <meshStandardMaterial color="#e2c7a8" />
                </mesh>
                <mesh position={[0, -0.29, 0]}>
                  <sphereGeometry args={isGK ? [0.08, 10, 10] : [0.055, 10, 10]} />
                  <meshStandardMaterial color={isGK ? "#fde68a" : "#e2c7a8"} />
                </mesh>
              </group>
            </group>

            {/* Right Arm */}
            <group ref={rArmShRef} position={[0, 0.56, 0.32]}>
              <mesh position={[0, -0.17, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.058, 0.32, 10]} />
                <meshStandardMaterial color={kitColor} />
              </mesh>
              <group ref={rArmElRef} position={[0, -0.32, 0]}>
                <mesh position={[0, -0.14, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.045, 0.28, 10]} />
                  <meshStandardMaterial color="#e2c7a8" />
                </mesh>
                <mesh position={[0, -0.29, 0]}>
                  <sphereGeometry args={isGK ? [0.08, 10, 10] : [0.055, 10, 10]} />
                  <meshStandardMaterial color={isGK ? "#fde68a" : "#e2c7a8"} />
                </mesh>
              </group>
            </group>

            {/* Neck & Head */}
            <group ref={headRef} position={[0, 0.68, 0]}>
              <mesh position={[0, 0.06, 0]}>
                <cylinderGeometry args={[0.075, 0.085, 0.12, 10]} />
                <meshStandardMaterial color="#e2c7a8" />
              </mesh>
              <mesh position={[0, 0.24, 0]} castShadow>
                <sphereGeometry args={[0.185, 18, 18]} />
                <meshStandardMaterial color="#f1c29b" roughness={0.62} />
              </mesh>
              {/* Hair crown */}
              <mesh position={[-0.03, 0.31, 0]}>
                <sphereGeometry args={[0.17, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color="#1e293b" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>
      </group>

      {/* Patterned Animated Ball + Shadow */}
      <group ref={ballRef} position={[rig.ballX ?? 0.58, rig.ballY ?? 0.21, rig.ballZ ?? 0]}>
        <SoccerBallMesh />
      </group>
      <mesh ref={ballShadowRef} position={[rig.ballX ?? 0.58, 0.015, rig.ballZ ?? 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.24, 16]} />
        <meshBasicMaterial color="#020617" transparent opacity={0.45} />
      </mesh>

      {/* Contact Impact Pulse Ring */}
      <mesh
        ref={pulseRef}
        position={[rig.ballX ?? 0.58, Math.max(0.04, rig.ballY ?? 0.21), rig.ballZ ?? 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.28, 0.42, 24]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.9} />
      </mesh>

      {trajectoryPoints && (
        <Line
          points={trajectoryPoints}
          color={rig.arcType === "cushion" || rig.arcType === "down" ? "#fbbf24" : "#38bdf8"}
          lineWidth={3}
          dashed={rig.arcType === "cushion" || rig.arcType === "down"}
          dashSize={0.22}
          gapSize={0.1}
        />
      )}
    </>
  );
}

export default function TechniquePoseViewer({
  technique,
  compact = false,
  hideTopBadge = false,
  teamSide = "home",
  titleOverride = "",
}) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [uiProgress, setUiProgress] = useState(0);
  const progressRef = useRef(0);
  const lastUiSyncRef = useRef(0);

  const handleProgressTick = (u) => {
    if (Math.abs(u - lastUiSyncRef.current) > 0.025) {
      lastUiSyncRef.current = u;
      setUiProgress(u);
    }
  };

  const phaseLabel =
    uiProgress < 0.30
      ? "1. Approach"
      : uiProgress < 0.48
        ? "2. Plant & Wind-up"
        : uiProgress < 0.64
          ? "3. Strike / Contact"
          : "4. Follow-Through";

  return (
    <div
      className={`w-full ${compact ? "h-48" : "h-80"} rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative flex flex-col`}
    >
      <div className="flex-1 relative min-h-0">
        <Canvas shadows camera={{ position: [1.3, 1.75, 3.6], fov: 42 }}>
          <color attach="background" args={["#070b14"]} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 7, 5]} intensity={1.35} castShadow />
          <directionalLight position={[-3, 4, -3]} intensity={0.5} color="#7dd3fc" />

          {/* Two-tone striped mini pitch */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[9, 6]} />
            <meshStandardMaterial color="#15803d" roughness={0.88} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
            <planeGeometry args={[3.2, 6]} />
            <meshStandardMaterial color="#166534" roughness={0.88} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <ringGeometry args={[1.45, 1.52, 48]} />
            <meshBasicMaterial color="#34d399" transparent opacity={0.55} />
          </mesh>

          <AnimatedTechniqueScene
            technique={technique}
            teamSide={teamSide}
            isPlaying={isPlaying}
            speed={speed}
            progressRef={progressRef}
            onProgressTick={handleProgressTick}
          />
          <OrbitControls enablePan={false} minDistance={2.2} maxDistance={7.5} target={[0.5, 0.95, 0]} />
        </Canvas>

        {/* Live Video Phase Pill */}
        {!hideTopBadge && (
          <div className="absolute top-2 left-2.5 flex items-center gap-1.5 bg-slate-950/85 px-2.5 py-0.5 rounded-full border border-slate-800 text-[10px] pointer-events-none">
            <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`} />
            <span className="text-slate-200 font-semibold">{titleOverride || "3D Technique Motion"}</span>
            <span className="text-sky-400">· {phaseLabel}</span>
          </div>
        )}
      </div>

      {/* Compact Video Playback Bar */}
      {!compact && (
        <div className="h-9 bg-slate-950/95 border-t border-slate-800 px-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 cursor-pointer"
            title={isPlaying ? "Pause 3D video" : "Play 3D video"}
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => {
              progressRef.current = 0;
              setUiProgress(0);
              setIsPlaying(true);
            }}
            className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 cursor-pointer"
            title="Replay"
          >
            <RotateCcw className="w-3 h-3" />
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={uiProgress}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setIsPlaying(false);
              progressRef.current = val;
              setUiProgress(val);
            }}
            className="flex-1 accent-emerald-500 h-1"
            title="Scrub technique animation"
          />

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
            className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] font-mono text-sky-300 border border-slate-800 cursor-pointer"
            title="Toggle slow motion"
          >
            {speed}x
          </button>
        </div>
      )}
    </div>
  );
}
