import { useEffect, useRef, useState, useCallback } from "react";
import { useApp } from "../context/AppContext";
import { toast } from "react-toastify";

// Helper functions
const formatDuration = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const formatTime = (date, format) => {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: format === "12",
  }).format(date);
};

export default function TrackTimer({ timeLimitMs = 5 * 60 * 1000 }) {
  const { timeFormat, setTimeFormat } = useApp();
  const [mode, setMode] = useState("stopwatch");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [now, setNow] = useState(() => new Date());
  
  const notifiedRef = useRef(false);
  const startRef = useRef(0);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now() - elapsed;

    const tick = () => {
      const next = performance.now() - startRef.current;
      setElapsed(next);
      
      if (!notifiedRef.current && next >= timeLimitMs) {
        notifiedRef.current = true;
        // Fallback to toast
        toast.warn(`⏱ Time limit reached! You've been tracking for ${formatDuration(timeLimitMs)}.`);
        
        if (Notification.permission === "granted") {
          new Notification("Time limit reached!", { body: "Your track timer is up." });
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [running, timeLimitMs]);

  useEffect(() => {
    if (mode !== "clock") return;
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [mode]);

  const reset = useCallback(() => {
    setRunning(false);
    setElapsed(0);
    notifiedRef.current = false;
  }, []);

  return (
    <div className="bg-surface border border-border rounded-xl p-4 flex flex-col gap-4 max-w-sm shadow-sm text-text">
      <div className="flex gap-2 justify-between">
        <button
          onClick={() => setMode((m) => (m === "stopwatch" ? "clock" : "stopwatch"))}
          className="px-3 py-1 bg-background border border-border rounded text-sm font-medium hover:bg-opacity-80"
        >
          {mode === "stopwatch" ? "⏱ Switch to Clock" : "🕒 Switch to Stopwatch"}
        </button>
        <button
          onClick={() => setTimeFormat(timeFormat === "12" ? "24" : "12")}
          className="px-3 py-1 bg-background border border-border rounded text-sm font-medium hover:bg-opacity-80"
        >
          {timeFormat === "12" ? "12h" : "24h"}
        </button>
      </div>

      <div className="text-5xl font-mono text-center tracking-wider py-4" aria-live="polite">
        {mode === "stopwatch" ? formatDuration(elapsed) : formatTime(now, timeFormat)}
      </div>

      {mode === "stopwatch" && (
        <div className="flex gap-2">
          <button 
            onClick={() => setRunning((r) => !r)}
            className="flex-1 py-2 bg-primary text-primary-contrast rounded font-bold"
          >
            {running ? "⏸ Stop" : "▶ Start"}
          </button>
          <button 
            onClick={reset}
            className="flex-1 py-2 bg-background border border-border rounded font-bold"
          >
            ↺ Reset
          </button>
        </div>
      )}
    </div>
  );
}