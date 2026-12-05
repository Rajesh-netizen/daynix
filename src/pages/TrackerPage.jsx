
import { useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { useTrackers } from "../hooks/useTrackers";
import { useCompletions } from "../hooks/useCompletions";

import { Calendar } from "../components/calendar/Calendar";
import { TrackerWorkspace } from "../components/calendar/TrackerWorkspace";
import { Skeleton } from "../components/ui/Skeleton";

import { computeTrackerStats } from "../lib/streaks";
import { today } from "../lib/dateUtils";

function toLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function TrackerPage() {
  const { id } = useParams();

  const {
    trackers,
    loading: trackersLoading
  } = useTrackers();

  const {
    completedDates,
    loading: completionsLoading,
    toggleDate,
    completeDate
  } = useCompletions(id);

  const tracker = trackers.find((item) => item.id === id);

  const pendingAutoCompletionDateRef = useRef(null);
  const lastAutoCompletedDateRef = useRef(null);

  useEffect(() => {
    const markDateComplete = async (dateKey) => {
      if (!dateKey) return;

      if (completionsLoading) {
        pendingAutoCompletionDateRef.current = dateKey;
        return;
      }

      if (completedDates.includes(dateKey)) {
        pendingAutoCompletionDateRef.current = null;
        lastAutoCompletedDateRef.current = dateKey;
        return;
      }

      if (lastAutoCompletedDateRef.current === dateKey) {
        return;
      }

      lastAutoCompletedDateRef.current = dateKey;
      pendingAutoCompletionDateRef.current = null;

      const success = await completeDate(dateKey);

      if (!success) {
        if (lastAutoCompletedDateRef.current === dateKey) {
          lastAutoCompletedDateRef.current = null;
        }
      }
    };

    const handleTimerCompleted = (event) => {
      const completedAt =
        event?.detail?.completedAt || Date.now();

      const completedDate = new Date(completedAt);
      const dateKey = toLocalDateKey(completedDate);

      markDateComplete(dateKey);
    };

    window.addEventListener(
      "daynix-timer-completed",
      handleTimerCompleted
    );

    if (
      !completionsLoading &&
      pendingAutoCompletionDateRef.current
    ) {
      markDateComplete(
        pendingAutoCompletionDateRef.current
      );
    }

    return () => {
      window.removeEventListener(
        "daynix-timer-completed",
        handleTimerCompleted
      );
    };
  }, [
    completedDates,
    completionsLoading,
    completeDate
  ]);

  if (trackersLoading) {
    return (
      <div className="p-6">
        <Skeleton />
      </div>
    );
  }

  if (!tracker) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="text-xl font-semibold text-white">
          Tracker not found
        </h2>

        <p className="mt-2 text-sm text-white/60">
          This tracker may have been deleted or is unavailable.
        </p>

        <Link
          to="/tracks"
          className="mt-5 inline-flex rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white transition hover:bg-white/10"
        >
          Back to tracks
        </Link>
      </div>
    );
  }

  const now = today();

  const stats = computeTrackerStats(
    completedDates,
    now
  );

  return (
    <div className="space-y-6">
      {/* Back to Trackers */}
      <div>
        <Link
          to="/tracks"
          aria-label="Back to Trackers"
          title="Back to Trackers"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </Link>
      </div>

      <TrackerWorkspace
        tracker={tracker}
        stats={stats}
      />

      <Calendar
        completedDates={completedDates}
        onToggleDate={toggleDate}
        tracker={tracker}
      />
    </div>
  );
}
