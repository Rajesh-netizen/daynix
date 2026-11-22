
import React, {
  Suspense,
  useEffect,
  useRef,
  Component,
} from "react";

import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Center,
  useGLTF,
  useAnimations,
} from "@react-three/drei";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import StudyEnvironment from "../StudyEnvironment";
import HealthEnvironment from "../HealthEnvironment";
import TrackTimer from "../TrackTimer";

// ==================================================
// 1. KEYWORD DETECTION
// ==================================================

const STUDY_KEYWORDS = [
  "study",
  "studying",
  "learning",
  "learn",
  "reading",
  "book",
  "books",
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

const SPORTS_KEYWORDS = [
  "sport",
  "sports",
  "olympic",
  "olympics",
  "cricket",
  "football",
  "soccer",
  "basketball",
  "tennis",
  "badminton",
  "volleyball",
  "swimming",
  "swim",
  "athletics",
  "cycling",
  "boxing",
  "weightlifting",
  "gymnastics",
  "hockey",
  "baseball",
  "table tennis",
  "golf",
  "archery",
  "wrestling",
  "fencing",
  "rowing",
  "skating",
  "marathon",
  "javelin",
  "shot put",
  "long jump",
  "high jump",
  "handball",
  "rugby",
  "karate",
  "taekwondo",
  "shooting",
  "diving",
  "equestrian",
  "surfing",
];

const TECH_KEYWORDS = [
  "coding",
  "code",
  "programming",
  "developer",
  "development",
  "software development",
  "website development",
  "web development",
  "frontend",
  "backend",
  "full stack",
  "testing",
  "test",
  "website testing",
  "software testing",
  "debugging",
  "debug",
];

// ==================================================
// 2. TEXT HELPERS
// ==================================================

function normalizeText(text = "") {
  return String(text)
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasPhrase(text, phrase) {
  const normalized = ` ${normalizeText(text)} `;
  const target = ` ${normalizeText(phrase)} `;

  return normalized.includes(target);
}

function hasAnyKeyword(text, keywords) {
  return keywords.some((word) => hasPhrase(text, word));
}

function isStudyRelated(text) {
  return hasAnyKeyword(text, STUDY_KEYWORDS);
}

function isHealthRelated(text) {
  return hasAnyKeyword(text, HEALTH_KEYWORDS);
}

function isSportsRelated(text) {
  return hasAnyKeyword(text, SPORTS_KEYWORDS);
}

function isTechRelated(text) {
  return hasAnyKeyword(text, TECH_KEYWORDS);
}

// ==================================================
// 3. SPORTS DETECTION
// ==================================================

function getSportVariant(text) {
  const sports = [
    ["table-tennis", ["table tennis", "ping pong"]],
    ["weightlifting", ["weightlifting", "weight lifting"]],
    ["gymnastics", ["gymnastics"]],
    ["swimming", ["swimming", "swim", "diving"]],
    ["cycling", ["cycling", "cyclist"]],
    [
      "athletics",
      [
        "athletics",
        "sprinting",
        "sprint",
        "marathon",
        "long jump",
        "high jump",
        "javelin",
        "shot put",
      ],
    ],
    ["badminton", ["badminton"]],
    ["basketball", ["basketball"]],
    ["football", ["football", "soccer"]],
    ["cricket", ["cricket"]],
    ["tennis", ["tennis"]],
    ["volleyball", ["volleyball"]],
    ["boxing", ["boxing"]],
    ["hockey", ["hockey"]],
    ["baseball", ["baseball"]],
    ["archery", ["archery"]],
    ["wrestling", ["wrestling"]],
    ["fencing", ["fencing"]],
    ["rowing", ["rowing"]],
    ["skating", ["skating", "figure skating"]],
    ["golf", ["golf"]],
    ["handball", ["handball"]],
    ["rugby", ["rugby"]],
    ["karate", ["karate"]],
    ["taekwondo", ["taekwondo"]],
    ["shooting", ["shooting"]],
    ["surfing", ["surfing"]],
    ["equestrian", ["equestrian", "horse riding"]],
  ];

  for (const [variant, keywords] of sports) {
    if (hasAnyKeyword(text, keywords)) {
      return variant;
    }
  }

  return "general-sport";
}

// ==================================================
// 4. TECHNOLOGY DETECTION
// ==================================================

function getTechVariant(text) {
  // Website testing must be detected before testing.

  if (
    hasPhrase(text, "website testing") ||
    hasPhrase(text, "web testing") ||
    hasPhrase(text, "browser testing") ||
    hasPhrase(text, "website test") ||
    hasPhrase(text, "web test")
  ) {
    return "website-testing";
  }

  // Software testing and testing practice.

  if (
    hasPhrase(text, "testing") ||
    hasPhrase(text, "software testing") ||
    hasPhrase(text, "unit testing") ||
    hasPhrase(text, "manual testing") ||
    hasPhrase(text, "automation testing")
  ) {
    return "testing";
  }

  // A standalone Test tracker gets a separate scene.

  if (
    hasPhrase(text, "test") ||
    hasPhrase(text, "mock test") ||
    hasPhrase(text, "online test")
  ) {
    return "test";
  }

  // Development.

  if (
    hasPhrase(text, "development") ||
    hasPhrase(text, "developer") ||
    hasPhrase(text, "web development") ||
    hasPhrase(text, "software development") ||
    hasPhrase(text, "website development") ||
    hasPhrase(text, "frontend") ||
    hasPhrase(text, "backend") ||
    hasPhrase(text, "full stack")
  ) {
    return "development";
  }

  // Coding.

  if (
    hasPhrase(text, "coding") ||
    hasPhrase(text, "code") ||
    hasPhrase(text, "programming") ||
    hasPhrase(text, "debugging") ||
    hasPhrase(text, "debug")
  ) {
    return "coding";
  }

  return "general-tech";
}

// ==================================================
// 5. STUDY DETECTION
// ==================================================

function getStudyVariant(text) {
  if (
    hasPhrase(text, "reading") ||
    hasPhrase(text, "book")
  ) {
    return "reading";
  }

  if (
    hasPhrase(text, "exam") ||
    hasPhrase(text, "revision")
  ) {
    return "exam";
  }

  return "general";
}

// ==================================================
// 6. HEALTH DETECTION
// ==================================================

function getHealthVariant(text) {
  if (
    hasPhrase(text, "workout") ||
    hasPhrase(text, "gym") ||
    hasPhrase(text, "fitness") ||
    hasPhrase(text, "muscle")
  ) {
    return "workout";
  }

  if (
    hasPhrase(text, "yoga") ||
    hasPhrase(text, "meditation")
  ) {
    return "wellness";
  }

  if (hasPhrase(text, "sleep")) {
    return "sleep";
  }

  if (
    hasPhrase(text, "water") ||
    hasPhrase(text, "hydration")
  ) {
    return "hydration";
  }

  return "wellness";
}

// ==================================================
// 7. 3D ACTIVITY CONFIGURATION
// ==================================================

const activityConfig = {
  cricket: {
    title: "Cricket",
    description: "Batting and bowling training",
    model: "cricket",
    animation: "Batting",
    accent: "#4ade80",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  football: {
    title: "Football",
    description: "Football match training",
    model: "football",
    animation: "Football",
    accent: "#60a5fa",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  basketball: {
    title: "Basketball",
    description: "Basketball shooting practice",
    model: "basketball",
    animation: "Shooting",
    accent: "#fb923c",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  tennis: {
    title: "Tennis",
    description: "Tennis training",
    model: "tennis",
    animation: "Tennis",
    accent: "#bef264",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  badminton: {
    title: "Badminton",
    description: "Badminton court training",
    model: "badminton",
    animation: "Badminton",
    accent: "#67e8f9",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  volleyball: {
    title: "Volleyball",
    description: "Volleyball training",
    model: "volleyball",
    animation: "Volleyball",
    accent: "#facc15",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  swimming: {
    title: "Swimming",
    description: "Swimming and aquatic training",
    model: "swimming",
    animation: "Swimming",
    accent: "#38bdf8",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  athletics: {
    title: "Athletics",
    description: "Track and field training",
    model: "athletics",
    animation: "Running",
    accent: "#fb7185",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  cycling: {
    title: "Cycling",
    description: "Cycling training",
    model: "cycling",
    animation: "Cycling",
    accent: "#a3e635",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  boxing: {
    title: "Boxing",
    description: "Boxing training",
    model: "boxing",
    animation: "Boxing",
    accent: "#f87171",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  weightlifting: {
    title: "Weightlifting",
    description: "Strength and weight training",
    model: "weightlifting",
    animation: "Weightlifting",
    accent: "#c084fc",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  gymnastics: {
    title: "Gymnastics",
    description: "Gymnastics training",
    model: "gymnastics",
    animation: "Gymnastics",
    accent: "#e879f9",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  "table-tennis": {
    title: "Table Tennis",
    description: "Table tennis practice",
    model: "table-tennis",
    animation: "TableTennis",
    accent: "#facc15",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  hockey: {
    title: "Hockey",
    description: "Hockey training",
    model: "hockey",
    animation: "Hockey",
    accent: "#34d399",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  baseball: {
    title: "Baseball",
    description: "Baseball practice",
    model: "baseball",
    animation: "Baseball",
    accent: "#fca5a5",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  archery: {
    title: "Archery",
    description: "Archery practice",
    model: "archery",
    animation: "Archery",
    accent: "#a3e635",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  wrestling: {
    title: "Wrestling",
    description: "Wrestling training",
    model: "wrestling",
    animation: "Wrestling",
    accent: "#f97316",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  fencing: {
    title: "Fencing",
    description: "Fencing practice",
    model: "fencing",
    animation: "Fencing",
    accent: "#a5b4fc",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  rowing: {
    title: "Rowing",
    description: "Rowing training",
    model: "rowing",
    animation: "Rowing",
    accent: "#38bdf8",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  skating: {
    title: "Skating",
    description: "Skating practice",
    model: "skating",
    animation: "Skating",
    accent: "#67e8f9",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  golf: {
    title: "Golf",
    description: "Golf swing practice",
    model: "golf",
    animation: "Golf",
    accent: "#86efac",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  handball: {
    title: "Handball",
    description: "Handball training",
    model: "handball",
    animation: "Handball",
    accent: "#fb923c",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  rugby: {
    title: "Rugby",
    description: "Rugby training",
    model: "rugby",
    animation: "Rugby",
    accent: "#f97316",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  karate: {
    title: "Karate",
    description: "Karate practice",
    model: "karate",
    animation: "Karate",
    accent: "#e5e7eb",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  taekwondo: {
    title: "Taekwondo",
    description: "Taekwondo practice",
    model: "taekwondo",
    animation: "Taekwondo",
    accent: "#facc15",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  shooting: {
    title: "Shooting",
    description: "Shooting sport practice",
    model: "shooting",
    animation: "Shooting",
    accent: "#f87171",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  surfing: {
    title: "Surfing",
    description: "Surfing practice",
    model: "surfing",
    animation: "Surfing",
    accent: "#38bdf8",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  equestrian: {
    title: "Equestrian",
    description: "Equestrian training",
    model: "equestrian",
    animation: "Equestrian",
    accent: "#d6a879",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  "general-sport": {
    title: "Sports Training",
    description: "General sports training",
    model: "general-sport",
    animation: "Idle",
    accent: "#60a5fa",
    scale: 1,
    camera: [0, 1.5, 5],
  },
};

const techConfig = {
  coding: {
    title: "Coding",
    description: "Software development workspace",
    model: "coding",
    animation: "Typing",
    accent: "#60a5fa",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  development: {
    title: "Development",
    description: "Building applications and interfaces",
    model: "development",
    animation: "Working",
    accent: "#a78bfa",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  testing: {
    title: "Testing",
    description: "Software quality assurance",
    model: "testing",
    animation: "Testing",
    accent: "#34d399",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  "website-testing": {
    title: "Website Testing",
    description: "Browser and website inspection",
    model: "website-testing",
    animation: "WebsiteTesting",
    accent: "#38bdf8",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  test: {
    title: "Test",
    description: "Assessment and test preparation",
    model: "test",
    animation: "Writing",
    accent: "#fbbf24",
    scale: 1,
    camera: [0, 1.5, 5],
  },

  "general-tech": {
    title: "Technology",
    description: "Technology work session",
    model: "general-tech",
    animation: "Working",
    accent: "#a78bfa",
    scale: 1,
    camera: [0, 1.5, 5],
  },
};

// ==================================================
// 8. 3D MODEL COMPONENT
// ==================================================

function ActivityModel({
  modelPath,
  animationName,
  reduceMotion,
}) {
  const group = useRef();

  const { scene, animations } = useGLTF(modelPath);

  const { actions, names } = useAnimations(
    animations,
    group
  );

  useEffect(() => {
    if (!actions || names.length === 0) return;

    const selectedAction =
      actions[animationName] ||
      actions[names[0]];

    if (!selectedAction) return;

    Object.values(actions).forEach((action) => {
      action.stop();
    });

    selectedAction.reset();
    selectedAction.enabled = true;
    selectedAction.setLoop(2201, Infinity);
    selectedAction.clampWhenFinished = false;

    if (reduceMotion) {
      selectedAction.paused = true;
    } else {
      selectedAction.timeScale = 1;
      selectedAction.play();
    }

    return () => {
      selectedAction.stop();
    };
  }, [
    actions,
    names,
    animationName,
    reduceMotion,
  ]);

  return (
    <group ref={group}>
      <Center>
        <primitive
          object={scene}
          scale={1}
          dispose={null}
        />
      </Center>
    </group>
  );
}

// ==================================================
// 9. 3D LOADING SCREEN
// ==================================================

function ModelLoading() {
  return (
    <div className="flex h-full min-h-[250px] flex-col items-center justify-center gap-4">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-white/80" />

      <p className="text-xs text-white/50">
        Preparing 3D activity...
      </p>
    </div>
  );
}

// ==================================================
// 10. 3D ERROR BOUNDARY
// ==================================================

class ModelErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidUpdate(previousProps) {
    if (previousProps.modelPath !== this.props.modelPath) {
      this.setState({
        hasError: false,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

// ==================================================
// 11. 3D ACTIVITY SCENE
// ==================================================

function Activity3DScene({
  config,
  reduceMotion,
}) {
  const modelPath =
    `/models/activities/${config.model}.glb`;

  return (
    <div
      className="relative w-full overflow-hidden rounded-3xl border border-white/10 bg-[#10131c]"
      style={{
        "--activity-accent": config.accent,
        boxShadow: `inset 0 0 70px ${config.accent}12`,
      }}
    >
      {/* Scene lighting and background */}

      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `
            radial-gradient(
              circle at 50% 45%,
              ${config.accent}20,
              transparent 60%
            )
          `,
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-3 px-4 pt-5 sm:px-6">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.2em] text-white/40">
            DAYNIX 3D EXPERIENCE
          </p>

          <h3 className="mt-1 text-lg font-bold text-white sm:text-xl">
            {config.title}
          </h3>

          <p className="mt-1 text-xs text-white/40">
            {config.description}
          </p>
        </div>

        <span
          className="shrink-0 rounded-full border px-3 py-1.5 text-[9px] font-semibold tracking-wider"
          style={{
            color: config.accent,
            borderColor: `${config.accent}40`,
            background: `${config.accent}10`,
          }}
        >
          LIVE SCENE
        </span>
      </div>

      <div className="relative mt-3 h-[260px] w-full sm:h-[350px] md:h-[390px]">
        <ModelErrorBoundary
          key={modelPath}
          modelPath={modelPath}
          fallback={
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div
                className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl"
                style={{
                  color: config.accent,
                  borderColor: `${config.accent}40`,
                  background: `${config.accent}12`,
                }}
              >
                3D
              </div>

              <p className="text-sm font-semibold text-white">
                3D animation asset not installed
              </p>

              <p className="mt-2 max-w-xs text-xs leading-5 text-white/40">
                Add the {config.model}.glb character scene
                to public/models/activities to enable this
                live animation.
              </p>
            </div>
          }
        >
          <Suspense fallback={<ModelLoading />}>
            <Canvas
              camera={{
                position: config.camera,
                fov: 38,
              }}
              dpr={[1, 1.5]}
              shadows
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: "high-performance",
              }}
              performance={{
                min: 0.5,
              }}
            >
              <color attach="background" args={["#10131c"]} />

              <ambientLight intensity={1.2} />

              <directionalLight
                position={[4, 6, 5]}
                intensity={2}
                castShadow
              />

              <pointLight
                position={[-4, 2, -2]}
                intensity={1.2}
                color={config.accent}
              />

              <Suspense fallback={null}>
                <ActivityModel
                  modelPath={modelPath}
                  animationName={config.animation}
                  reduceMotion={reduceMotion}
                />
              </Suspense>

              <ContactShadows
                position={[0, -1.1, 0]}
                opacity={0.35}
                scale={8}
                blur={2}
                far={4}
              />
            </Canvas>
          </Suspense>
        </ModelErrorBoundary>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/[0.06] px-4 py-4 sm:px-6">
        <p className="text-xs text-white/45">
          {config.description}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              background: config.accent,
              boxShadow: `0 0 10px ${config.accent}`,
            }}
          />

          <span className="text-[9px] font-medium tracking-wider text-white/40">
            3D ACTIVE
          </span>
        </div>
      </div>
    </div>
  );
}

// ==================================================
// 12. MAIN TRACKER WORKSPACE
// ==================================================

export function TrackerWorkspace({
  tracker,
  stats,
}) {
  const reduceMotion = useReducedMotion();

  if (!tracker) return null;

  // Combine tracker information.

  const trackerText = normalizeText(
    [
      tracker.title,
      tracker.name,
      tracker.description,
      tracker.category,
    ]
      .filter(Boolean)
      .join(" ")
  );

  // Detect categories.

  const sportsRelated = isSportsRelated(trackerText);
  const techRelated = isTechRelated(trackerText);
  const studyRelated = isStudyRelated(trackerText);
  const healthRelated = isHealthRelated(trackerText);

  // Determine animation variants.

  const sportVariant = getSportVariant(trackerText);
  const techVariant = getTechVariant(trackerText);
  const studyVariant = getStudyVariant(trackerText);
  const healthVariant = getHealthVariant(trackerText);

  const trackerName =
    tracker.title ||
    tracker.name ||
    "My Tracker";

  // Determine tracker category.

  const trackerCategory = sportsRelated
    ? "Sports Tracker"
    : techRelated
      ? "Technology Tracker"
      : studyRelated
        ? "Study Tracker"
        : healthRelated
          ? "Health Tracker"
          : "Personal Tracker";

  // Select the 3D scene.

  const activeConfig = sportsRelated
    ? activityConfig[sportVariant]
    : techRelated
      ? techConfig[techVariant]
      : null;

  return (
    <div className="w-full min-w-0 space-y-6">

      {/* TRACKER HEADER */}

      <div className="w-full min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
              {trackerName}
            </h1>

            {tracker.description && (
              <p className="mt-2 text-sm text-white/50">
                {tracker.description}
              </p>
            )}
          </div>

          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60">
            {trackerCategory}
          </span>
        </div>
      </div>

      {/* TRACKER STATISTICS */}

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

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

          <div className="col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:col-span-1">
            <p className="text-xs text-white/50">
              Completion rate
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {stats.completionRate ?? 0}%
            </p>
          </div>

        </div>
      )}

      {/* REALISTIC 3D SPORTS / TECHNOLOGY SCENE */}

      {activeConfig && (
        <motion.div
          className="w-full min-w-0 space-y-5"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
        >
          <Activity3DScene
            config={activeConfig}
            reduceMotion={reduceMotion}
          />

          <TrackTimer />
        </motion.div>
      )}

      {/* STUDY ENVIRONMENT */}

      {!sportsRelated &&
        !techRelated &&
        studyRelated && (
          <div className="w-full min-w-0 space-y-5">
            <StudyEnvironment variant={studyVariant} />
            <TrackTimer />
          </div>
        )}

      {/* HEALTH ENVIRONMENT */}

      {!sportsRelated &&
        !techRelated &&
        !studyRelated &&
        healthRelated && (
          <div className="w-full min-w-0">
            <HealthEnvironment variant={healthVariant} />
          </div>
        )}

      {/* GENERAL TRACKER ENVIRONMENT */}

      {!sportsRelated &&
        !techRelated &&
        !studyRelated &&
        !healthRelated && (
          <div className="w-full min-w-0 space-y-5">
            <StudyEnvironment variant="general" />
            <TrackTimer />
          </div>
        )}

    </div>
  );
}

export default TrackerWorkspace;
