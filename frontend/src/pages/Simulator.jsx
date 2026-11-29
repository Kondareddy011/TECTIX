import React from "react";
import { Compass, Sparkles, Video, ShieldAlert, Activity } from "lucide-react";
import SceneManager from "../three/core/SceneManager";
import PlayerTechniquePopup from "../components/PlayerTechniquePopup";
import LeftSimulatorSidebar from "../features/formations/LeftSimulatorSidebar";
import RightSimulatorSidebar from "../features/simulation/RightSimulatorSidebar";
import BottomToolbar from "../features/simulation/BottomToolbar";
import { useTactixStore } from "../store/useTactixStore";

export default function Simulator() {
  const activeFormationType = useTactixStore((s) => s.activeFormationType);
  const tacticalMode = useTactixStore((s) => s.tacticalMode);
  const cameraPreset = useTactixStore((s) => s.cameraPreset);
  const cameraSystemMode = useTactixStore((s) => s.cameraSystemMode);
  const holoMode = useTactixStore((s) => s.holoMode);
  const interactionMode = useTactixStore((s) => s.interactionMode);
  const simulationResult = useTactixStore((s) => s.simulationResult);
  const selectedPlayerId = useTactixStore((s) => s.selectedPlayerId);
  const techniquePopupOpen = useTactixStore((s) => s.techniquePopupOpen);
  const setTechniquePopupOpen = useTactixStore((s) => s.setTechniquePopupOpen);
  const setIsPlaying = useTactixStore((s) => s.setIsPlaying);
  const setPlaybackProgress = useTactixStore((s) => s.setPlaybackProgress);
  const selectPlayer = useTactixStore((s) => s.selectPlayer);
  const players = useTactixStore((s) => s.players);
  const playbackProgress = useTactixStore((s) => s.playbackProgress);

  const selectedPlayer = players.find((p) => p.id === selectedPlayerId);
  const kickEvents = simulationResult?.kick_events || [];
  const moveSequence = simulationResult?.move_sequence || [];
  const activeMove =
    moveSequence.find((m) => playbackProgress >= m.start_t && playbackProgress <= m.end_t + 0.04) ||
    moveSequence[moveSequence.length - 1] ||
    null;
  const nextMove = simulationResult?.next_move_prediction;
  const strategy = simulationResult?.strategy_visuals;

  const handleJumpMove = (move) => {
    setIsPlaying(false);
    setPlaybackProgress(Math.min(0.98, (move.start_t + move.end_t) / 2));
    if (move.actor_id) {
      selectPlayer(move.actor_id, false);
    }
  };

  // Broadcast Match Timer (Calculated from playback progress or 90:25)
  const matchMinute = Math.floor(88 + playbackProgress * 4);
  const matchSecond = Math.floor((playbackProgress * 240) % 60);
  const timeFormatted = `${matchMinute}:${matchSecond < 10 ? "0" : ""}${matchSecond}`;

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col bg-slate-950 overflow-hidden">
      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSimulatorSidebar />

        {/* Center 3D Pitch */}
        <div className="flex-1 relative min-w-0">
          <SceneManager />

          {/* EA Sports FC / Broadcast Match Scoreboard Overlay (Image 4) */}
          {!holoMode && (
            <div className="absolute top-3 left-4 z-20 pointer-events-none select-none">
              <div className="flex items-stretch bg-slate-950/90 backdrop-blur border border-slate-700/80 rounded-xl overflow-hidden shadow-2xl">
                {/* Home Club */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 border-r border-slate-800">
                  <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center text-[10px] font-black text-slate-950">
                    R
                  </div>
                  <span className="font-black text-xs text-white tracking-wider">MAD</span>
                  <span className="text-base font-black text-white pl-1">1</span>
                </div>

                {/* Away Club */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/90 border-r border-slate-800">
                  <span className="text-base font-black text-white pr-1">1</span>
                  <span className="font-black text-xs text-rose-400 tracking-wider">ATM</span>
                  <div className="w-4 h-4 rounded-full bg-rose-600 flex items-center justify-center text-[10px] font-black text-white">
                    A
                  </div>
                </div>

                {/* Match Clock */}
                <div className="flex items-center px-3 py-1.5 bg-emerald-950/80 text-emerald-400 font-mono font-bold text-xs tracking-wider">
                  <Activity className="w-3.5 h-3.5 mr-1 animate-pulse text-emerald-400" />
                  {timeFormatted}
                </div>
              </div>

              {/* Dynamic Match Phase Ticker */}
              <div className="mt-1 flex items-center gap-2">
                <div className="px-2.5 py-0.5 rounded-md bg-slate-950/80 border border-slate-800 text-[10px] text-slate-300 font-medium inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  <span>
                    {cameraSystemMode === "tactical"
                      ? "Tactical Camera (Ortho) · Full 105m × 68m Pitch"
                      : "Match Camera (Perspective) · Smooth Track"}
                  </span>
                </div>
                <div className="px-2 py-0.5 rounded-md bg-slate-900/80 border border-cyan-500/30 text-[10px] text-cyan-300 font-mono">
                  Coord: X[-34..34] Z[-52.5..52.5] Y=0
                </div>
              </div>
            </div>
          )}

          {/* Top Floating Tactical HUD in Holographic Mode (Image 1) */}
          {holoMode && (
            <div className="absolute top-3 left-4 right-4 flex items-start justify-between pointer-events-none gap-2 z-20">
              <div className="px-3 py-2 rounded-xl bg-slate-950/90 backdrop-blur border border-cyan-500/40 text-xs space-y-0.5 pointer-events-auto shadow-lg shadow-cyan-950/40">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-cyan-300 tracking-wider font-mono">
                    HOLO TACTICAL BLUEPRINT
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="font-bold text-white">{activeFormationType}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-amber-300 capitalize font-semibold">{tacticalMode} Strategy</span>
                </div>
                {selectedPlayer && (
                  <div className="text-[11px] text-slate-300 font-mono">
                    Selected: <strong className="text-cyan-300">{selectedPlayer.tactical_role} #{selectedPlayer.number}</strong> at ({selectedPlayer.x}m, {selectedPlayer.z}m)
                  </div>
                )}
              </div>

              {simulationResult && (
                <div className="px-3.5 py-2 rounded-xl bg-slate-950/90 backdrop-blur border border-cyan-500/40 text-right pointer-events-auto">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Tactical Score</div>
                  <div className="text-2xl font-black text-cyan-300 leading-none">
                    {simulationResult.tactical_score}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* On-Click Player Relevant Technique 3D Pop-Up */}
          {techniquePopupOpen && selectedPlayer && (
            <PlayerTechniquePopup
              player={selectedPlayer}
              kickEvents={kickEvents}
              onClose={() => setTechniquePopupOpen(false)}
            />
          )}

          {/* Bottom Interactive Move-by-Move Stepper & Tactical Status Bar (Matching Image 2) */}
          <div className="absolute bottom-3 left-3 right-3 z-20 space-y-2 pointer-events-none">
            {/* Interactive Move-by-Move Stepper (Each and every move) */}
            {moveSequence.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-900 border border-slate-700 text-slate-400">
                  Moves
                </span>
                {moveSequence.map((m) => {
                  const isCurrent = activeMove?.step === m.step;
                  return (
                    <button
                      key={m.step}
                      onClick={() => handleJumpMove(m)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border backdrop-blur transition cursor-pointer ${
                        isCurrent
                          ? "bg-cyan-500/30 border-cyan-400 text-cyan-100 shadow-lg shadow-cyan-950/60 font-bold"
                          : "bg-slate-950/85 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-amber-300 mr-1 font-mono">M{m.step}</span>
                      {m.actor_label} ({m.move_type})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tactical Status Cards: Compact Block & Predicted Next Move (Image 2) */}
            <div className="grid md:grid-cols-2 gap-2.5">
              {/* Left Tactical Strategy Card */}
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 backdrop-blur border border-cyan-500/40 text-xs space-y-0.5 pointer-events-auto shadow-xl">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-cyan-300 font-bold">
                  <span className="flex items-center gap-1.5 font-mono">
                    <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
                    {strategy?.strategy_name || "COMPACT BLOCK & COUNTER RELIEF"}
                  </span>
                  {activeMove && (
                    <span className="font-mono text-amber-300">
                      MOVE {activeMove.step}/{moveSequence.length} · {activeMove.move_type.toUpperCase()}
                    </span>
                  )}
                </div>
                <p className="text-slate-200 text-[11px] leading-snug">
                  {activeMove
                    ? activeMove.description
                    : strategy?.strategy_summary ||
                      "Low defensive block congesting central channels. Quick vertical counter-release through wide channels upon turnover."}
                </p>
              </div>

              {/* Right Predicted Next Move Card (Exact Image 2 format) */}
              <div className="px-3.5 py-2.5 rounded-xl bg-slate-950/90 backdrop-blur border border-purple-500/50 text-xs space-y-0.5 pointer-events-auto shadow-xl">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-purple-300 font-bold">
                  <span className="flex items-center gap-1.5 font-mono">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    PREDICTED NEXT MOVE ({nextMove?.strategy || "DEFENSIVE BLOCK"})
                  </span>
                  <span className="px-2 py-0.5 rounded bg-purple-500/25 border border-purple-400/40 text-purple-200 font-mono font-bold text-[10px]">
                    {nextMove?.confidence || 85}% CONF
                  </span>
                </div>
                <p className="font-semibold text-white text-[11px] leading-snug">
                  {nextMove?.headline ||
                    "Center Midfielder slides to seal half-space; right winger initiates forward relief run into vacant flank."}
                </p>
              </div>
            </div>
          </div>
        </div>

        <RightSimulatorSidebar />
      </div>

      <BottomToolbar />
    </div>
  );
}
