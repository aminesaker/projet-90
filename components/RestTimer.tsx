"use client";

import { useEffect, useRef, useState } from "react";

export default function RestTimer({
  seconds,
  label,
  onClose,
}: {
  seconds: number;
  label: string;
  onClose: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);
  const [total, setTotal] = useState(seconds);
  const doneRef = useRef(false);

  useEffect(() => {
    setRemaining(seconds);
    setTotal(seconds);
    doneRef.current = false;
  }, [seconds]);

  useEffect(() => {
    const id = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          if (!doneRef.current) {
            doneRef.current = true;
            beep();
            if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate([200, 100, 200]);
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const mm = String(Math.floor(remaining / 60)).padStart(1, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const pct = total > 0 ? (remaining / total) * 100 : 0;
  const finished = remaining === 0;

  return (
    <div className="fixed bottom-20 inset-x-0 z-40 px-4 max-w-md mx-auto">
      <div
        className={`rounded-2xl border p-4 shadow-lg ${
          finished ? "bg-brand text-ink border-brand" : "bg-panel2 border-line"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs opacity-70">Repos · {label}</div>
            <div className="text-3xl font-extrabold tabular-nums">
              {finished ? "C'est reparti !" : `${mm}:${ss}`}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRemaining((r) => r + 15)}
              className={`rounded-lg px-3 py-2 text-sm ${finished ? "bg-ink/10" : "bg-panel border border-line"}`}
            >
              +15s
            </button>
            <button
              onClick={onClose}
              className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                finished ? "bg-ink text-brand" : "bg-brand text-ink"
              }`}
            >
              OK
            </button>
          </div>
        </div>
        {!finished && (
          <div className="bar mt-3 bg-ink/40">
            <span style={{ width: `${pct}%`, background: "#22d3a6" }} />
          </div>
        )}
      </div>
    </div>
  );
}

function beep() {
  try {
    const Ctx = (window.AudioContext || (window as any).webkitAudioContext);
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    o.stop(ctx.currentTime + 0.55);
  } catch {
    /* silence si non supporté */
  }
}
