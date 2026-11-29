import React from "react";
import { Camera, Compass, Eye, Layers, Lightbulb, MapPin, Play, Pause, RotateCcw, Sun, Zap } from "lucide-react";
import { useTactixStore } from "../../store/useTactixStore";

export default function BottomToolbar() {
  const activeScenarioId = useTactixStore((s) => s.activeScenarioId);
  const tacticalMode = useTactixStore((s) => s.tacticalMode);
  const isPlaying = useTactixStore((s) => s.isPlaying);
  const playbackProgress = useTactixStore((s) => s.playbackProgress);
  const playbackSpeed = useTactixStore((s) => s.playbackSpeed);
  const holoMode = useTactixStore((s) => s.holoMode);
  const simulationLoading = useTactixStore((s) => s.simulationLoading);

  const cameraSystemMode = useTactixStore((s) => s.cameraSystemMode);
  const cameraTarget = useTactixStore((s) => s.cameraTarget);
  const lightingMode = useTactixStore((s) => s.lightingMode);
  const showEnvironmentStands = useTactixStore((s) => s.showEnvironmentStands);
  const showEnvironmentLighting = useTactixStore((s) => s.showEnvironmentLighting);

  const setTacticalMode = useTactixStore((s) => s.setTacticalMode);
  const setCameraSystemMode = useTactixStore((s) => s.setCameraSystemMode);
  const setCameraTarget = useTactixStore((s) => s.setCameraTarget);
  const toggleLightingMode = useTactixStore((s) => s.toggleLightingMode);
  const toggleEnvironmentStands = useTactixStore((s) => s.toggleEnvironmentStands);
  const toggleEnvironmentLighting = useTactixStore((s) => s.toggleEnvironmentLighting);

  const setIsPlaying = useTactixStore((s) => s.setIsPlaying);
  const setPlaybackProgress = useTactixStore((s) => s.setPlaybackProgress);
  const setPlaybackSpeed = useTactixStore((s) => s.setPlaybackSpeed);
  const toggleHoloMode = useTactixStore((s) => s.toggleHoloMode);
  const runSimulation = useTactixStore((s) => s.runSimulation);
  const loadScenario = useTactixStore((s) => s.loadScenario);

  const handlePlayToggle = async () => {
    if (!useTactixStore.getState().simulationResult) {
      await runSimulation(false);
    }
    if (playbackProgress >= 1) {
      setPlaybackProgress(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="h-14 border-t border-slate-800 bg-slate-950/95 px-4 flex items-center justify-between gap-3 overflow-x-auto select-none">
      {/* Left: Simulation & Playback Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => runSimulation(true)}
          disabled={simulationLoading}
          className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Zap className="w-3.5 h-3.5" />
          {simulationLoading ? "Simulating..." : "Simulate"}
        </button>

        <button
          onClick={handlePlayToggle}
          className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium flex items-center gap-1.5 border border-slate-700 cursor-pointer whitespace-nowrap"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
          {isPlaying ? "Pause" : "Play"}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={playbackProgress}
          onChange={(e) => {
            setIsPlaying(false);
            setPlaybackProgress(parseFloat(e.target.value));
          }}
          className="w-20 accent-emerald-500 hidden sm:block"
          title="Simulation playback timeline"
        />

        <button
          onClick={() => setPlaybackSpeed(playbackSpeed === 1 ? 0.5 : playbackSpeed === 0.5 ? 1.5 : 1)}
          className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-sky-300 font-mono text-[11px] border border-slate-800 cursor-pointer"
          title="Playback speed"
        >
          {playbackSpeed}x
        </button>

        <button
          onClick={() => loadScenario(activeScenarioId)}
          className="px-2.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 text-xs flex items-center gap-1 border border-slate-800 cursor-pointer whitespace-nowrap"
          title="Reset pitch"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center: Dual Camera Switching Control (Tactical Orthographic vs Match Perspective) */}
      <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 rounded-xl p-1">
        <span className="text-[10px] uppercase font-bold text-slate-500 px-2 flex items-center gap-1">
          <Camera className="w-3 h-3 text-cyan-400" />
          Camera:
        </span>

        {/* Tactical Orthographic Camera Button */}
        <button
          onClick={() => setCameraSystemMode("tactical")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            cameraSystemMode === "tactical"
              ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/50 shadow-md shadow-cyan-950/50"
              : "text-slate-400 hover:text-slate-200"
          }`}
          title="Tactical Camera: True Orthographic projection, full pitch view with zoom, pan, and rotation"
        >
          <Compass className="w-3.5 h-3.5" />
          Tactical (Ortho)
        </button>

        {/* Match Perspective Camera Button */}
        <button
          onClick={() => setCameraSystemMode("match")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
            cameraSystemMode === "match"
              ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 shadow-md shadow-emerald-950/50"
              : "text-slate-400 hover:text-slate-200"
          }`}
          title="Match Camera: Perspective projection with smooth movement and target follow"
        >
          <Eye className="w-3.5 h-3.5" />
          Match (Perspective)
        </button>

        {/* Target Focus Selector in Match Camera */}
        {cameraSystemMode === "match" && (
          <div className="hidden lg:flex items-center gap-1 pl-1 border-l border-slate-800">
            <span className="text-[10px] text-slate-500 uppercase px-1 font-mono">Focus:</span>
            {[
              { label: "Centre", pos: [0, 0, 0] },
              { label: "North Goal", pos: [0, 0, -52.5] },
              { label: "South Goal", pos: [0, 0, 52.5] },
            ].map((f) => {
              const active = cameraTarget[0] === f.pos[0] && cameraTarget[2] === f.pos[2];
              return (
                <button
                  key={f.label}
                  onClick={() => setCameraTarget(f.pos)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer ${
                    active ? "bg-slate-800 text-white font-bold" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Environment Layer Toggles & Mode Selection */}
      <div className="flex items-center gap-2">
        {/* Toggle Stadium Grandstands */}
        <button
          onClick={toggleEnvironmentStands}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer flex items-center gap-1 ${
            showEnvironmentStands
              ? "bg-slate-800 text-slate-200 border-slate-700"
              : "bg-slate-950 text-slate-500 border-slate-800 line-through"
          }`}
          title="Toggle 3D Stadium Grandstands"
        >
          <Layers className="w-3 h-3 text-cyan-400" />
          Stands
        </button>

        {/* Toggle Stadium Floodlight Towers */}
        <button
          onClick={toggleEnvironmentLighting}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer flex items-center gap-1 ${
            showEnvironmentLighting
              ? "bg-slate-800 text-amber-200 border-slate-700"
              : "bg-slate-950 text-slate-500 border-slate-800 line-through"
          }`}
          title="Toggle Stadium Floodlight Towers"
        >
          <Lightbulb className="w-3 h-3 text-amber-400" />
          Lights
        </button>

        {/* Toggle Lighting Mode (Night vs Day) */}
        <button
          onClick={toggleLightingMode}
          className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer flex items-center gap-1 ${
            lightingMode === "night"
              ? "bg-slate-800 text-sky-200 border-slate-700"
              : "bg-amber-500/20 text-amber-200 border-amber-500/40"
          }`}
          title="Toggle Day Sun vs Night Floodlights"
        >
          <Sun className="w-3 h-3 text-amber-400" />
          {lightingMode === "night" ? "Night" : "Day"}
        </button>

        {/* Coordinate System Badge */}
        <div className="hidden 2xl:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400">
          <MapPin className="w-3 h-3 text-cyan-400" />
          <span>X: 68m (Width) · Z: 105m (Length) · Y=0</span>
        </div>
      </div>
    </div>
  );
}
