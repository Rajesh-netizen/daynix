
import { useParams, Link } from "react-router-dom";
import { useTrackers } from "../hooks/useTrackers";
import { useCompletions } from "../hooks/useCompletions";
import { Calendar } from "../components/calendar/Calendar";
import { TrackerWorkspace } from "../components/calendar/TrackerWorkspace";
import { Skeleton } from "../components/ui/Skeleton";
import { computeTrackerStats } from "../lib/streaks";
import { today } from "../lib/dateUtils";

export default function TrackerPage() {
  const { id } = useParams();

  const { trackers, loading: trackersLoading } = useTrackers();

  const {
    completedDates,
    loading: completionsLoading,
    toggleDate,
  } = useCompletions(id);

  const tracker = trackers.find((t) => t.id === id);

  if (trackersLoading) {
    return (
      <div className="p-4 md:p-8 max-w-5xl mx-auto w-full min-w-0 space-y-6">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!tracker) {
    return (
      <div className="p-8 text-center text-white/50 mt-20">
        Tracker not found.{" "}
        <Link
          to="/dashboard"
          className="text-[#ff5c7c] hover:underline"
        >
          Go back to Dashboard
        </Link>
      </div>
    );
  }

  const now = today();

  const stats = computeTrackerStats(
    completedDates,
    now.getFullYear(),
    now.getMonth()
  );

  return (
    <div className="w-full min-w-0 max-w-5xl mx-auto px-3 sm:px-4 md:px-8 py-4 md:py-8 space-y-6 md:space-y-8 pb-32 overflow-x-hidden">

      <TrackerWorkspace
        tracker={tracker}
        stats={stats}
      />

      {/* Existing Calendar */}
      <div className="w-full min-w-0">
        {completionsLoading ? (
          <Skeleton className="h-[400px] w-full" />
        ) : (
          <Calendar
            completedDates={completedDates}
            onToggleDate={toggleDate}
          />
        )}
      </div>

    </div>
  );
}
