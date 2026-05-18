"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { fetchCountries, fetchSimulation, Country, SimulationResult } from "@/lib/api";
import CorridorSelector from "@/components/CorridorSelector";
import IntelligenceSidebar from "@/components/IntelligenceSidebar";

const PaymentFlowStage = dynamic(() => import("@/components/PaymentFlowStage"), { ssr: false });

export default function Home() {
  const [countries, setCountries] = useState<Country[]>([]);
  const [from, setFrom] = useState("USA");
  const [to, setTo] = useState("IND");
  const [amount, setAmount] = useState(10000);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeHop, setActiveHop] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    fetchCountries()
      .then(setCountries)
      .catch(() => setError("Cannot connect to backend. Is FastAPI running on port 8000?"));
  }, []);

  const simulate = useCallback(async () => {
    if (from === to) return;
    setLoading(true);
    setError(null);
    setActiveHop(null);
    try {
      const data = await fetchSimulation(from, to, amount);
      setResult(data);
      setSidebarOpen(true);
    } catch {
      setError("Simulation failed — check backend connection.");
    } finally {
      setLoading(false);
    }
  }, [from, to, amount]);

  const handleHopClick = useCallback((idx: number) => {
    setActiveHop(activeHop === idx ? null : idx);
    setSidebarOpen(true);
  }, [activeHop]);

  const handleDownload = useCallback(() => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `poc04_${from}_to_${to}_${amount}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result, from, to, amount]);

  return (
    <div style={{ height: "100vh", background: "#07050F", overflow: "hidden", position: "relative" }}>

      {/* ── Top Header Bar ── */}
      <header
        className="flex items-center justify-between px-5 py-2 border-b"
        style={{ background: "#220D4A", borderColor: "#2D1F5E", minHeight: 40, position: "relative", zIndex: 50 }}
      >
        <div className="flex items-center gap-3">
          <span className="text-[10px] tracking-widest font-semibold uppercase" style={{ color: "#A78BFA" }}>
            ● INFOCREON
          </span>
          <span style={{ color: "#2D1F5E" }}>/</span>
          <span className="text-[10px] tracking-widest text-slate-400 uppercase">Payments Rail — Cross-Border Path Simulator</span>
        </div>
        <div className="flex items-center gap-2">
          {result && (
            <>
              <span className="text-[10px] text-slate-500 border rounded px-2 py-0.5" style={{ borderColor: "#2D1F5E" }}>
                {result.hops.length} Hops
              </span>
              <span className="text-[10px] border rounded px-2 py-0.5" style={{ color: "#A78BFA", borderColor: "#A78BFA40" }}>
                {result.from_name} → {result.to_name}
              </span>
            </>
          )}
          <span className="text-[10px] text-amber-400 border border-amber-900/50 rounded px-2 py-0.5">
            UTIL: SYNTHETIC
          </span>

          {/* (i) Info Icon */}
          <button
            onClick={() => setShowInfo(!showInfo)}
            className="w-6 h-6 rounded-full border flex items-center justify-center text-[11px] font-bold transition-all"
            style={{
              borderColor: showInfo ? "#A78BFA" : "#2D1F5E",
              color: showInfo ? "#A78BFA" : "#64748B",
              background: showInfo ? "#A78BFA15" : "transparent",
            }}
          >
            i
          </button>

          {/* Metadata Modal */}
          {showInfo && (
            <div
              className="absolute top-10 right-4 rounded-lg p-4 fade-in"
              style={{ background: "#0D0A1A", border: "1px solid #2D1F5E", minWidth: 260, zIndex: 100 }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] tracking-widest uppercase" style={{ color: "#A78BFA" }}>Developer Signature</span>
                <button onClick={() => setShowInfo(false)} className="text-slate-600 hover:text-slate-400 text-xs">✕</button>
              </div>
              <div className="space-y-2">
                {[
                  ["Architect", "Elna David"],
                  ["Batch", "Batch 2 Interns"],
                  ["PoC", "#04 — Cross-Border Payment Path Simulator"],
                  ["Stack", "Next.js · FastAPI · Tailwind CSS · React Flow"],
                  ["Rail", "Payments Rail"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4">
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider flex-shrink-0">{label}</span>
                    <span className="text-[11px] text-slate-300 text-right">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-950 border-b border-red-900 px-5 py-2" style={{ position: "relative", zIndex: 40 }}>
          <p className="text-red-400 text-xs">⚠ {error}</p>
        </div>
      )}

      {/* ── Main: 100% Full Screen Stage ── */}
      <div style={{ height: "calc(100vh - 40px)", position: "relative" }}>

        {/* Corridor Selector — floating overlay */}
        <div
          className="absolute top-4 left-4 z-30"
          style={{ width: 420 }}
        >
          <CorridorSelector
            countries={countries}
            from={from}
            to={to}
            amount={amount}
            loading={loading}
            onFrom={setFrom}
            onTo={setTo}
            onAmount={setAmount}
            onSimulate={simulate}
          />

          {result && (
            <div className="flex gap-2 overflow-x-auto pb-1 mt-2">
              {result.hops.map((hop, i) => (
                <button
                  key={i}
                  onClick={() => handleHopClick(i)}
                  className="flex-shrink-0 px-3 py-1.5 rounded text-[10px] border transition-all"
                  style={{
                    borderColor: activeHop === i ? "#A78BFA" : "#2D1F5E",
                    color: activeHop === i ? "#A78BFA" : "#64748B",
                    background: activeHop === i ? "#A78BFA15" : "#07050F",
                  }}
                >
                  <span className="font-semibold">{hop.role.split(" ")[0]}</span>{" "}
                  <span className="opacity-60">{hop.country}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Full Screen Flow Stage */}
        <PaymentFlowStage
          hops={result?.hops ?? []}
          activeHop={activeHop}
          onHopClick={handleHopClick}
        />

        {/* Empty state */}
        {!result && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" style={{ zIndex: 5 }}>
            <div className="text-8xl opacity-10" style={{ color: "#A78BFA" }}>↗</div>
            <p className="text-slate-600 text-sm tracking-wider mt-4">Select a corridor and simulate to see the payment path</p>
          </div>
        )}

        {/* ── Slide-over Intelligence Panel ── */}
        {sidebarOpen && result && (
          <div
            className="absolute top-0 right-0 h-full slide-in"
            style={{ width: 360, zIndex: 40, background: "#0D0A1A", borderLeft: "1px solid #2D1F5E" }}
          >
            {/* Close button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-3 right-3 w-6 h-6 rounded flex items-center justify-center text-xs transition-all"
              style={{ color: "#64748B", background: "#07050F", border: "1px solid #2D1F5E" }}
            >
              ✕
            </button>
            <IntelligenceSidebar
              result={result}
              loading={loading}
              onDownload={handleDownload}
            />
          </div>
        )}

        {/* Toggle sidebar button when result exists but panel is closed */}
        {result && !sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute top-4 right-4 z-30 px-3 py-2 rounded text-[11px] font-semibold tracking-wider uppercase transition-all"
            style={{
              background: "#A78BFA",
              color: "#07050F",
              border: "none",
            }}
          >
            ▶ Intelligence
          </button>
        )}
      </div>
    </div>
  );
}