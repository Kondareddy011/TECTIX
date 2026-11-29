import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Scale,
  Shield,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { MetricBadge } from "../components/common/MetricBadge";
import { SectionHeader } from "../components/common/SectionHeader";
import { TacticalCard } from "../components/common/TacticalCard";
import { analyticsApi, footballApi } from "../services/api";
import { useTactixStore } from "../store/useTactixStore";

// Player Role Definitions
const PLAYER_ROLES = [
  {
    role: "Goalkeeper (GK)",
    category: "Goalkeeping",
    number: 1,
    duty: "Shot stopping, command of area, box distribution, sweeping high defensive line.",
    keyTrait: "Reflexes, Aerial Reach, Composure",
    color: "from-amber-500/20 to-amber-600/5 text-amber-400 border-amber-500/30",
  },
  {
    role: "Center-Back (CB)",
    category: "Defense",
    number: 4,
    duty: "Aerial dominance, 1v1 ground duels, cover shadow positioning, line organization.",
    keyTrait: "Tackling, Heading, Anticipation",
    color: "from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/30",
  },
  {
    role: "Full-Back (RB/LB)",
    category: "Defense",
    number: 2,
    duty: "Wing channel defense, wide overlaps, recovery sprints, cross delivery.",
    keyTrait: "Stamina, Pace, Crossing",
    color: "from-sky-500/20 to-sky-600/5 text-sky-400 border-sky-500/30",
  },
  {
    role: "Defensive Midfielder (CDM)",
    category: "Midfield",
    number: 6,
    duty: "Shielding back four, intercepting passing lanes, breaking counterattacks, anchor passing.",
    keyTrait: "Interceptions, Positioning, Vision",
    color: "from-emerald-500/20 to-emerald-600/5 text-emerald-400 border-emerald-500/30",
  },
  {
    role: "Central Midfielder (CM)",
    category: "Midfield",
    number: 8,
    duty: "Box-to-box engine, tempo control, link defense to attack, third-man running.",
    keyTrait: "Pass Accuracy, Work Rate, Pressing",
    color: "from-teal-500/20 to-teal-600/5 text-teal-400 border-teal-500/30",
  },
  {
    role: "Attacking Midfielder (CAM)",
    category: "Midfield",
    number: 10,
    duty: "Half-space occupation, through-balls behind backline, combination play, goal threat.",
    keyTrait: "Creativity, Ball Control, Finishing",
    color: "from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/30",
  },
  {
    role: "Winger (RW/LW)",
    category: "Attack",
    number: 7,
    duty: "1v1 isolation dribbling, cut-backs, diagonal runs behind full-backs, pressing traps.",
    keyTrait: "Acceleration, Dribbling, Agility",
    color: "from-rose-500/20 to-rose-600/5 text-rose-400 border-rose-500/30",
  },
  {
    role: "Center-Forward (ST)",
    category: "Attack",
    number: 9,
    duty: "Channel runs, hold-up link play, penalty box anticipation, clinical finishing.",
    keyTrait: "Finishing, First Touch, Composure",
    color: "from-orange-500/20 to-orange-600/5 text-orange-400 border-orange-500/30",
  },
];

// Official Football Rules Library
const RULES_DATA = [
  {
    law: "Law 11",
    title: "The Offside Rule",
    summary: "A player is penalized if nearer to the opponents' goal line than both the ball and the second-last opponent when the ball is played to them.",
    keyPoints: ["Not an offense to be in offside position", "Assessed at moment ball is touched", "Cannot be offside from throw-in, corner, or goal kick"],
    icon: Flame,
    color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
  {
    law: "Law 12",
    title: "Fouls & Misconduct",
    summary: "Direct free kicks awarded for careless, reckless, or excessive force tackles. Yellow card for cautionable offenses, Red card for sending-off.",
    keyPoints: ["DOGSO (Denying Obvious Goal Scoring Opportunity)", "Tactical fouls stopping promising attack", "Violent conduct and serious foul play"],
    icon: Shield,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    law: "Law 14",
    title: "The Penalty Kick",
    summary: "Awarded when a direct free kick offense is committed by a player inside their own penalty area. Kicked from 11m (12 yards) with GK on line.",
    keyPoints: ["Goalkeeper must have one foot on/above line", "Encroachment results in retake", "Feinting at end of run-up not permitted"],
    icon: Target,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    law: "Law 17",
    title: "The Corner Kick",
    summary: "Awarded when the whole ball passes over the goal line having last touched an opponent, and a goal is not scored.",
    keyPoints: ["Ball placed in corner arc", "Opponents must be 9.15m (10 yds) away", "Goal can be scored directly from corner"],
    icon: RotateCcw,
    color: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
];

// Technique Categories
const TECHNIQUE_CATEGORIES = [
  { code: "A", name: "Ball Control", count: 8, icon: "⚽", desc: "First touch, cushioning aerial passes, directional turns" },
  { code: "B", name: "Passing", count: 10, icon: "↗️", desc: "Short ground passes, driven through-balls, lofted diagonals, crosses" },
  { code: "C", name: "Dribbling", count: 12, icon: "⚡", desc: "Step-overs, body feints, scissors, tight space manipulation" },
  { code: "D", name: "Shooting", count: 10, icon: "🎯", desc: "Instep drive, finesse curler, half-volley, chip shot" },
  { code: "E", name: "Defending", count: 10, icon: "🛡️", desc: "Block tackling, jockeying, sliding challenge, interception angle" },
  { code: "F", name: "Heading", count: 6, icon: "👤", desc: "Attacking diving header, defensive clearance, flick-ons" },
  { code: "G", name: "Goalkeeping", count: 10, icon: "🧤", desc: "Diving saves, 1v1 smothering, tipping over bar, distribution" },
  { code: "H", name: "Set Pieces", count: 8, icon: "✨", desc: "Curling free kick, knuckleball strike, penalty spot conversion" },
];

export default function Dashboard() {
  const user = useTactixStore((s) => s.user);
  const activeFormationType = useTactixStore((s) => s.activeFormationType);
  const tacticalMode = useTactixStore((s) => s.tacticalMode);
  const scenarios = useTactixStore((s) => s.scenarios);
  const activeScenarioId = useTactixStore((s) => s.activeScenarioId);
  const simulationResult = useTactixStore((s) => s.simulationResult);
  const runSimulation = useTactixStore((s) => s.runSimulation);
  const simulationLoading = useTactixStore((s) => s.simulationLoading);

  const [activeTab, setActiveTab] = useState("all");
  const [selectedRole, setSelectedRole] = useState(PLAYER_ROLES[3]); // Default CDM
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    analyticsApi
      .getRadar()
      .then((res) => setAnalyticsData(res))
      .catch(() => {});
  }, []);

  const radarData = analyticsData?.radar_data || [
    { metric: "Spatial Control", teamA: 78, teamB: 64 },
    { metric: "Passing Accuracy", teamA: 84, teamB: 72 },
    { metric: "Press Resistance", teamA: 76, teamB: 68 },
    { metric: "Defensive Solidity", teamA: 82, teamB: 60 },
    { metric: "Attacking Width", teamA: 88, teamB: 70 },
    { metric: "Transition Speed", teamA: 79, teamB: 74 },
  ];

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 overflow-y-auto">
      {/* Top Hero Banner — Sports Tech Aesthetic */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/30 px-4 sm:px-6 py-6 sm:py-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-widest uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                TACTIX Platform Core
              </span>
              <span className="text-xs text-slate-400 font-mono">V1.0 · Milestone 01</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
              Football Tactical Intelligence & 3D Simulation
            </h1>
            <p className="text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Master football positions, rules, individual mechanics, and autonomous match strategies with real-time 3D tactical environments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/simulator"
              className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition cursor-pointer"
            >
              <Box className="w-4 h-4" />
              Launch 3D Simulator
            </Link>
            <Link
              to="/techniques"
              className="px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs border border-slate-700 flex items-center gap-2 transition"
            >
              <Compass className="w-4 h-4 text-emerald-400" />
              Explore 74 Techniques
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        {/* =========================================================================
            SECTION 1: KEY PERFORMANCE & LEARNING PROGRESS METRICS
            ========================================================================= */}
        <section>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <MetricBadge
              label="Curriculum Progress"
              value="68%"
              change="+12% this week"
              trend="up"
              icon={<BookOpen className="w-5 h-5" />}
            />
            <MetricBadge
              label="Tactical IQ Rating"
              value="84.2"
              change="Tier: Tactical Analyst"
              trend="up"
              icon={<Award className="w-5 h-5" />}
            />
            <MetricBadge
              label="Techniques Mastered"
              value="34 / 74"
              change="8 Categories Active"
              trend="neutral"
              icon={<Compass className="w-5 h-5" />}
            />
            <MetricBadge
              label="Simulations Executed"
              value="152"
              change="94.2% AI Accuracy"
              trend="up"
              icon={<Activity className="w-5 h-5" />}
            />
          </div>
        </section>

        {/* =========================================================================
            SECTION 2: 3D SIMULATION LAUNCHPAD (Dedicated 3D Simulation Route Preview)
            ========================================================================= */}
        <section>
          <SectionHeader
            title="3D Match Simulation Engine"
            subtitle="Standard 105m × 68m pitch with real-time player positioning, spatial lanes, and next-move predictions"
            badge="Rapier 3D Enabled"
            badgeColor="emerald"
            action={
              <Link
                to="/simulator"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
              >
                Open Fullscreen Simulator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: 2D Tactical Pitch Radar */}
            <div className="lg:col-span-2 rounded-xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active Tactical Preset: {activeFormationType} ({tacticalMode.toUpperCase()})
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Click "Run Engine" to calculate pass lanes, cover shadows, and spatial pressing cones.
                  </p>
                </div>
                <button
                  onClick={() => runSimulation(true)}
                  disabled={simulationLoading}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {simulationLoading ? "Computing..." : "Run Engine"}
                </button>
              </div>

              {/* Pitch Preview Canvas */}
              <div className="relative rounded-lg bg-[#041021] border border-cyan-500/30 p-3 overflow-hidden">
                <svg viewBox="0 0 105 68" className="w-full h-56 rounded bg-[#030b18]">
                  {/* Pitch boundary */}
                  <rect x="0.5" y="0.5" width="104" height="67" fill="none" stroke="#22d3ee" strokeOpacity="0.4" strokeWidth="0.6" />
                  <line x1="52.5" y1="0.5" x2="52.5" y2="67.5" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="0.5" />
                  <circle cx="52.5" cy="34" r="9.15" fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="0.5" />
                  <rect x="0.5" y="13.84" width="16.5" height="40.32" fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="0.5" />
                  <rect x="88" y="13.84" width="16.5" height="40.32" fill="none" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="0.5" />

                  {/* Sample Home Team Positions */}
                  {[
                    [5.5, 34, "1"],
                    [24, 56, "2"],
                    [21, 42.5, "4"],
                    [21, 25.5, "5"],
                    [24, 12, "3"],
                    [38, 34, "6"],
                    [46.5, 47, "8"],
                    [46.5, 21, "10"],
                    [67, 56, "7"],
                    [72, 34, "9"],
                    [67, 12, "11"],
                  ].map(([x, z, num], idx) => (
                    <g key={`h-${idx}`}>
                      <circle cx={x} cy={z} r="2.8" fill="#10b981" fillOpacity="0.85" stroke="#ffffff" strokeWidth="0.6" />
                      <text x={x} y={z + 1} textAnchor="middle" fill="#020617" fontSize="2.4" fontWeight="bold">
                        {num}
                      </text>
                    </g>
                  ))}

                  {/* Sample Away Team Positions */}
                  {[
                    [99.5, 34, "1"],
                    [81, 12, "2"],
                    [84, 25.5, "4"],
                    [84, 42.5, "5"],
                    [81, 56, "3"],
                    [67, 34, "6"],
                    [58.5, 21, "8"],
                    [58.5, 47, "10"],
                    [38, 12, "7"],
                    [33, 34, "9"],
                    [38, 56, "11"],
                  ].map(([x, z, num], idx) => (
                    <g key={`a-${idx}`}>
                      <circle cx={x} cy={z} r="2.8" fill="#ef4444" fillOpacity="0.85" stroke="#ffffff" strokeWidth="0.6" />
                      <text x={x} y={z + 1} textAnchor="middle" fill="#020617" fontSize="2.4" fontWeight="bold">
                        {num}
                      </text>
                    </g>
                  ))}

                  {/* Passing Vector Arrow */}
                  <line x1="38" y1="34" x2="67" y2="56" stroke="#22d3ee" strokeWidth="1.2" strokeDasharray="2,2" />
                  <circle cx="48" cy="40" r="1.4" fill="#fbbf24" />
                </svg>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Home (11)</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Away (11)</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Match Ball</span>
                </div>
                <span className="font-mono text-cyan-400">Standard 105m × 68m</span>
              </div>
            </div>

            {/* Right: Simulation Controls & Scenarios */}
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-white mb-2">Simulation Scenarios</h3>
                <p className="text-xs text-slate-400 mb-3">Select a tactical match situation to simulate:</p>
                <div className="space-y-2">
                  {(scenarios || []).slice(0, 3).map((sc) => (
                    <div
                      key={sc.id}
                      className={`p-3 rounded-lg border text-xs cursor-pointer transition ${
                        activeScenarioId === sc.id
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                          : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between">
                        <span>{sc.title}</span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                          {sc.difficulty}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 line-clamp-1">{sc.description || sc.category}</div>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                to="/simulator"
                className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition"
              >
                <span>Enter 3D Pitch Environment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 3: FOOTBALL LEARNING & CURRICULUM OVERVIEW
            ========================================================================= */}
        <section>
          <SectionHeader
            title="Football Learning Curriculum"
            subtitle="Master modern football theory, positional play principles, and tactical decision-making"
            badge="Interactive Syllabus"
            badgeColor="sky"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <TacticalCard glow>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Positional Responsibilities</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Learn spatial awareness, cover shadows, half-space occupation, and transition duties for all 11 player roles.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-emerald-400 font-semibold">
                <span>8 Position Modules</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </TacticalCard>

            <TacticalCard glow>
              <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-3">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Rules & Regulations (IFAB)</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Interactive breakdowns of the Offside Rule (Law 11), fouls and cards (Law 12), and penalty regulations (Law 14).
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-sky-400 font-semibold">
                <span>17 Laws of the Game</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </TacticalCard>

            <TacticalCard glow>
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Formations & Strategy</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Deconstruct 4-3-3, 4-2-3-1, 3-5-2, and 5-3-2 shapes. Analyze why specific tactical combinations exploit space.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-purple-400 font-semibold">
                <span>6 Pro Formations</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </TacticalCard>
          </div>
        </section>

        {/* =========================================================================
            SECTION 4: PLAYER ROLES EXPLORER (Interactive Positions)
            ========================================================================= */}
        <section>
          <SectionHeader
            title="Player Roles & Responsibilities"
            subtitle="Click a position to inspect its core tactical functions, key physical traits, and pitch heat-zone"
            badge="8 Pro Roles"
            badgeColor="amber"
          />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Position Picker List */}
            <div className="lg:col-span-1 space-y-1.5">
              {PLAYER_ROLES.map((r) => (
                <button
                  key={r.role}
                  onClick={() => setSelectedRole(r)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                    selectedRole.role === r.role
                      ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-md shadow-emerald-950/20"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-mono flex items-center justify-center text-slate-300">
                      {r.number}
                    </span>
                    <span>{r.role}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 ${selectedRole.role === r.role ? "text-emerald-400" : "text-slate-600"}`} />
                </button>
              ))}
            </div>

            {/* Position Detail Showcase Card */}
            <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-extrabold text-xl">
                      #{selectedRole.number}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{selectedRole.role}</h3>
                      <span className="text-xs text-slate-400 font-medium">{selectedRole.category} Department</span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-emerald-400 border border-slate-700">
                    Active Standard Role
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Tactical Responsibilities</h4>
                    <p className="text-sm text-slate-200 leading-relaxed">{selectedRole.duty}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Performance Attributes</h4>
                    <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs font-medium text-emerald-300">
                      {selectedRole.keyTrait}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">Positioning verified by TACTIX Curriculum Dataset</span>
                <Link
                  to="/simulator"
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition"
                >
                  Observe in 3D Simulation <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 5: FOOTBALL RULES & REGULATIONS LIBRARY
            ========================================================================= */}
        <section>
          <SectionHeader
            title="Football Rules & Laws of the Game"
            subtitle="Understand official IFAB regulations and their tactical consequences on match play"
            badge="IFAB Compliant"
            badgeColor="indigo"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {RULES_DATA.map((rule) => {
              const Icon = rule.icon;
              return (
                <div key={rule.law} className="rounded-xl bg-slate-900/80 border border-slate-800/80 p-4 flex flex-col justify-between hover:border-slate-700 transition">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono font-bold text-slate-400">{rule.law}</span>
                      <div className={`p-1.5 rounded-lg border ${rule.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1.5">{rule.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed mb-3">{rule.summary}</p>
                    <ul className="space-y-1">
                      {rule.keyPoints.map((kp, idx) => (
                        <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================================
            SECTION 6: 74-TECHNIQUE EXPLORER SHOWCASE
            ========================================================================= */}
        <section>
          <SectionHeader
            title="Football Technique Explorer"
            subtitle="74 individual skills across 8 core categories with biomechanical breakdown"
            badge="74 Techniques"
            badgeColor="emerald"
            action={
              <Link
                to="/techniques"
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition"
              >
                View Full Library <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {TECHNIQUE_CATEGORIES.map((cat) => (
              <Link
                key={cat.code}
                to={`/techniques?cat=${cat.code}`}
                className="rounded-xl bg-slate-900/80 border border-slate-800/80 p-3.5 text-center hover:border-emerald-500/40 hover:bg-slate-900 transition flex flex-col items-center justify-between group cursor-pointer"
              >
                <div className="text-2xl mb-1 group-hover:scale-110 transition">{cat.icon}</div>
                <div>
                  <div className="text-xs font-bold text-white tracking-tight">{cat.name}</div>
                  <div className="text-[10px] text-emerald-400 font-semibold mt-0.5">{cat.count} Skills</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* =========================================================================
            SECTION 7: TACTICAL ANALYSIS & SPATIAL RADAR
            ========================================================================= */}
        <section>
          <SectionHeader
            title="Tactical Analytics & Team Performance"
            subtitle="Multi-dimensional spatial evaluation of team shape, pressing efficacy, and compactness"
            badge="Live Analysis"
            badgeColor="sky"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Tactical Radar Chart */}
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 lg:col-span-1">
              <h3 className="text-sm font-bold text-white mb-1">Spatial Control Radar</h3>
              <p className="text-xs text-slate-400 mb-3">Comparing Home shape vs Away benchmark</p>
              <div className="w-full h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#334155" />
                    <PolarAngleAxis dataKey="metric" stroke="#94a3b8" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                    <PolarRadiusAxis stroke="#334155" />
                    <Radar name="Home Team" dataKey="teamA" stroke="#10b981" fill="#10b981" fillOpacity={0.4} />
                    <Radar name="Away Team" dataKey="teamB" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.25} />
                    <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#334155", fontSize: 11 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tactical Health Breakdown Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">Pressing Compactness</span>
                  <span className="text-xs font-bold text-emerald-400">92 / 100</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: "92%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Vertical separation between backline and midfield maintained under 18 meters during defensive transition.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">Half-Space Occupation</span>
                  <span className="text-xs font-bold text-emerald-400">86 / 100</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: "86%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Left and right interior channels occupied by #8 and #10 to generate third-man penetration triangles.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">Cover Shadow Efficiency</span>
                  <span className="text-xs font-bold text-amber-400">74 / 100</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full" style={{ width: "74%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Opposition holding pivot screened on 74% of build-up passes from center-backs.
                </p>
              </div>

              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-400">Transition Recovery Speed</span>
                  <span className="text-xs font-bold text-emerald-400">88 / 100</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: "88%" }} />
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Average rest-defense shape re-established within 3.4 seconds of ball turnover.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            SECTION 8: LEARNING PROGRESS & MASTERY
            ========================================================================= */}
        <section className="rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-950/40 border border-slate-800 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Active Student Profile: {user?.name || "Demo Analyst"}</span>
            </div>
            <h3 className="text-xl font-bold text-white">Continue Your Football Education</h3>
            <p className="text-xs text-slate-300 max-w-xl">
              Next recommended session: <strong>Counter-Attack Defense & Compact Low Block Execution</strong> on the 3D pitch.
            </p>
          </div>

          <Link
            to="/simulator"
            className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition cursor-pointer shrink-0"
          >
            <span>Resume Simulation Session</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}
