
import React from "react";

import StudyEnvironment from "../StudyEnvironment";
import HealthEnvironment from "../HealthEnvironment";
import TrackTimer from "../TrackTimer";

// ---------------------------------------------
// KEYWORD DETECTION
// ---------------------------------------------

const STUDY_KEYWORDS = [
  "study",
  "studying",
  "learning",
  "learn",
  "reading",
  "book",
  "books",
  "coding",
  "programming",
  "exam",
  "revision",
  "education",
  "homework",
  "assignment",
  "practice",
  "course",
  "class",
  "lecture",
  "school",
  "college",
];

const HEALTH_KEYWORDS = [
  "health",
  "fitness",
  "workout",
  "exercise",
  "gym",
  "running",
  "walking",
  "yoga",
  "meditation",
  "sleep",
  "water",
  "hydration",
  "diet",
  "nutrition",
  "wellness",
  "stretching",
  "muscle",
  "steps",
];


// ---------------------------------------------
// DETECTION FUNCTIONS
// ---------------------------------------------

function isStudyRelated(text) {
  return STUDY_KEYWORDS.some((word) =>
    text.includes(word)
  );
}

function isHealthRelated(text) {
  return HEALTH_KEYWORDS.some((word) =>
    text.includes(word)
  );
}


// ---------------------------------------------
// STUDY VARIANT
// ---------------------------------------------

function getStudyVariant(text) {
  if (
    text.includes("coding") ||
    text.includes("programming")
  ) {
    return "coding";
  }

  if (
    text.includes("reading") ||
    text.includes("book")
  ) {
    return "reading";
  }

  if (
    text.includes("exam") ||
    text.includes("revision")
  ) {
    return "exam";
  }

  return "general";
}


// ---------------------------------------------
// HEALTH VARIANT
// ---------------------------------------------

function getHealthVariant(text) {
  if (
    text.includes("workout") ||
    text.includes("gym") ||
    text.includes("fitness") ||
    text.includes("muscle")
  ) {
    return "workout";
  }

  if (
    text.includes("yoga") ||
    text.includes("meditation")
  ) {
    return "wellness";
  }

  if (
    text.includes("sleep")
  ) {
    return "sleep";
  }

  if (
    text.includes("water") ||
    text.includes("hydration")
  ) {
    return "hydration";
  }

  return "wellness";
}


// ---------------------------------------------
// MAIN TRACKER WORKSPACE
// ---------------------------------------------

export function TrackerWorkspace({ tracker, stats }) {
  // Prevent rendering without tracker data
  if (!tracker) return null;


  // Combine tracker information into one searchable string
  const trackerText = [
    tracker.title,
    tracker.name,
    tracker.description,
    tracker.category,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();


  // Detect tracker category
  const studyRelated = isStudyRelated(trackerText);
  const healthRelated = isHealthRelated(trackerText);


  // Determine animation variants
  const studyVariant = getStudyVariant(trackerText);
  const healthVariant = getHealthVariant(trackerText);


  // Debug information
  console.log("TRACKER TEXT:", trackerText);
  console.log("IS STUDY RELATED:", studyRelated);
  console.log("IS HEALTH RELATED:", healthRelated);
  console.log("STUDY VARIANT:", studyVariant);
  console.log("HEALTH VARIANT:", healthVariant);


  // Determine heading
  const trackerName =
    tracker.title ||
    tracker.name ||
    "My Tracker";


  return (
    <div className="w-full min-w-0 space-y-6">

      {/* ---------------------------------
          TRACKER HEADER
      --------------------------------- */}

      <div className="w-full min-w-0">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <div className="min-w-0">

            <h1 className="text-2xl sm:text-3xl font-bold text-white break-words">
              {trackerName}
            </h1>

            {tracker.description && (
              <p className="mt-2 text-sm text-white/50">
                {tracker.description}
              </p>
            )}

          </div>

          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
            {studyRelated
              ? "Study Tracker"
              : healthRelated
                ? "Health Tracker"
                : "Personal Tracker"}
          </span>

        </div>

      </div>


      {/* ---------------------------------
          TRACKER STATISTICS
      --------------------------------- */}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs text-white/50">
              Current streak
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.currentStreak ?? 0}
            </p>
          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs text-white/50">
              Best streak
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.bestStreak ?? 0}
            </p>
          </div>


          <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs text-white/50">
              Completion rate
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.completionRate ?? 0}%
            </p>
          </div>

        </div>
      )}


      {/* ---------------------------------
          STUDY ENVIRONMENT
      --------------------------------- */}

      {studyRelated && (
        <div className="w-full min-w-0 space-y-5">

          <StudyEnvironment
            variant={studyVariant}
          />

          <TrackTimer />

        </div>
      )}


      {/* ---------------------------------
          HEALTH ENVIRONMENT
      --------------------------------- */}

      {!studyRelated && healthRelated && (
        <div className="w-full min-w-0">

          <HealthEnvironment
            variant={healthVariant}
          />

        </div>
      )}


      {/* ---------------------------------
          GENERAL TRACKER ENVIRONMENT
      --------------------------------- */}

      {!studyRelated && !healthRelated && (
        <div className="w-full min-w-0 space-y-5">

          <StudyEnvironment
            variant="general"
          />

          <TrackTimer />

        </div>
      )}

    </div>
  );
}

export default TrackerWorkspace;
