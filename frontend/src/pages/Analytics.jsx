import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity } from "lucide-react";
import Sidebar from "../components/Sidebar";
import { analyticsApi } from "../services/api";

export default function Analytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    analyticsApi
      .dashboard()
      .then((res) => setData(res.analytics))
      .catch(() => {});
  }, []);

  const metricBars = data?.average_metrics
    ? [
        { name: "Attacking", value: data.average_metrics.attacking_structure },
        { name: "Defensive", value: data.average_metrics.defensive_coverage },
        { name: "Passing", value: data.average_metrics.passing_options },
        { name: "Transition", value: data.average_metrics.transition_readiness },
        { name: "Compactness", value: data.average_metrics.team_compactness },
        { name: "Pressing", value: data.average_metrics.pressing_effectiveness },
      ]
    : [];

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] bg-slate-950">
      <Sidebar />
      <main className="flex-1 p-6 lg:p-8 space-y-6 max-w-6xl">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-emerald-400" />
            Performance Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review tactical indicator scores, category averages, and scenario progression.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-slate-200">Tactical Score Trend</h2>
            <div className="h-64">
              {data?.score_trend?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.score_trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  Run simulations in the 3D Simulator to populate score progression.
                </div>
              )}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h2 className="text-sm font-bold text-slate-200">Average Tactical Dimensions</h2>
            <div className="h-64">
              {metricBars.some((m) => m.value > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metricBars}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", fontSize: 12 }}
                    />
                    <Bar dataKey="value" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No tactical dimensions recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Scenario Mastery */}
        <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h2 className="text-sm font-bold text-slate-200">Scenario Mastery</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(data?.scenario_mastery || []).map((sc) => (
              <div key={sc.scenario_id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">{sc.difficulty}</div>
                <div className="text-xs font-bold text-slate-100">{sc.title}</div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">Best: {sc.best_score}</span>
                  <span className={sc.completed ? "text-emerald-400 font-semibold" : "text-amber-400"}>
                    {sc.completed ? "Mastered" : "In Progress"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
