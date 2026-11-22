import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useApp } from "../context/AppContext";

export default function TracksList({ tracks: initial }) {
  const [tracks, setTracks] = useState(initial);
  const [open, setOpen] = useState(false);
  const { timeFormat } = useApp();
  const autoTickTimer = useRef(null);
  const hasAutoTicked = useRef(false);

  const completeTrack = useCallback(async (id) => {
    // Optimistic UI update
    setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: true } : t)));
    
    try {
      // Using Supabase directly based on your folder structure
      const { error } = await supabase
        .from('tracks')
        .update({ completed: true })
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to complete track:", err);
      // Revert on failure
      setTracks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: false } : t)));
    }
  }, []);

  useEffect(() => {
    if (!open) {
      if (autoTickTimer.current) clearTimeout(autoTickTimer.current);
      return;
    }
    if (hasAutoTicked.current) return;

    const first = tracks[0];
    if (!first || first.completed) {
      hasAutoTicked.current = true;
      return;
    }

    autoTickTimer.current = setTimeout(() => {
      hasAutoTicked.current = true;
      completeTrack(first.id);
    }, 2000);

    return () => clearTimeout(autoTickTimer.current);
  }, [open, tracks, completeTrack]);

  return (
    <section id="tracks-section" className="text-text">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 font-semibold mb-4 bg-surface p-2 rounded border border-border w-full text-left"
      >
        {open ? "▼" : "▶"} Tracks
      </button>

      {open && (
        <ul className="space-y-2">
          {tracks.map((t, i) => (
            <li key={t.id} className="flex items-center gap-3 p-3 bg-surface rounded border border-border shadow-sm">
              <input
                id={`track-${t.id}`}
                type="checkbox"
                checked={t.completed}
                onChange={() => !t.completed && completeTrack(t.id)}
                className="w-5 h-5 accent-primary cursor-pointer"
              />
              <label htmlFor={`track-${t.id}`} className="flex-1 cursor-pointer">
                {t.title} {i === 0 && !t.completed && <em className="text-muted text-sm ml-2">(auto-completes in 2s…)</em>}
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}