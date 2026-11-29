import React, { useMemo } from "react";
import { Line } from "@react-three/drei";
import { pitchTo3D } from "../../data/fallbackFootballData";
import { useTactixStore } from "../../store/useTactixStore";

function ArrowTip({ from, to, color, size = 0.45 }) {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const angle = Math.atan2(dx, dz);
  return (
    <mesh position={[to[0], to[1], to[2]]} rotation={[Math.PI / 2, 0, -angle]}>
      <coneGeometry args={[size, size * 2.2, 12]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function buildArc(fromPos, toPos, loftHeight = 0.6, segments = 20) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const k = i / segments;
    const xm = fromPos[0] + (toPos[0] - fromPos[0]) * k;
    const zm = fromPos[1] + (toPos[1] - fromPos[1]) * k;
    const ym = 0.22 + 4 * k * (1 - k) * loftHeight;
    pts.push(pitchTo3D(xm, zm, ym));
  }
  return pts;
}

export default function PathRenderer() {
  const players = useTactixStore((s) => s.players);
  const customPaths = useTactixStore((s) => s.customPaths);
  const showPassingLanes = useTactixStore((s) => s.showPassingLanes);
  const showStrategyOverlay = useTactixStore((s) => s.showStrategyOverlay);
  const holoMode = useTactixStore((s) => s.holoMode);
  const playbackProgress = useTactixStore((s) => s.playbackProgress);
  const simulationResult = useTactixStore((s) => s.simulationResult);

  const engineLanes = simulationResult?.passing_lanes || [];
  const kickEvents = showStrategyOverlay ? simulationResult?.kick_events || [] : [];
  const trajectories = showStrategyOverlay ? simulationResult?.player_trajectories || [] : [];
  const moveSequence = showStrategyOverlay ? simulationResult?.move_sequence || [] : [];
  const strategyVisuals = showStrategyOverlay ? simulationResult?.strategy_visuals : null;
  const nextMove = showStrategyOverlay ? simulationResult?.next_move_prediction : null;

  // Tactical Passing Arrows (Matching Image 3: Solid Green Arrows with Arrowheads)
  const tacticalPassingArrows = useMemo(() => {
    if (!showPassingLanes) return [];
    if (engineLanes.length > 0) {
      return engineLanes
        .filter((l) => !l.blocked)
        .slice(0, 10)
        .map((lane) => {
          const start = pitchTo3D(lane.from_pos[0], lane.from_pos[1], 0.12);
          const end = pitchTo3D(lane.to_pos[0], lane.to_pos[1], 0.12);
          return { start, end, color: "#10b981", key: `pass-${lane.from_id}-${lane.to_id}` };
        });
    }

    // Dynamic tactical passing options between Home outfield players
    const home = players.filter((p) => p.team === "home" && p.role !== "goalkeeper");
    const arrows = [];
    for (let i = 0; i < home.length; i++) {
      const a = home[i];
      const viable = home
        .filter((b) => b.id !== a.id && b.x > a.x - 5) // forward or lateral
        .map((b) => ({ b, dist: Math.hypot(a.x - b.x, a.z - b.z) }))
        .filter((item) => item.dist >= 8 && item.dist <= 26)
        .sort((x, y) => x.dist - y.dist)[0];

      if (viable && arrows.length < 8) {
        arrows.push({
          start: pitchTo3D(a.x, a.z, 0.1),
          end: pitchTo3D(viable.b.x, viable.b.z, 0.1),
          color: "#10b981",
          key: `dyn-pass-${a.id}-${viable.b.id}`,
        });
      }
    }
    return arrows;
  }, [showPassingLanes, engineLanes, players]);

  // Tactical Pressing / Movement Vectors (Matching Image 3: Dashed Yellow/Amber Arrows)
  const tacticalPressingArrows = useMemo(() => {
    if (!showStrategyOverlay) return [];
    const homeMid = players.filter((p) => p.team === "home" && ["midfielder", "forward"].includes(p.role));
    const awayDef = players.filter((p) => p.team === "away");
    const arrows = [];

    for (const h of homeMid.slice(0, 5)) {
      const target = awayDef
        .map((a) => ({ a, dist: Math.hypot(h.x - a.x, h.z - a.z) }))
        .filter((item) => item.dist >= 6 && item.dist <= 22)
        .sort((x, y) => x.dist - y.dist)[0];

      if (target) {
        arrows.push({
          start: pitchTo3D(h.x, h.z, 0.12),
          end: pitchTo3D(target.a.x, target.a.z, 0.12),
          color: "#f59e0b",
          key: `press-${h.id}-${target.a.id}`,
        });
      }
    }
    return arrows;
  }, [showStrategyOverlay, players]);

  // Holographic Tactical Network linking nearby Home players (Image 1 & 2)
  const networkSegments = useMemo(() => {
    if (!holoMode) return [];
    const home = players.filter((p) => p.team === "home");
    const segs = [];
    for (let i = 0; i < home.length; i++) {
      const a = home[i];
      const neighbors = home
        .filter((b) => b.id !== a.id)
        .map((b) => ({ b, d: Math.hypot(a.x - b.x, a.z - b.z) }))
        .filter((item) => item.d <= 32)
        .sort((x, y) => x.d - y.d)
        .slice(0, 2);
      for (const n of neighbors) {
        if (a.id < n.b.id) {
          segs.push([pitchTo3D(a.x, a.z, 0.05), pitchTo3D(n.b.x, n.b.z, 0.05)]);
        }
      }
    }
    return segs;
  }, [players, holoMode]);

  const activeMove = useMemo(() => {
    if (!moveSequence.length) return null;
    return (
      moveSequence.find((m) => playbackProgress >= m.start_t && playbackProgress <= m.end_t + 0.04) ||
      moveSequence[0]
    );
  }, [moveSequence, playbackProgress]);

  const kickArcs = useMemo(
    () =>
      kickEvents.map((ev) => ({
        key: `kick-${ev.step}`,
        pts: buildArc(ev.from_pos, ev.to_pos, ev.loft_height || 0.7),
        color: ev.action_type === "shot" ? "#fbbf24" : ev.action_type === "clearance" ? "#a78bfa" : "#22d3ee",
      })),
    [kickEvents]
  );

  const nextMoveArc = useMemo(() => {
    if (!nextMove?.from_pos || !nextMove?.to_pos) return null;
    return buildArc(nextMove.from_pos, nextMove.to_pos, 0.95);
  }, [nextMove]);

  return (
    <group>
      {/* Holographic Formation Network Polygon (Image 1 & 2) */}
      {networkSegments.map((seg, idx) => (
        <Line
          key={`net-${idx}`}
          points={seg}
          color="#22d3ee"
          lineWidth={1.3}
          transparent
          opacity={0.25}
        />
      ))}

      {/* Solid Green Tactical Passing Arrows with Arrowheads (Image 3) */}
      {tacticalPassingArrows.map((arrow) => (
        <group key={arrow.key}>
          <Line
            points={[arrow.start, arrow.end]}
            color={arrow.color}
            lineWidth={2.8}
            transparent
            opacity={0.85}
          />
          <ArrowTip from={arrow.start} to={arrow.end} color={arrow.color} size={0.48} />
        </group>
      ))}

      {/* Dashed Yellow Tactical Pressing Arrows with Arrowheads (Image 3) */}
      {tacticalPressingArrows.map((arrow) => (
        <group key={arrow.key}>
          <Line
            points={[arrow.start, arrow.end]}
            color={arrow.color}
            lineWidth={2.4}
            dashed
            dashSize={1.2}
            gapSize={0.7}
            transparent
            opacity={0.8}
          />
          <ArrowTip from={arrow.start} to={arrow.end} color={arrow.color} size={0.42} />
        </group>
      ))}

      {/* Trajectories of players during simulation playback */}
      {trajectories.map((tr) => {
        if (!tr.points || tr.points.length < 2) return null;
        const pts3d = tr.points.map((pt) => pitchTo3D(pt[0], pt[1], 0.08));
        const isCurrentActor = activeMove?.actor_id === tr.player_id;
        const color = isCurrentActor ? "#fbbf24" : tr.team === "home" ? "#22d3ee" : "#fb7185";
        return (
          <group key={`traj-${tr.player_id}`}>
            <Line
              points={pts3d}
              color={color}
              lineWidth={isCurrentActor ? 3.2 : 1.6}
              dashed
              dashSize={0.9}
              gapSize={0.55}
              transparent
              opacity={isCurrentActor ? 0.95 : 0.45}
            />
            <ArrowTip
              from={pts3d[pts3d.length - 2]}
              to={pts3d[pts3d.length - 1]}
              color={color}
              size={isCurrentActor ? 0.42 : 0.28}
            />
          </group>
        );
      })}

      {/* Active Move Spotlight Rings */}
      {activeMove && (
        <group>
          <mesh position={pitchTo3D(activeMove.from_pos[0], activeMove.from_pos[1], 0.07)} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.85, 28]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
          </mesh>
          <mesh position={pitchTo3D(activeMove.to_pos[0], activeMove.to_pos[1], 0.07)} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.1, 1.6, 28]} />
            <meshBasicMaterial color="#22d3ee" transparent opacity={0.8} />
          </mesh>
        </group>
      )}

      {/* Strategy Defensive & Midfield Line Bands */}
      {strategyVisuals && (
        <group>
          <Line
            points={[
              pitchTo3D(strategyVisuals.defensive_line_x, 3, 0.06),
              pitchTo3D(strategyVisuals.defensive_line_x, 65, 0.06),
            ]}
            color="#34d399"
            lineWidth={2.2}
            dashed
            dashSize={2}
            gapSize={1.5}
            transparent
            opacity={0.45}
          />
          <Line
            points={[
              pitchTo3D(strategyVisuals.midfield_line_x, 5, 0.06),
              pitchTo3D(strategyVisuals.midfield_line_x, 63, 0.06),
            ]}
            color="#38bdf8"
            lineWidth={1.8}
            dashed
            dashSize={1.8}
            gapSize={1.8}
            transparent
            opacity={0.35}
          />
        </group>
      )}

      {/* Ball Kick Trajectory Arcs */}
      {kickArcs.map((arc) => (
        <group key={arc.key}>
          <Line points={arc.pts} color={arc.color} lineWidth={3.4} />
          <ArrowTip
            from={arc.pts[arc.pts.length - 2]}
            to={arc.pts[arc.pts.length - 1]}
            color={arc.color}
            size={0.55}
          />
        </group>
      ))}

      {/* Curving Predicted Next Move Arc (Image 2) */}
      {nextMoveArc && (
        <group>
          <Line
            points={nextMoveArc}
            color="#c084fc"
            lineWidth={4.2}
            dashed
            dashSize={1.5}
            gapSize={0.65}
          />
          <ArrowTip
            from={nextMoveArc[nextMoveArc.length - 2]}
            to={nextMoveArc[nextMoveArc.length - 1]}
            color="#c084fc"
            size={0.65}
          />
          <mesh
            position={pitchTo3D(nextMove.to_pos[0], nextMove.to_pos[1], 0.06)}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.7, 2.3, 32]} />
            <meshBasicMaterial color="#c084fc" transparent opacity={0.8} />
          </mesh>
        </group>
      )}

      {/* Custom User-Drawn Routes */}
      {customPaths.map((path) => {
        if (!path.points || path.points.length < 2) return null;
        const p0 = pitchTo3D(path.points[0][0], path.points[0][1], 0.22);
        const p1 = pitchTo3D(path.points[1][0], path.points[1][1], 0.22);
        const mid = [(p0[0] + p1[0]) / 2, path.path_type === "pass" ? 0.9 : 0.28, (p0[2] + p1[2]) / 2];
        const color = path.path_type === "pass" ? "#38bdf8" : "#fbbf24";
        return (
          <group key={path.id}>
            <Line
              points={[p0, mid, p1]}
              color={color}
              lineWidth={3}
              dashed={path.path_type === "run"}
              dashSize={1.1}
              gapSize={0.6}
            />
            <ArrowTip from={mid} to={p1} color={color} />
          </group>
        );
      })}
    </group>
  );
}
