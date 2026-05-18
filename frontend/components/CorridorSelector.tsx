"use client";

import { Country } from "@/lib/api";

interface Props {
  countries: Country[];
  from: string;
  to: string;
  amount: number;
  loading: boolean;
  onFrom: (v: string) => void;
  onTo: (v: string) => void;
  onAmount: (v: number) => void;
  onSimulate: () => void;
}

const selectClass =
  "w-full border text-slate-200 text-sm rounded px-3 py-2 " +
  "focus:outline-none transition-all";

export default function CorridorSelector({
  countries, from, to, amount, loading,
  onFrom, onTo, onAmount, onSimulate,
}: Props) {
  return (
    <div
      className="p-4 rounded-lg"
      style={{ background: "rgba(13,10,26,0.92)", border: "1px solid #2D1F5E", backdropFilter: "blur(12px)" }}
    >
      <p className="text-[10px] tracking-widest uppercase mb-3" style={{ color: "#A78BFA" }}>
        Corridor Configuration
      </p>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">Origin</label>
          <select
            className={selectClass}
            style={{ background: "#07050F", borderColor: "#2D1F5E" }}
            value={from}
            onChange={e => onFrom(e.target.value)}
          >
            {countries.map(c => (
              <option key={c.code} value={c.code}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">Destination</label>
          <select
            className={selectClass}
            style={{ background: "#07050F", borderColor: "#2D1F5E" }}
            value={to}
            onChange={e => onTo(e.target.value)}
          >
            {countries.map(c => (
              <option key={c.code} value={c.code} disabled={c.code === from}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="mb-3">
        <label className="block text-[10px] text-slate-500 mb-1 uppercase tracking-wider">Send Amount (USD)</label>
        <input
          type="number"
          min={100}
          max={1000000}
          step={500}
          value={amount}
          onChange={e => onAmount(Number(e.target.value))}
          className={selectClass}
          style={{ background: "#07050F", borderColor: "#2D1F5E" }}
        />
      </div>
      <button
        onClick={onSimulate}
        disabled={loading || from === to}
        className="w-full py-2 rounded text-sm font-semibold tracking-wider uppercase transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ background: "#A78BFA", color: "#07050F" }}
      >
        {loading ? "Simulating…" : "▶ Simulate Payment Path"}
      </button>
    </div>
  );
}