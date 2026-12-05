
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from "react";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  PerspectiveCamera,
  ContactShadows,
} from "@react-three/drei";

import { motion, useReducedMotion } from "framer-motion";
import { toast } from "react-toastify";

import { useCompletions } from "../../hooks/useCompletions";
import { today, toDateKey } from "../../lib/dateUtils";
import TrackTimer from "../tracktimer";

/* =========================================================
   CHARACTER CUSTOMIZATION
========================================================= */

const HAIR_COLORS = [
  { name: "Midnight", value: "#30202d" },
  { name: "Brown", value: "#70452f" },
  { name: "Silver", value: "#9b9baa" },
  { name: "Blue", value: "#344b78" },
];

const HOODIE_COLORS = [
  { name: "Rose", value: "#98536e" },
  { name: "Violet", value: "#65508c" },
  { name: "Blue", value: "#426b91" },
  { name: "Black", value: "#39343e" },
];

const DEFAULT_CHARACTER = {
  gender: "male",
  hair: "#30202d",
  hoodie: "#98536e",
};

function loadCharacter() {
  if (typeof window === "undefined") return DEFAULT_CHARACTER;

  try {
    return {
      gender:
        localStorage.getItem("daynix_character_gender") ||
        DEFAULT_CHARACTER.gender,
      hair:
        localStorage.getItem("daynix_character_hair") ||
        DEFAULT_CHARACTER.hair,
      hoodie:
        localStorage.getItem("daynix_character_hoodie") ||
        DEFAULT_CHARACTER.hoodie,
    };
  } catch {
    return DEFAULT_CHARACTER;
  }
}

/* =========================================================
   TRACKER DETECTION
========================================================= */

const KEYWORDS = {
  medical: [
    "medical", "medicine", "mbbs", "neet", "anatomy",
    "physiology", "biochemistry", "pathology", "pharmacology",
    "microbiology", "nursing", "dentistry", "surgery",
    "cardiology", "neurology", "radiology", "clinical",
  ],

  jee: [
    "jee", "physics", "chemistry", "mathematics", "maths",
    "organic chemistry", "inorganic chemistry", "calculus",
    "algebra", "trigonometry", "geometry", "mechanics",
    "thermodynamics", "electromagnetism", "optics",
    "kinematics",
  ],

  coding: [
    "coding", "code", "programming", "developer", "software",
    "web development", "website", "frontend", "front end",
    "backend", "back end", "javascript", "typescript", "python",
    "react", "java", "c++", "debugging", "computer science",
    "app development", "web design", "ui development",
  ],

  running: ["running", "run", "jogging", "jog", "sprinting", "marathon"],
  walking: ["walking", "walk", "hiking", "strolling", "daily steps"],
  cycling: ["cycling", "cycle", "bicycle", "bike ride"],

  fitness: [
    "fitness", "workout", "exercise", "gym", "muscle",
    "strength", "training", "pushup", "push up", "pullup",
    "pull up", "squat", "weightlifting", "weights",
    "bodybuilding", "dumbbell", "barbell", "deadlift",
    "biceps", "triceps", "abs workout", "core workout",
    "plank", "calisthenics", "home workout",
  ],

  yoga: [
    "yoga", "meditation", "stretching", "mindfulness",
    "breathing exercise", "flexibility",
  ],

  cricket: ["cricket", "batting", "bowling", "wicket"],
  football: ["football", "soccer", "goalkeeping"],
  basketball: ["basketball", "hoops", "dribbling"],
  badminton: ["badminton", "shuttlecock"],
  tennis: ["tennis"],

  cooking: ["cooking", "cook", "baking", "bake", "kitchen", "meal prep"],

  gardening: [
    "gardening", "garden", "planting", "plants", "plant care",
    "watering plants",
  ],

  music: [
    "music", "singing", "guitar", "piano", "keyboard",
    "drums", "violin", "instrument", "music practice",
  ],

  cleaning: [
    "cleaning", "clean", "housekeeping", "room cleaning",
    "organizing", "organising",
  ],

  writing: ["writing", "write", "journaling", "journal", "blogging"],
  reading: ["reading", "read", "book reading", "novel"],

  drawing: [
    "drawing", "sketching", "painting", "illustration",
    "art practice", "design practice",
  ],

  photography: [
    "photography", "camera practice", "photo editing", "videography",
  ],

  language: [
    "language learning", "english practice", "vocabulary",
    "grammar practice", "speaking practice", "spanish",
    "hindi practice", "language practice",
  ],

  wellness: [
    "wellness", "self care", "self-care", "relaxation",
    "sleep routine", "personal care",
  ],
};

const SCENES = {
  medical: {
    kind: "medical",
    title: "Medical Research Lab",
    subtitle: "Understand the science of life",
    accent: "#55e0bd",
    activity: "Medical studies",
  },

  jee: {
    kind: "jee",
    title: "Science Research Lab",
    subtitle: "Solve. Discover. Understand.",
    accent: "#7aa9ff",
    activity: "JEE preparation",
  },

  coding: {
    kind: "coding",
    title: "Digital Workshop",
    subtitle: "Build something extraordinary",
    accent: "#61b9ff",
    activity: "Coding",
  },

  studying: {
    kind: "studying",
    title: "Scholar's Library",
    subtitle: "One page closer to your goal",
    accent: "#ffbd78",
    activity: "Studying",
  },

  reading: {
    kind: "reading",
    title: "Quiet Reading Room",
    subtitle: "Get lost in a good book",
    accent: "#d5a77c",
    activity: "Reading",
  },

  writing: {
    kind: "writing",
    title: "Writer's Corner",
    subtitle: "Give your ideas a place to live",
    accent: "#ffbd86",
    activity: "Writing",
  },

  drawing: {
    kind: "drawing",
    title: "Creative Studio",
    subtitle: "Bring your imagination to life",
    accent: "#d6a0ff",
    activity: "Art and creativity",
  },

  language: {
    kind: "language",
    title: "Language Study Room",
    subtitle: "Every word brings you closer",
    accent: "#8dc9ff",
    activity: "Language learning",
  },

  running: {
    kind: "running",
    title: "Velocity Track",
    subtitle: "Push beyond your limits",
    accent: "#ff956f",
    activity: "Running",
  },

  walking: {
    kind: "walking",
    title: "Forest Trail",
    subtitle: "Move forward, one step at a time",
    accent: "#83d69c",
    activity: "Walking",
  },

  cycling: {
    kind: "cycling",
    title: "Open Road",
    subtitle: "Find your rhythm",
    accent: "#73c7e8",
    activity: "Cycling",
  },

  fitness: {
    kind: "fitness",
    title: "Training Arena",
    subtitle: "Strength is built through consistency",
    accent: "#ff718f",
    activity: "Fitness",
  },

  yoga: {
    kind: "yoga",
    title: "Zen Sanctuary",
    subtitle: "Breathe, focus, and reset",
    accent: "#c6a2ff",
    activity: "Yoga",
  },

  cricket: {
    kind: "cricket",
    title: "Cricket Ground",
    subtitle: "Stay focused on every delivery",
    accent: "#8dd58d",
    activity: "Cricket",
  },

  football: {
    kind: "football",
    title: "Football Stadium",
    subtitle: "Play with purpose",
    accent: "#8bd6a3",
    activity: "Football",
  },

  basketball: {
    kind: "basketball",
    title: "Basketball Court",
    subtitle: "Find your next move",
    accent: "#ffad69",
    activity: "Basketball",
  },

  badminton: {
    kind: "badminton",
    title: "Badminton Court",
    subtitle: "Speed meets precision",
    accent: "#9fe2bd",
    activity: "Badminton",
  },

  tennis: {
    kind: "tennis",
    title: "Tennis Court",
    subtitle: "Every point starts with focus",
    accent: "#c7e58b",
    activity: "Tennis",
  },

  cooking: {
    kind: "cooking",
    title: "Cozy Kitchen",
    subtitle: "Create something wonderful",
    accent: "#ffb77f",
    activity: "Cooking",
  },

  gardening: {
    kind: "gardening",
    title: "Greenhouse",
    subtitle: "Good things grow with patience",
    accent: "#87d79a",
    activity: "Gardening",
  },

  music: {
    kind: "music",
    title: "Music Studio",
    subtitle: "Find your own rhythm",
    accent: "#c6a0ff",
    activity: "Music",
  },

  cleaning: {
    kind: "cleaning",
    title: "Fresh Living Space",
    subtitle: "Make room for a fresh start",
    accent: "#7ec9e9",
    activity: "Cleaning",
  },

  photography: {
    kind: "photography",
    title: "Photography Studio",
    subtitle: "Capture a different perspective",
    accent: "#d5b7ff",
    activity: "Photography",
  },

  wellness: {
    kind: "wellness",
    title: "Quiet Retreat",
    subtitle: "Take a moment for yourself",
    accent: "#c6a2ff",
    activity: "Wellness",
  },

  general: {
    kind: "general",
    title: "Consistency Realm",
    subtitle: "Every small action moves you forward",
    accent: "#ff7897",
    activity: "Focus session",
  },
};

function matchesKeyword(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return new RegExp(
    `(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`,
    "i"
  ).test(text);
}

function detectScene(tracker) {
  const name = String(tracker?.name || "").toLowerCase();
  const category = String(tracker?.category || "").toLowerCase();
  const description = String(tracker?.description || "").toLowerCase();

  const priority = [
    "medical",
    "coding",
    "jee",
    "running",
    "walking",
    "cycling",
    "cricket",
    "football",
    "basketball",
    "badminton",
    "tennis",
    "fitness",
    "yoga",
    "cooking",
    "gardening",
    "music",
    "cleaning",
    "drawing",
    "photography",
    "language",
    "writing",
    "reading",
    "wellness",
  ];

  for (const source of [name, category, description]) {
    for (const kind of priority) {
      if (KEYWORDS[kind].some((word) => matchesKeyword(source, word))) {
        return SCENES[kind];
      }
    }

    if (
      ["study", "studying", "learning", "education"].some((word) =>
        matchesKeyword(source, word)
      )
    ) {
      return SCENES.studying;
    }
  }

  return SCENES.general;
}

/* =========================================================
   3D PRIMITIVES
========================================================= */

function Box({
  position,
  scale,
  color,
  rotation = [0, 0, 0],
  roughness = 0.78,
}) {
  return (
    <mesh
      position={position}
      scale={scale}
      rotation={rotation}
      castShadow
      receiveShadow
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Ball({
  position,
  radius = 0.1,
  color,
  roughness = 0.72,
}) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[radius, 16, 16]} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

function Rod({
  position,
  radius = 0.04,
  height = 0.5,
  color,
  rotation = [0, 0, 0],
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <cylinderGeometry args={[radius, radius, height, 12]} />
      <meshStandardMaterial color={color} roughness={0.75} />
    </mesh>
  );
}

/* =========================================================
   CHARACTER FACE
========================================================= */

function Eye({ position }) {
  return (
    <group position={position}>
      <Ball position={[0, 0, 0]} radius={0.075} color="#fff8f4" />
      <Ball position={[0, 0, 0.065]} radius={0.047} color="#648eb9" />
      <Ball position={[0, 0, 0.105]} radius={0.024} color="#17101c" />
      <Ball position={[-0.02, 0.02, 0.13]} radius={0.012} color="#ffffff" />
    </group>
  );
}

function HairPiece({ position, scale, rotation, color }) {
  return (
    <mesh position={position} scale={scale} rotation={rotation}>
      <sphereGeometry args={[1, 14, 14]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  );
}

function CharacterHead({ gender, hairColor }) {
  const female = gender === "female";

  return (
    <group position={[0, 1.82, 0]}>
      <Rod
        position={[0, -0.37, 0]}
        radius={0.12}
        height={0.35}
        color="#e9b9a8"
      />

      <mesh scale={female ? [0.48, 0.59, 0.43] : [0.53, 0.57, 0.45]}>
        <sphereGeometry args={[0.62, 24, 24]} />
        <meshStandardMaterial color="#eec0ad" roughness={0.84} />
      </mesh>

      <Eye position={[-0.19, 0.02, 0.37]} />
      <Eye position={[0.19, 0.02, 0.37]} />

      <Ball position={[0, -0.12, 0.43]} radius={0.04} color="#d99d91" />

      <Box
        position={[0, -0.23, 0.405]}
        scale={[0.11, 0.018, 0.025]}
        color="#a95e69"
      />

      <mesh
        position={[0, 0.31, -0.015]}
        scale={female ? [0.57, 0.42, 0.5] : [0.58, 0.38, 0.5]}
      >
        <sphereGeometry args={[1, 20, 18]} />
        <meshStandardMaterial color={hairColor} />
      </mesh>

      <HairPiece
        position={[-0.22, 0.25, 0.34]}
        scale={[0.22, 0.3, 0.18]}
        rotation={[0.15, 0, -0.4]}
        color={hairColor}
      />

      <HairPiece
        position={[0.03, 0.29, 0.38]}
        scale={[0.2, 0.32, 0.17]}
        rotation={[0.12, 0, 0.1]}
        color={hairColor}
      />

      <HairPiece
        position={[0.25, 0.2, 0.31]}
        scale={[0.2, 0.28, 0.17]}
        rotation={[0.1, 0, 0.5]}
        color={hairColor}
      />

      {female && (
        <>
          <HairPiece
            position={[-0.43, -0.12, 0.05]}
            scale={[0.15, 0.55, 0.17]}
            color={hairColor}
          />

          <HairPiece
            position={[0.43, -0.12, 0.05]}
            scale={[0.15, 0.55, 0.17]}
            color={hairColor}
          />

          <HairPiece
            position={[0, -0.16, -0.23]}
            scale={[0.46, 0.58, 0.28]}
            color={hairColor}
          />
        </>
      )}
    </group>
  );
}

/* =========================================================
   ACTIVITY EQUIPMENT
========================================================= */

function LaptopProp() {
  const screen = useRef();

  useFrame((state) => {
    if (screen.current) {
      const t = state.clock.elapsedTime;
      screen.current.material.emissiveIntensity =
        0.35 + (Math.sin(t * 4) + 1) * 0.12;
    }
  });

  return (
    <group position={[0, 0.94, 0.5]}>
      <Box
        position={[0, 0, 0]}
        scale={[1.18, 0.055, 0.72]}
        color="#9daab9"
      />

      <Box
        position={[0, 0.015, 0.02]}
        scale={[0.9, 0.012, 0.5]}
        color="#252d3d"
      />

      <group position={[0, 0.38, -0.29]} rotation={[-0.16, 0, 0]}>
        <Box
          position={[0, 0, 0]}
          scale={[1.12, 0.72, 0.055]}
          color="#526477"
        />

        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[1.03, 0.62]} />
          <meshBasicMaterial color="#10283e" />
        </mesh>

        {Array.from({ length: 7 }).map((_, index) => (
          <Box
            key={index}
            position={[
              -0.28 + (index % 2) * 0.08,
              0.22 - index * 0.065,
              0.041,
            ]}
            scale={[0.35 + (index % 3) * 0.12, 0.012, 0.004]}
            color={
              index % 3 === 0
                ? "#ff8ca5"
                : index % 2 === 0
                  ? "#7ac7ff"
                  : "#a8e5bd"
            }
          />
        ))}
      </group>

      {Array.from({ length: 3 }).map((_, row) =>
        Array.from({ length: 11 }).map((__, column) => (
          <Box
            key={`${row}-${column}`}
            position={[
              -0.44 + column * 0.088,
              0.034,
              -0.19 + row * 0.105,
            ]}
            scale={[0.055, 0.012, 0.055]}
            color="#b5c1cc"
          />
        ))
      )}
    </group>
  );
}

function BookProp() {
  return (
    <group position={[0, 1.05, 0.42]} rotation={[-0.25, 0, 0]}>
      <Box
        position={[-0.17, 0, 0]}
        scale={[0.34, 0.045, 0.45]}
        color="#e6cba8"
      />

      <Box
        position={[0.17, 0, 0]}
        scale={[0.34, 0.045, 0.45]}
        color="#e6cba8"
      />

      <Box
        position={[0, 0.025, 0]}
        scale={[0.025, 0.015, 0.45]}
        color="#98745d"
      />

      {[-0.25, -0.15, -0.05, 0.05, 0.15, 0.25].map((x) => (
        <Box
          key={x}
          position={[x, 0.027, 0]}
          scale={[0.008, 0.006, 0.3]}
          color="#9e8c7c"
        />
      ))}
    </group>
  );
}

function ClipboardProp() {
  return (
    <group position={[0, 1.05, 0.42]} rotation={[-0.22, 0, 0]}>
      <Box
        position={[0, 0, 0]}
        scale={[0.55, 0.055, 0.72]}
        color="#9caaab"
      />

      <Box
        position={[0, 0.032, 0.015]}
        scale={[0.45, 0.01, 0.6]}
        color="#e7eee8"
      />

      {[-0.2, -0.1, 0, 0.1, 0.2].map((z) => (
        <Box
          key={z}
          position={[-0.04, 0.04, z]}
          scale={[0.28, 0.008, 0.012]}
          color="#5c9b92"
        />
      ))}

      <Box
        position={[0, 0.055, -0.31]}
        scale={[0.16, 0.025, 0.06]}
        color="#6e7e83"
      />
    </group>
  );
}

function CameraProp() {
  return (
    <group position={[0, 1.12, 0.45]}>
      <Box
        position={[0, 0, 0]}
        scale={[0.62, 0.4, 0.3]}
        color="#292633"
      />

      <Ball position={[0, 0, 0.18]} radius={0.17} color="#82b7d6" />
      <Ball position={[0, 0, 0.27]} radius={0.09} color="#17232e" />

      <Box
        position={[-0.15, 0.24, 0]}
        scale={[0.2, 0.08, 0.2]}
        color="#292633"
      />
    </group>
  );
}

function CookingProp() {
  const spoon = useRef();

  useFrame((state) => {
    if (spoon.current) {
      spoon.current.rotation.y = Math.sin(state.clock.elapsedTime * 2.8) * 0.6;
    }
  });

  return (
    <group position={[0.15, 1.02, 0.4]}>
      <Rod
        position={[0, 0, 0]}
        radius={0.22}
        height={0.23}
        color="#8f9aa3"
      />

      <mesh position={[0, 0.13, 0]}>
        <torusGeometry args={[0.22, 0.025, 8, 24]} />
        <meshStandardMaterial color="#d5c6b8" />
      </mesh>

      <group ref={spoon}>
        <Rod
          position={[0.38, 0.02, 0]}
          radius={0.035}
          height={0.55}
          color="#b1a2a0"
          rotation={[0, 0, Math.PI / 2]}
        />
      </group>
    </group>
  );
}

function GardeningProp() {
  const water = useRef();

  useFrame((state) => {
    if (water.current) {
      water.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.16;
    }
  });

  return (
    <group position={[0.25, 1.05, 0.4]}>
      <Box
        position={[0, 0, 0]}
        scale={[0.34, 0.36, 0.25]}
        color="#75a7b2"
      />

      <group ref={water}>
        <Rod
          position={[0.22, 0.02, 0]}
          radius={0.035}
          height={0.4}
          color="#75a7b2"
          rotation={[0, 0, Math.PI / 2]}
        />

        <Box
          position={[0, 0.22, 0]}
          scale={[0.17, 0.06, 0.18]}
          color="#75a7b2"
        />
      </group>
    </group>
  );
}

function MusicProp() {
  return (
    <group position={[0, 1.02, 0.52]}>
      <Box
        position={[0, 0, 0]}
        scale={[1.35, 0.16, 0.48]}
        color="#302a3b"
      />

      <Box
        position={[0, 0.09, 0.02]}
        scale={[1.25, 0.025, 0.4]}
        color="#17151e"
      />

      {Array.from({ length: 14 }).map((_, i) => (
        <Box
          key={i}
          position={[-0.57 + i * 0.088, 0.11, 0.025]}
          scale={[0.075, 0.025, 0.31]}
          color="#f2eaf0"
        />
      ))}

      {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => (
        <Box
          key={`black-${i}`}
          position={[-0.53 + i * 0.088, 0.13, -0.08]}
          scale={[0.045, 0.025, 0.19]}
          color="#17131e"
        />
      ))}

      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.98, 0.08, -0.05]}>
          <Box
            position={[0, 0.1, 0]}
            scale={[0.32, 0.65, 0.28]}
            color="#272333"
          />

          <Ball
            position={[0, 0.1, 0.16]}
            radius={0.105}
            color="#9b79ad"
          />

          <Ball
            position={[0, -0.12, 0.16]}
            radius={0.055}
            color="#6c587e"
          />
        </group>
      ))}
    </group>
  );
}

function BroomProp() {
  return (
    <group position={[0.3, 1.1, 0.4]}>
      <Rod
        position={[0, 0, 0]}
        radius={0.025}
        height={1.1}
        color="#c4a57d"
      />

      <Box
        position={[0, -0.55, 0]}
        scale={[0.4, 0.16, 0.13]}
        color="#8bc8d6"
      />
    </group>
  );
}

function ArtProp() {
  return (
    <group position={[0.15, 1.08, 0.42]}>
      <Box
        position={[0, 0, 0]}
        scale={[0.55, 0.06, 0.7]}
        color="#e8dfd3"
      />

      <Rod
        position={[0.26, 0.13, 0.05]}
        radius={0.02}
        height={0.42}
        color="#d7a56e"
        rotation={[0, 0, 0.4]}
      />

      <Ball
        position={[-0.13, 0.045, -0.13]}
        radius={0.05}
        color="#e77b8e"
      />

      <Ball
        position={[0.02, 0.045, 0.1]}
        radius={0.05}
        color="#79a7d7"
      />
    </group>
  );
}

function YogaMat() {
  return (
    <group position={[0, 0.06, 0]}>
      <Box
        position={[0, 0, 0]}
        scale={[1.6, 0.055, 1.9]}
        color="#655078"
      />

      <mesh position={[0, 0.04, 0]}>
        <torusGeometry args={[0.38, 0.018, 8, 24]} />
        <meshBasicMaterial color="#c6a2ff" />
      </mesh>
    </group>
  );
}

function RacketProp({ color = "#b8d8a2" }) {
  return (
    <group position={[0.48, 0.9, 0.35]} rotation={[0, 0, -0.4]}>
      <Rod
        position={[0, -0.18, 0]}
        radius={0.035}
        height={0.42}
        color="#a77d56"
      />

      <mesh position={[0, 0.17, 0]}>
        <torusGeometry args={[0.22, 0.025, 8, 20]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {Array.from({ length: 4 }).map((_, i) => (
        <Box
          key={i}
          position={[-0.12 + i * 0.08, 0.17, 0.01]}
          scale={[0.009, 0.34, 0.009]}
          color="#e8e3dc"
        />
      ))}
    </group>
  );
}

function BatProp() {
  return (
    <group position={[0.45, 0.9, 0.38]} rotation={[0, 0, -0.55]}>
      <Rod
        position={[0, 0, 0]}
        radius={0.075}
        height={0.95}
        color="#c99a61"
      />

      <Rod
        position={[0, 0.48, 0]}
        radius={0.055}
        height={0.13}
        color="#76533f"
      />
    </group>
  );
}

function ActivityProp({ kind }) {
  switch (kind) {
    case "coding":
      return <LaptopProp />;

    case "studying":
    case "reading":
    case "writing":
    case "language":
    case "jee":
      return <BookProp />;

    case "medical":
      return <ClipboardProp />;

    case "drawing":
      return <ArtProp />;

    case "photography":
      return <CameraProp />;

    case "cooking":
      return <CookingProp />;

    case "gardening":
      return <GardeningProp />;

    case "music":
      return <MusicProp />;

    case "cleaning":
      return <BroomProp />;

    case "yoga":
    case "wellness":
      return <YogaMat />;

    case "cricket":
      return <BatProp />;

    case "badminton":
      return <RacketProp color="#a9e6c0" />;

    case "tennis":
      return <RacketProp color="#d2e68b" />;

    default:
      return null;
  }
}

/* =========================================================
   ANIMATED ACTIVITY DETAILS
========================================================= */

function AnimatedActivityDetails({
  kind,
  active,
  reducedMotion,
}) {
  const group = useRef();
  const ball = useRef();
  const noteRefs = useRef([]);
  const flash = useRef();
  const ring = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const speed = reducedMotion ? 0.45 : 1;
    const energy = active ? 1 : 0.68;

    if (group.current) {
      group.current.rotation.set(0, 0, 0);

      if (kind === "music") {
        group.current.rotation.z =
          Math.sin(t * 2.8 * speed) * 0.045 * energy;
      }

      if (kind === "yoga" || kind === "wellness") {
        group.current.rotation.z =
          Math.sin(t * 0.8 * speed) * 0.02;
      }
    }

    if (kind === "music") {
      noteRefs.current.forEach((ref, index) => {
        if (!ref) return;

        ref.position.y =
          1.45 +
          Math.sin(t * 2 * speed + index * 1.8) * 0.2;

        ref.position.x =
          [-1.15, 0.95, 1.3][index] +
          Math.sin(t * speed + index) * 0.08;

        ref.rotation.z =
          Math.sin(t * 2 * speed + index) * 0.25;
      });
    }

    if (ball.current) {
      if (kind === "basketball") {
        ball.current.position.y =
          0.25 +
          Math.abs(Math.sin(t * (active ? 5 : 3) * speed)) *
            0.7 *
            energy;
      } else if (kind === "football") {
        ball.current.position.x =
          0.8 + Math.sin(t * 2 * speed) * 0.24 * energy;

        ball.current.position.y =
          0.18 +
          Math.abs(Math.sin(t * 2 * speed)) * 0.12 * energy;
      } else if (kind === "cricket") {
        ball.current.position.x =
          -1.1 + Math.sin(t * 2.2 * speed) * 0.45 * energy;

        ball.current.position.y =
          0.2 +
          Math.abs(Math.sin(t * 2.2 * speed)) * 0.2 * energy;
      } else if (kind === "badminton" || kind === "tennis") {
        ball.current.position.x =
          0.85 + Math.sin(t * 3 * speed) * 0.5 * energy;

        ball.current.position.y =
          1.25 + Math.sin(t * 3 * speed + 1) * 0.22 * energy;
      }
    }

    if (flash.current) {
      flash.current.material.opacity =
        kind === "photography"
          ? Math.max(0, Math.sin(t * 2.1 * speed)) * 0.75 * energy
          : 0;
    }

    if (ring.current) {
      const pulse = (Math.sin(t * 1.1 * speed) + 1) / 2;
      ring.current.scale.setScalar(0.85 + pulse * 0.3);
    }
  });

  const sports = [
    "basketball",
    "football",
    "cricket",
    "badminton",
    "tennis",
  ];

  const supported = [
    "music",
    "photography",
    "yoga",
    "wellness",
    ...sports,
  ];

  if (!supported.includes(kind)) return null;

  return (
    <group ref={group}>
      {kind === "music" &&
        [0, 1, 2].map((index) => (
          <group
            key={index}
            ref={(node) => {
              noteRefs.current[index] = node;
            }}
            position={[-1.15 + index * 1.2, 1.45, -0.2]}
          >
            <Ball
              position={[0, 0, 0]}
              radius={0.055}
              color="#d6a5ff"
            />

            <Rod
              position={[0.045, 0.11, 0]}
              radius={0.012}
              height={0.2}
              color="#d6a5ff"
              rotation={[0, 0, -0.2]}
            />
          </group>
        ))}

      {sports.includes(kind) && (
        <group ref={ball} position={[0.9, 0.3, 0.2]}>
          <Ball
            position={[0, 0, 0]}
            radius={kind === "basketball" ? 0.2 : 0.12}
            color={
              kind === "basketball"
                ? "#e98a39"
                : kind === "cricket"
                  ? "#c84d58"
                  : kind === "badminton"
                    ? "#e9e8df"
                    : kind === "tennis"
                      ? "#c9e58b"
                      : "#ece9e3"
            }
          />

          {kind === "basketball" && (
            <mesh>
              <torusGeometry args={[0.19, 0.009, 6, 20]} />
              <meshBasicMaterial color="#3e261a" />
            </mesh>
          )}
        </group>
      )}

      {kind === "photography" && (
        <mesh ref={flash} position={[0, 1.8, 1.2]}>
          <planeGeometry args={[1.5, 1]} />

          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>
      )}

      {(kind === "yoga" || kind === "wellness") && (
        <mesh ref={ring} position={[0, 1.8, -0.8]}>
          <torusGeometry args={[0.55, 0.018, 6, 28]} />

          <meshBasicMaterial
            color="#c6a2ff"
            transparent
            opacity={0.35}
          />
        </mesh>
      )}
    </group>
  );
}

/* =========================================================
   CHARACTER ANIMATION ENGINE
========================================================= */

function CharacterRig({
  gender,
  hairColor,
  hoodieColor,
  kind,
  active,
  reducedMotion,
  completed,
}) {
  const root = useRef();
  const torso = useRef();
  const head = useRef();

  const leftArm = useRef();
  const rightArm = useRef();

  const leftForearm = useRef();
  const rightForearm = useRef();

  const leftLeg = useRef();
  const rightLeg = useRef();

  const seatedKinds = [
    "coding",
    "studying",
    "medical",
    "jee",
    "reading",
    "writing",
    "language",
    "drawing",
  ];

  const seated = seatedKinds.includes(kind);
  const moving = ["running", "walking"].includes(kind);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    const motionScale = reducedMotion ? 0.25 : 1;
    const energy = completed
      ? 0.12
      : active
        ? 1
        : 0.68;

    const cycle = t * (active ? 1.15 : 0.8);
    const breath = Math.sin(t * 1.8);
    const step = Math.sin(
      cycle * (kind === "running" ? 8 : 4.5)
    );

    /* ROOT MOVEMENT */

    if (root.current) {
      root.current.position.set(
        0,
        breath * 0.018 * motionScale,
        0
      );

      root.current.rotation.set(0, 0, 0);

      if (kind === "running") {
        root.current.position.y +=
          Math.abs(step) * 0.09 * energy * motionScale;

        root.current.rotation.z =
          step * 0.035 * energy * motionScale;
      } else if (kind === "walking") {
        root.current.position.y +=
          Math.abs(step) * 0.035 * energy * motionScale;

        root.current.rotation.z =
          step * 0.02 * energy * motionScale;
      } else if (kind === "cycling") {
        root.current.position.y +=
          Math.sin(cycle * 3.5) * 0.018 * energy * motionScale;
      } else if (kind === "fitness") {
        root.current.position.y +=
          Math.abs(Math.sin(cycle * 2.8)) *
          0.035 *
          energy *
          motionScale;
      } else if (kind === "basketball") {
        root.current.position.y +=
          Math.abs(Math.sin(cycle * 4)) *
          0.045 *
          energy *
          motionScale;
      } else if (kind === "football") {
        root.current.position.x =
          Math.sin(cycle * 2) * 0.07 * energy * motionScale;
      } else if (
        ["badminton", "tennis", "cricket"].includes(kind)
      ) {
        root.current.position.x =
          Math.sin(cycle * 2.5) * 0.045 * energy * motionScale;
      } else {
        root.current.rotation.z =
          Math.sin(t * 0.85) * 0.012 * motionScale;
      }

      if (completed) {
        root.current.position.y +=
          Math.abs(Math.sin(t * 4)) * 0.025 * motionScale;
      }
    }

    /* TORSO */

    if (torso.current) {
      torso.current.rotation.set(0, 0, 0);
      torso.current.rotation.x = breath * 0.025 * motionScale;

      if (seated) {
        torso.current.rotation.x =
          -0.09 + breath * 0.02 * motionScale;
      }

      switch (kind) {
        case "running":
          torso.current.rotation.x =
            -0.25 + step * 0.06 * energy * motionScale;

          torso.current.rotation.z =
            step * 0.035 * energy * motionScale;
          break;

        case "walking":
          torso.current.rotation.x =
            -0.07 + step * 0.025 * energy * motionScale;

          torso.current.rotation.z =
            step * 0.02 * energy * motionScale;
          break;

        case "cycling":
          torso.current.rotation.x = -0.26;

          torso.current.rotation.z =
            Math.sin(cycle * 3.5) * 0.025 * energy * motionScale;
          break;

        case "fitness":
          torso.current.rotation.x =
            -0.04 +
            Math.sin(cycle * 2.8) * 0.09 * energy * motionScale;
          break;

        case "cooking":
        case "gardening":
          torso.current.rotation.z =
            Math.sin(cycle * 2.5) * 0.055 * energy * motionScale;
          break;

        case "cleaning":
          torso.current.rotation.z =
            Math.sin(cycle * 4) * 0.08 * energy * motionScale;

          torso.current.rotation.x = -0.08;
          break;

        case "music":
          torso.current.rotation.z =
            Math.sin(cycle * 3.1) * 0.12 * energy * motionScale;

          torso.current.rotation.x =
            Math.sin(cycle * 1.6) * 0.035 * energy * motionScale;
          break;

        case "yoga":
        case "wellness":
          torso.current.rotation.x =
            Math.sin(cycle * 1.1) * 0.055 * motionScale;

          torso.current.rotation.z =
            Math.sin(cycle * 0.8) * 0.025 * motionScale;
          break;

        case "cricket":
        case "football":
        case "basketball":
        case "badminton":
        case "tennis":
          torso.current.rotation.y =
            Math.sin(cycle * 1.8) * 0.13 * energy * motionScale;
          break;

        case "photography":
          torso.current.rotation.x = -0.07;
          break;

        default:
          break;
      }
    }

    /* HEAD */

    if (head.current) {
      head.current.rotation.set(0, 0, 0);

      head.current.rotation.y =
        Math.sin(t * 0.7) * 0.045 * motionScale;

      head.current.rotation.x =
        Math.sin(t * 1.2) * 0.02 * motionScale;

      if (seated) {
        head.current.rotation.x =
          0.1 + Math.sin(cycle * 1.6) * 0.035 * motionScale;
      }

      if (kind === "music") {
        head.current.rotation.x =
          Math.sin(cycle * 3.1) * 0.11 * energy * motionScale;

        head.current.rotation.z =
          Math.sin(cycle * 1.55) * 0.08 * energy * motionScale;
      } else if (kind === "coding") {
        head.current.rotation.x =
          0.09 + Math.sin(cycle * 2.5) * 0.025 * motionScale;
      } else if (kind === "reading") {
        head.current.rotation.x =
          0.18 + Math.sin(cycle * 1.3) * 0.035 * motionScale;
      } else if (kind === "writing" || kind === "jee") {
        head.current.rotation.x =
          0.13 + Math.sin(cycle * 2.2) * 0.025 * motionScale;
      } else if (kind === "photography") {
        head.current.rotation.x = -0.07;
      } else if (moving) {
        head.current.rotation.x = -0.04;
      } else if (kind === "yoga" || kind === "wellness") {
        head.current.rotation.x =
          Math.sin(cycle * 0.8) * 0.035 * motionScale;
      }
    }

    /* ARMS */

    if (leftArm.current && rightArm.current) {
      const left = leftArm.current;
      const right = rightArm.current;

      left.rotation.set(0, 0, 0);
      right.rotation.set(0, 0, 0);

      if (seated) {
        left.rotation.x = -1.02;
        right.rotation.x = -1.02;

        left.rotation.z = -0.08;
        right.rotation.z = 0.08;
      }

      switch (kind) {
        case "coding":
          left.rotation.x =
            -1.12 + Math.sin(cycle * 9) * 0.19 * energy * motionScale;

          right.rotation.x =
            -1.12 + Math.cos(cycle * 9) * 0.19 * energy * motionScale;

          left.rotation.z = -0.08;
          right.rotation.z = 0.08;
          break;

        case "studying":
        case "reading":
          left.rotation.x =
            -0.82 + Math.sin(cycle * 1.5) * 0.06 * motionScale;

          right.rotation.x =
            -0.9 + Math.sin(cycle * 2.2) * 0.12 * energy * motionScale;
          break;

        case "writing":
        case "drawing":
        case "jee":
          left.rotation.x = -0.92;

          right.rotation.x =
            -1.05 + Math.sin(cycle * 5) * 0.2 * energy * motionScale;

          right.rotation.z =
            0.12 + Math.sin(cycle * 3) * 0.09 * energy * motionScale;
          break;

        case "medical":
          left.rotation.x = -0.9;

          right.rotation.x =
            -0.88 + Math.sin(cycle * 2.5) * 0.12 * energy * motionScale;
          break;

        case "language":
          left.rotation.x = -0.95;

          right.rotation.x =
            -1 + Math.sin(cycle * 3.5) * 0.15 * energy * motionScale;
          break;

        case "running":
        case "walking": {
          const swing =
            step *
            (kind === "running" ? 1.05 : 0.5) *
            energy *
            motionScale;

          left.rotation.x = swing;
          right.rotation.x = -swing;

          left.rotation.z = -0.1;
          right.rotation.z = 0.1;
          break;
        }

        case "cycling":
          left.rotation.x = -1.25;
          right.rotation.x = -1.25;

          left.rotation.z = -0.12;
          right.rotation.z = 0.12;
          break;

        case "fitness": {
          const curl = Math.sin(cycle * 2.8);

          left.rotation.x =
            -0.25 - Math.max(0, curl) * 1.05 * energy * motionScale;

          right.rotation.x =
            -0.25 -
            Math.max(0, -curl) * 1.05 * energy * motionScale;
          break;
        }

        case "yoga":
        case "wellness": {
          const raise =
            Math.sin(cycle * 1.1) * 0.25 * motionScale;

          left.rotation.z = -0.85 - raise;
          right.rotation.z = 0.85 + raise;

          left.rotation.x = -0.12;
          right.rotation.x = -0.12;
          break;
        }

        case "cooking":
          left.rotation.x = -0.58;

          right.rotation.x =
            -0.78 + Math.sin(cycle * 4) * 0.48 * energy * motionScale;

          right.rotation.z = 0.1;
          break;

        case "gardening":
          left.rotation.x = -0.42;

          right.rotation.x =
            -0.95 + Math.sin(cycle * 2.5) * 0.34 * energy * motionScale;

          right.rotation.z = 0.12;
          break;

        case "music":
          left.rotation.x =
            -0.92 + Math.sin(cycle * 5.2) * 0.32 * energy * motionScale;

          right.rotation.x =
            -0.92 + Math.cos(cycle * 5.2) * 0.32 * energy * motionScale;

          left.rotation.z =
            -0.12 + Math.sin(cycle * 2.6) * 0.12 * energy * motionScale;

          right.rotation.z =
            0.12 + Math.cos(cycle * 2.6) * 0.12 * energy * motionScale;
          break;

        case "cleaning":
          left.rotation.x = -0.38;

          right.rotation.x =
            -0.8 + Math.sin(cycle * 4.5) * 0.65 * energy * motionScale;

          right.rotation.z = 0.18;
          break;

        case "photography":
          left.rotation.x = -0.9;
          right.rotation.x = -0.9;

          left.rotation.z = -0.12;
          right.rotation.z = 0.12;
          break;

        case "cricket":
          left.rotation.x =
            -0.9 + Math.sin(cycle * 1.8) * 0.15 * energy * motionScale;

          right.rotation.x =
            -1.05 + Math.sin(cycle * 2.2) * 0.75 * energy * motionScale;

          right.rotation.z = 0.3;
          break;

        case "football":
          left.rotation.x =
            -0.25 + Math.sin(cycle * 2.2) * 0.32 * energy * motionScale;

          right.rotation.x =
            -0.25 - Math.sin(cycle * 2.2) * 0.32 * energy * motionScale;

          left.rotation.z = -0.35;
          right.rotation.z = 0.35;
          break;

        case "basketball":
          left.rotation.x = -0.25;

          right.rotation.x =
            -0.55 +
            Math.abs(Math.sin(cycle * 4)) * 0.8 * energy * motionScale;

          right.rotation.z = 0.18;
          break;

        case "badminton":
        case "tennis":
          left.rotation.x = -0.35;

          right.rotation.x =
            -0.65 + Math.sin(cycle * 3) * 0.85 * energy * motionScale;

          right.rotation.z =
            0.32 + Math.sin(cycle * 3) * 0.18 * energy * motionScale;
          break;

        default:
          break;
      }
    }

    /* FOREARMS */

    if (leftForearm.current && rightForearm.current) {
      leftForearm.current.rotation.set(0, 0, 0);
      rightForearm.current.rotation.set(0, 0, 0);

      if (kind === "coding") {
        leftForearm.current.rotation.x =
          -0.2 + Math.sin(cycle * 9) * 0.24 * energy * motionScale;

        rightForearm.current.rotation.x =
          -0.2 + Math.cos(cycle * 9) * 0.24 * energy * motionScale;
      }

      if (["writing", "drawing", "jee"].includes(kind)) {
        rightForearm.current.rotation.x =
          -0.2 + Math.sin(cycle * 5) * 0.3 * energy * motionScale;

        rightForearm.current.rotation.z =
          Math.sin(cycle * 4) * 0.1 * energy * motionScale;
      }

      if (["cooking", "cleaning", "gardening"].includes(kind)) {
        rightForearm.current.rotation.x =
          Math.sin(cycle * 4) * 0.42 * energy * motionScale;

        rightForearm.current.rotation.z =
          Math.sin(cycle * 4) * 0.15 * energy * motionScale;
      }

      if (kind === "music") {
        leftForearm.current.rotation.x =
          Math.sin(cycle * 5.2) * 0.5 * energy * motionScale;

        rightForearm.current.rotation.x =
          Math.cos(cycle * 5.2) * 0.5 * energy * motionScale;
      }

      if (["cricket", "badminton", "tennis"].includes(kind)) {
        rightForearm.current.rotation.x =
          Math.sin(cycle * 3) * 0.48 * energy * motionScale;
      }

      if (kind === "basketball") {
        rightForearm.current.rotation.x =
          Math.abs(Math.sin(cycle * 4)) * 0.42 * energy * motionScale;
      }

      if (kind === "football") {
        rightForearm.current.rotation.x =
          Math.sin(cycle * 2.2) * 0.2 * energy * motionScale;
      }

      if (kind === "fitness") {
        leftForearm.current.rotation.x =
          Math.sin(cycle * 2.8) * 0.35 * energy * motionScale;

        rightForearm.current.rotation.x =
          Math.sin(cycle * 2.8 + Math.PI) * 0.35 * energy * motionScale;
      }
    }

    /* LEGS */

    if (leftLeg.current && rightLeg.current) {
      if (seated) {
        leftLeg.current.rotation.x = -1.18;
        rightLeg.current.rotation.x = -1.18;
      } else if (kind === "running") {
        leftLeg.current.rotation.x = step * 1.05 * energy * motionScale;
        rightLeg.current.rotation.x = -step * 1.05 * energy * motionScale;
      } else if (kind === "walking") {
        leftLeg.current.rotation.x = step * 0.5 * energy * motionScale;
        rightLeg.current.rotation.x = -step * 0.5 * energy * motionScale;
      } else if (kind === "cycling") {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 3.5) * 1.05 * energy * motionScale;

        rightLeg.current.rotation.x =
          -Math.sin(cycle * 3.5) * 1.05 * energy * motionScale;
      } else if (kind === "football") {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 2.5) * 0.2 * energy * motionScale;

        rightLeg.current.rotation.x =
          Math.max(0, Math.sin(cycle * 2.5)) * 1.05 * energy * motionScale;
      } else if (kind === "basketball") {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 3.5) * 0.16 * energy * motionScale;

        rightLeg.current.rotation.x =
          -Math.sin(cycle * 3.5) * 0.16 * energy * motionScale;
      } else if (kind === "fitness") {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 2.8) * 0.12 * energy * motionScale;

        rightLeg.current.rotation.x =
          -Math.sin(cycle * 2.8) * 0.12 * energy * motionScale;
      } else if (
        ["cricket", "badminton", "tennis"].includes(kind)
      ) {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 2.5) * 0.16 * energy * motionScale;

        rightLeg.current.rotation.x =
          -Math.sin(cycle * 2.5) * 0.16 * energy * motionScale;
      } else {
        leftLeg.current.rotation.x =
          Math.sin(cycle * 1.5) * 0.035 * motionScale;

        rightLeg.current.rotation.x =
          -Math.sin(cycle * 1.5) * 0.035 * motionScale;
      }
    }
  });

  const skin = "#e8b6a3";

  return (
    <group ref={root}>
      {/* SEATED CHAIR */}

      {seated && (
        <group position={[0, 0, -0.42]}>
          <Box
            position={[0, 0.63, 0]}
            scale={[0.88, 0.15, 0.72]}
            color="#493044"
          />

          <Box
            position={[0, 1.08, -0.25]}
            scale={[0.84, 0.9, 0.15]}
            color="#57364e"
          />

          <Box
            position={[0, 0.3, 0]}
            scale={[0.1, 0.58, 0.1]}
            color="#8b687c"
          />

          <Box
            position={[0, 0.04, 0]}
            scale={[0.75, 0.06, 0.55]}
            color="#8b687c"
          />
        </group>
      )}

      {/* BODY */}

      <group ref={torso}>
        <mesh
          position={[0, 1.18, 0]}
          scale={
            gender === "female"
              ? [0.42, 0.58, 0.29]
              : [0.53, 0.59, 0.31]
          }
        >
          <sphereGeometry args={[1, 20, 20]} />
          <meshStandardMaterial
            color={hoodieColor}
            roughness={0.9}
          />
        </mesh>

        <mesh position={[0, 1.57, -0.15]}>
          <sphereGeometry args={[0.33, 16, 16]} />
          <meshStandardMaterial color={hoodieColor} />
        </mesh>

        <mesh
          position={[0, 0.98, 0.27]}
          scale={[0.25, 0.13, 0.035]}
        >
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#24131f" />
        </mesh>

        <group ref={head}>
          <CharacterHead
            gender={gender}
            hairColor={hairColor}
          />
        </group>

        {/* LEFT ARM */}

        <group ref={leftArm} position={[-0.43, 1.45, 0]}>
          <mesh position={[0, -0.27, 0]}>
            <capsuleGeometry args={[0.12, 0.38, 5, 10]} />
            <meshStandardMaterial color={hoodieColor} />
          </mesh>

          <group ref={leftForearm} position={[0, -0.48, 0]}>
            <mesh position={[0, -0.12, 0.02]}>
              <capsuleGeometry args={[0.09, 0.22, 5, 8]} />
              <meshStandardMaterial color={hoodieColor} />
            </mesh>

            <Ball
              position={[0, -0.28, 0.04]}
              radius={0.105}
              color={skin}
            />
          </group>
        </group>

        {/* RIGHT ARM */}

        <group ref={rightArm} position={[0.43, 1.45, 0]}>
          <mesh position={[0, -0.27, 0]}>
            <capsuleGeometry args={[0.12, 0.38, 5, 10]} />
            <meshStandardMaterial color={hoodieColor} />
          </mesh>

          <group ref={rightForearm} position={[0, -0.48, 0]}>
            <mesh position={[0, -0.12, 0.02]}>
              <capsuleGeometry args={[0.09, 0.22, 5, 8]} />
              <meshStandardMaterial color={hoodieColor} />
            </mesh>

            <Ball
              position={[0, -0.28, 0.04]}
              radius={0.105}
              color={skin}
            />
          </group>
        </group>
      </group>

      {/* LOWER BODY */}

      <mesh
        position={[0, 0.55, 0]}
        scale={
          gender === "female"
            ? [0.3, 0.22, 0.25]
            : [0.37, 0.23, 0.27]
        }
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial color="#302b43" />
      </mesh>

      {[-1, 1].map((side) => (
        <group
          key={side}
          ref={side < 0 ? leftLeg : rightLeg}
          position={[side * 0.19, 0.48, 0]}
        >
          <mesh position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.14, 0.45, 5, 10]} />
            <meshStandardMaterial color="#302b43" />
          </mesh>

          <mesh
            position={[0, -0.52, 0.1]}
            scale={[0.18, 0.1, 0.29]}
          >
            <sphereGeometry args={[1, 14, 14]} />
            <meshStandardMaterial color="#e8dce0" />
          </mesh>
        </group>
      ))}

      <ActivityProp kind={kind} />

      <AnimatedActivityDetails
        kind={kind}
        active={active}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

/* =========================================================
   ENVIRONMENTS
========================================================= */

function DeskEnvironment({ kind }) {
  return (
    <group>
      <Box
        position={[0, 0.82, 0.95]}
        scale={[3.25, 0.13, 1.1]}
        color="#39222e"
      />

      {[-1.25, 1.25].map((x) => (
        <Box
          key={x}
          position={[x, 0.4, 0.95]}
          scale={[0.12, 0.78, 0.12]}
          color="#281721"
        />
      ))}

      {kind === "coding" && (
        <group position={[0, 1.65, -0.7]}>
          <Box
            position={[0, 0, 0]}
            scale={[1.5, 1, 0.1]}
            color="#25384d"
          />

          <mesh position={[0, 0, 0.055]}>
            <planeGeometry args={[1.36, 0.86]} />
            <meshBasicMaterial color="#0b1b2b" />
          </mesh>

          {Array.from({ length: 7 }).map((_, index) => (
            <Box
              key={index}
              position={[
                -0.3 + (index % 2) * 0.12,
                0.32 - index * 0.11,
                0.07,
              ]}
              scale={[
                0.5 + (index % 3) * 0.12,
                0.018,
                0.006,
              ]}
              color={index % 2 ? "#7ac7ff" : "#ff8ca5"}
            />
          ))}
        </group>
      )}

      {[
        "studying",
        "reading",
        "jee",
        "medical",
        "language",
      ].includes(kind) && (
        <group position={[-1.1, 1.1, -0.55]}>
          {[-0.3, 0, 0.3].map((x, index) => (
            <Box
              key={x}
              position={[x, 0.2, 0]}
              scale={[0.27, 0.42, 0.32]}
              color={["#82516d", "#456b91", "#9b754f"][index]}
            />
          ))}

          <Box
            position={[0, -0.12, 0]}
            scale={[1.1, 0.08, 0.38]}
            color="#5e3b4d"
          />
        </group>
      )}

      {kind === "medical" && (
        <group position={[1.1, 1.25, -0.45]}>
          <Ball position={[0, 0, 0]} radius={0.3} color="#d7fff1" />

          <Rod
            position={[0, -0.4, 0]}
            radius={0.12}
            height={0.35}
            color="#55bda9"
          />
        </group>
      )}

      {kind === "jee" && (
        <group position={[1, 1.3, -0.5]}>
          <mesh>
            <torusGeometry args={[0.35, 0.025, 8, 28]} />
            <meshBasicMaterial color="#7aa9ff" />
          </mesh>

          <mesh rotation={[Math.PI / 2, 0.3, 0]}>
            <torusGeometry args={[0.25, 0.018, 8, 28]} />
            <meshBasicMaterial color="#ffbd78" />
          </mesh>

          <Ball position={[0, 0, 0]} radius={0.08} color="#fff0b4" />
        </group>
      )}

      {kind === "drawing" && (
        <group position={[1, 1.1, -0.5]}>
          <Box
            position={[0, 0, 0]}
            scale={[0.7, 0.9, 0.08]}
            color="#d7c5b9"
          />

          <Box
            position={[0, 0, 0.05]}
            scale={[0.58, 0.76, 0.01]}
            color="#eee1d6"
          />

          <Ball
            position={[-0.15, 0.12, 0.08]}
            radius={0.13}
            color="#d6a0ff"
          />

          <Ball
            position={[0.15, -0.15, 0.08]}
            radius={0.11}
            color="#ff956f"
          />
        </group>
      )}
    </group>
  );
}

function FitnessEnvironment() {
  return (
    <group>
      <Box
        position={[0, 1.25, -0.4]}
        scale={[3, 0.08, 0.08]}
        color="#806d83"
      />

      {[-1.25, 1.25].map((x) => (
        <Box
          key={x}
          position={[x, 1.2, -0.4]}
          scale={[0.1, 2, 0.1]}
          color="#6e5b72"
        />
      ))}

      {[-0.9, 0.9].map((x) => (
        <group key={x} position={[x, 0.5, -0.3]}>
          <Rod
            position={[0, 0, 0]}
            radius={0.07}
            height={0.5}
            color="#c1a6ba"
            rotation={[0, 0, Math.PI / 2]}
          />

          <Rod
            position={[-0.3, 0, 0]}
            radius={0.16}
            height={0.12}
            color="#403342"
          />

          <Rod
            position={[0.3, 0, 0]}
            radius={0.16}
            height={0.12}
            color="#403342"
          />
        </group>
      ))}
    </group>
  );
}

function SportsEnvironment({ kind }) {
  const green = ["cricket", "football"].includes(kind);

  return (
    <group>
      <Box
        position={[0, 0.02, -0.15]}
        scale={[4.4, 0.05, 4.4]}
        color={green ? "#28533d" : "#3c465d"}
      />

      <mesh
        position={[0, 0.06, -0.15]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.25, 1.28, 32]} />
        <meshBasicMaterial color="#e8e5df" />
      </mesh>

      {kind === "cricket" && (
        <group position={[-1.1, 0.35, -0.45]}>
          {[-0.12, 0, 0.12].map((x) => (
            <Rod
              key={x}
              position={[x, 0, 0]}
              radius={0.025}
              height={0.7}
              color="#e4d6b9"
            />
          ))}
        </group>
      )}

      {["badminton", "tennis"].includes(kind) && (
        <>
          <Box
            position={[0, 0.85, -0.65]}
            scale={[3.4, 0.025, 0.025]}
            color="#e9e7e4"
          />

          <Box
            position={[-1.7, 0.45, -0.65]}
            scale={[0.035, 0.9, 0.035]}
            color="#d8d0d2"
          />

          <Box
            position={[1.7, 0.45, -0.65]}
            scale={[0.035, 0.9, 0.035]}
            color="#d8d0d2"
          />
        </>
      )}

      {kind === "football" && (
        <Box
          position={[0, 0.55, -1.7]}
          scale={[2.1, 1.1, 0.08]}
          color="#d9e8d9"
        />
      )}

      {kind === "basketball" && (
        <group position={[1.3, 1.3, -1.2]}>
          <Rod
            position={[0, -0.4, 0]}
            radius={0.045}
            height={1.7}
            color="#d6c6ad"
          />

          <Box
            position={[0, 0.55, 0]}
            scale={[0.8, 0.55, 0.06]}
            color="#d8d5ce"
          />

          <mesh position={[0, 0.2, 0.04]}>
            <torusGeometry args={[0.19, 0.018, 8, 20]} />
            <meshStandardMaterial color="#ed8c43" />
          </mesh>
        </group>
      )}
    </group>
  );
}

function NatureEnvironment({ kind }) {
  return (
    <group>
      {[-2, -1.5, 1.5, 2].map((x, index) => (
        <group
          key={x}
          position={[x, 0, -0.7 - (index % 2) * 0.3]}
        >
          <Rod
            position={[0, 0.85, 0]}
            radius={0.09}
            height={1.7}
            color="#604238"
          />

          <Ball
            position={[0, 1.85, 0]}
            radius={0.58}
            color={index % 2 ? "#315b4c" : "#3e7155"}
          />
        </group>
      ))}

      <Box
        position={[0, 0.035, 0]}
        scale={[2.8, 0.03, 5]}
        color="#493a40"
      />

      {kind === "cycling" && (
        <group position={[0, 0.6, -0.2]}>
          {[-0.85, 0.85].map((x) => (
            <mesh
              key={x}
              position={[x, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <torusGeometry args={[0.38, 0.035, 8, 24]} />
              <meshStandardMaterial color="#24202a" />
            </mesh>
          ))}

          <Box
            position={[0, 0.25, 0]}
            scale={[1.35, 0.035, 0.035]}
            color="#b7a1b0"
          />

          <Box
            position={[0, 0.42, 0]}
            scale={[0.08, 0.3, 0.08]}
            color="#b7a1b0"
          />
        </group>
      )}
    </group>
  );
}

function CreativeEnvironment({ kind, accent }) {
  return (
    <group>
      {kind === "cooking" && (
        <>
          <Box
            position={[0, 0.72, -0.4]}
            scale={[3.4, 0.14, 1.1]}
            color="#624238"
          />

          <Rod
            position={[0.65, 0.95, -0.4]}
            radius={0.34}
            height={0.22}
            color="#9e8d87"
          />

          <mesh position={[0.65, 1.1, -0.4]}>
            <torusGeometry args={[0.3, 0.025, 8, 20]} />
            <meshStandardMaterial color="#d5c6b8" />
          </mesh>
        </>
      )}

      {kind === "gardening" &&
        [-1.2, 1.2].map((x) => (
          <group key={x} position={[x, 0.1, -0.4]}>
            <Rod
              position={[0, 0.18, 0]}
              radius={0.21}
              height={0.36}
              color="#a65d50"
            />

            <Ball
              position={[0, 0.55, 0]}
              radius={0.35}
              color="#4c9b68"
            />
          </group>
        ))}

      {kind === "music" &&
        [-1.2, 1.2].map((x) => (
          <group key={x} position={[x, 0.85, -0.4]}>
            <Box
              position={[0, 0, 0]}
              scale={[0.45, 0.85, 0.28]}
              color="#252333"
            />

            <Rod
              position={[0, -0.12, 0.16]}
              radius={0.14}
              height={0.06}
              color="#8c6b94"
            />
          </group>
        ))}

      {kind === "cleaning" && (
        <group position={[1.1, 0.8, -0.2]}>
          <Box
            position={[0, 0.6, 0]}
            scale={[0.7, 0.8, 0.08]}
            color="#5b4657"
          />

          <Box
            position={[0, 0.15, 0.1]}
            scale={[0.9, 0.04, 0.3]}
            color="#9b7c8d"
          />
        </group>
      )}

      {kind === "photography" && (
        <group position={[1, 1.25, -0.4]}>
          <Box
            position={[0, 0, 0]}
            scale={[0.65, 0.45, 0.22]}
            color="#282532"
          />

          <Ball
            position={[0, 0, 0.14]}
            radius={0.16}
            color="#80b6d9"
          />

          <Rod
            position={[0, -0.4, 0]}
            radius={0.035}
            height={0.65}
            color="#9e8c9d"
          />
        </group>
      )}

      <mesh position={[0, 1.5, -2]}>
        <torusGeometry args={[0.55, 0.025, 8, 28]} />

        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0.7}
        />
      </mesh>
    </group>
  );
}

function CalmEnvironment({ accent }) {
  return (
    <group>
      <Box
        position={[0, 0.04, 0]}
        scale={[2.8, 0.05, 2.1]}
        color="#57405d"
      />

      <mesh position={[0, 0.12, -1.2]}>
        <torusGeometry args={[0.5, 0.025, 8, 28]} />
        <meshBasicMaterial color={accent} />
      </mesh>

      {[-1.5, 1.5].map((x) => (
        <group key={x} position={[x, 0.5, -0.6]}>
          <Rod
            position={[0, 0, 0]}
            radius={0.09}
            height={1}
            color="#604238"
          />

          <Ball
            position={[0, 0.7, 0]}
            radius={0.36}
            color="#46745a"
          />
        </group>
      ))}
    </group>
  );
}

function GeneralEnvironment({ accent }) {
  return (
    <group>
      <Box
        position={[0, 0.04, -0.2]}
        scale={[3.5, 0.05, 3.5]}
        color="#302033"
      />

      {[-1.4, 1.4].map((x) => (
        <group key={x} position={[x, 0.5, -0.5]}>
          <Rod
            position={[0, 0, 0]}
            radius={0.07}
            height={1}
            color="#76566b"
          />

          <Ball
            position={[0, 0.65, 0]}
            radius={0.3}
            color={accent}
          />
        </group>
      ))}

      <mesh position={[0, 1.55, -1.6]}>
        <torusGeometry args={[0.7, 0.025, 8, 28]} />
        <meshBasicMaterial color={accent} />
      </mesh>
    </group>
  );
}

function Environment({ scene }) {
  const { kind, accent } = scene;

  const deskKinds = [
    "coding",
    "studying",
    "medical",
    "jee",
    "reading",
    "writing",
    "drawing",
    "language",
  ];

  const sportsKinds = [
    "cricket",
    "football",
    "basketball",
    "badminton",
    "tennis",
  ];

  const creativeKinds = [
    "cooking",
    "gardening",
    "music",
    "cleaning",
    "photography",
  ];

  return (
    <group>
      {deskKinds.includes(kind) && (
        <DeskEnvironment kind={kind} />
      )}

      {kind === "fitness" && <FitnessEnvironment />}

      {["running", "walking", "cycling"].includes(kind) && (
        <NatureEnvironment kind={kind} />
      )}

      {sportsKinds.includes(kind) && (
        <SportsEnvironment kind={kind} />
      )}

      {creativeKinds.includes(kind) && (
        <CreativeEnvironment kind={kind} accent={accent} />
      )}

      {["yoga", "wellness"].includes(kind) && (
        <CalmEnvironment accent={accent} />
      )}

      {kind === "general" && (
        <GeneralEnvironment accent={accent} />
      )}

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.025, 0]}
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />

        <meshStandardMaterial
          color="#160b12"
          roughness={0.95}
        />
      </mesh>

      <mesh position={[0, 2.2, -2.6]}>
        <planeGeometry args={[12, 6]} />

        <meshBasicMaterial
          color={kind === "medical" ? "#123a36" : "#25101d"}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

/* =========================================================
   CINEMATIC CAMERA
========================================================= */

function CinematicCamera({ active, reducedMotion, kind }) {
  const cameraRef = useRef();

  useFrame((state) => {
    const camera = cameraRef.current;
    if (!camera) return;

    const t = state.clock.elapsedTime;
    const movement = reducedMotion ? 0.15 : 1;

    // Subtle breathing camera movement.
    const targetX =
      Math.sin(t * 0.22) * 0.06 * movement;

    const targetY =
      2.5 +
      Math.sin(t * 0.35) * 0.035 * movement;

    const targetZ =
      kind === "running" || kind === "cycling"
        ? 7.65
        : 7.4;

    camera.position.x +=
      (targetX - camera.position.x) * 0.025;

    camera.position.y +=
      (targetY - camera.position.y) * 0.025;

    camera.position.z +=
      (targetZ - camera.position.z) * 0.025;

    // Active sessions get a slightly tighter cinematic frame.
    const targetFov = active ? 34 : 35;

    camera.fov += (targetFov - camera.fov) * 0.025;
    camera.updateProjectionMatrix();

    camera.lookAt(0, 1.15, 0);
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      position={[0, 2.5, 7.4]}
      fov={35}
    />
  );
}

/* =========================================================
   COMPLETE 3D SCENE
========================================================= */

function CharacterScene({
  scene,
  character,
  active,
  reducedMotion,
  completed,
}) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{
        position: [0, 2.5, 7.4],
        fov: 35,
      }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{
        width: "100%",
        height: "100%",
        background: "transparent",
      }}
    >
      <CinematicCamera
        active={active}
        reducedMotion={reducedMotion}
        kind={scene.kind}
      />

      <ambientLight intensity={1.25} color="#f4dce8" />

      <directionalLight
        position={[-3, 5, 5]}
        intensity={1.8}
        color="#ffd5dc"
      />

      <pointLight
        position={[2, 3, 1]}
        intensity={1.1}
        color={scene.accent}
        distance={8}
      />

      <pointLight
        position={[-3, 1.5, -2]}
        intensity={0.65}
        color="#9b70c9"
        distance={7}
      />

      <Environment scene={scene} />

      <CharacterRig
        gender={character.gender}
        hairColor={character.hair}
        hoodieColor={character.hoodie}
        kind={scene.kind}
        active={active}
        reducedMotion={reducedMotion}
        completed={completed}
      />

      <ContactShadows
        position={[0, 0.015, 0]}
        opacity={0.28}
        scale={5}
        blur={2}
        far={3}
        resolution={128}
      />
    </Canvas>
  );
}

/* =========================================================
   TIMER COMPLETION
========================================================= */

function TrackerTimerWithCompletion({
  trackerId,
  onCompleted,
}) {
  const { completeDate } = useCompletions(trackerId);

  useEffect(() => {
    const handleTimerCompleted = async (event) => {
      if (event.detail?.trackerId !== trackerId) return;

      try {
        const result = await completeDate(toDateKey(today()));

        if (result?.error) throw result.error;

        onCompleted?.();

        toast.success(
          "Tracker completed! Keep that momentum going."
        );
      } catch (error) {
        console.error("Failed to complete tracker:", error);

        toast.error(
          "Could not save your completion. Please try again."
        );
      }
    };

    window.addEventListener(
      "daynix-timer-completed",
      handleTimerCompleted
    );

    return () => {
      window.removeEventListener(
        "daynix-timer-completed",
        handleTimerCompleted
      );
    };
  }, [trackerId, completeDate, onCompleted]);

  return <TrackTimer trackerId={trackerId} />;
}

/* =========================================================
   CHARACTER CUSTOMIZATION PANEL
========================================================= */

function CustomizationPanel({
  character,
  onChange,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-medium text-white/75 transition hover:bg-white/[0.09]"
      >
        <span>✦</span>

        Customize character

        <span className="text-white/40">
          {open ? "−" : "+"}
        </span>
      </button>

      {open && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute right-0 top-12 z-30 w-[260px] rounded-2xl border border-white/10 bg-[#160b12]/95 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="mb-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
              Character
            </p>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  value: "male",
                  label: "Male",
                  symbol: "♂",
                },
                {
                  value: "female",
                  label: "Female",
                  symbol: "♀",
                },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChange("gender", item.value)}
                  className={`rounded-xl border px-3 py-2.5 text-sm transition ${
                    character.gender === item.value
                      ? "border-[#ff7897]/60 bg-[#ff7897]/15 text-white"
                      : "border-white/10 bg-white/[0.035] text-white/55 hover:bg-white/[0.08]"
                  }`}
                >
                  <span className="mr-1.5">
                    {item.symbol}
                  </span>

                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
              Hair color
            </p>

            <div className="flex gap-3">
              {HAIR_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  title={color.name}
                  onClick={() => onChange("hair", color.value)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    character.hair === color.value
                      ? "scale-110 border-white"
                      : "border-white/15 hover:scale-110"
                  }`}
                  style={{
                    backgroundColor: color.value,
                  }}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">
              Hoodie color
            </p>

            <div className="flex gap-3">
              {HOODIE_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  title={color.name}
                  onClick={() => onChange("hoodie", color.value)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    character.hoodie === color.value
                      ? "scale-110 border-white"
                      : "border-white/15 hover:scale-110"
                  }`}
                  style={{
                    backgroundColor: color.value,
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/* =========================================================
   MAIN TRACKER WORKSPACE
========================================================= */

export function TrackerWorkspace({ tracker, stats }) {
  const shouldReduceMotion = useReducedMotion();

  const [character, setCharacter] = useState(loadCharacter);
  const [sessionActive, setSessionActive] = useState(false);
  const [completed, setCompleted] = useState(false);

  const scene = useMemo(
    () => detectScene(tracker),
    [
      tracker?.name,
      tracker?.description,
      tracker?.category,
    ]
  );

  const updateCharacter = useCallback((key, value) => {
    setCharacter((current) => {
      const next = {
        ...current,
        [key]: value,
      };

      try {
        const storageKeys = {
          gender: "daynix_character_gender",
          hair: "daynix_character_hair",
          hoodie: "daynix_character_hoodie",
        };

        localStorage.setItem(storageKeys[key], value);
      } catch (error) {
        console.warn(
          "Could not save character settings:",
          error
        );
      }

      return next;
    });
  }, []);

  const handleCompleted = useCallback(() => {
    setCompleted(true);
    setSessionActive(false);
  }, []);

  // Reset session display when switching trackers.
  useEffect(() => {
    setCompleted(false);
    setSessionActive(false);
  }, [tracker?.id]);

  // Listen to the existing timer/session events.
  useEffect(() => {
    const handleStart = () => {
      setSessionActive(true);
      setCompleted(false);
    };

    const handlePause = () => {
      setSessionActive(false);
    };

    window.addEventListener(
      "daynix-study-start",
      handleStart
    );

    window.addEventListener(
      "daynix-study-pause",
      handlePause
    );

    return () => {
      window.removeEventListener(
        "daynix-study-start",
        handleStart
      );

      window.removeEventListener(
        "daynix-study-pause",
        handlePause
      );
    };
  }, []);

  const isAnimating = sessionActive && !completed;

  const currentStreak =
    stats?.currentStreak ?? stats?.current ?? 0;

  const bestStreak =
    stats?.longestStreak ?? stats?.best ?? 0;

  const completionRate =
    stats?.completionRate ?? 0;

  return (
    <div className="space-y-5">
      {/* TRACKER HEADER */}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em]"
              style={{
                color: scene.accent,
                borderColor: `${scene.accent}45`,
                backgroundColor: `${scene.accent}12`,
              }}
            >
              {scene.activity}
            </span>
          </div>

          <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {tracker?.name || "Your tracker"}
          </h2>

          {tracker?.description && (
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-white/45">
              {tracker.description}
            </p>
          )}
        </div>

        <CustomizationPanel
          character={character}
          onChange={updateCharacter}
        />
      </div>

      {/* 3D ACTIVITY WORLD */}

      <div
        className="relative isolate h-[340px] overflow-hidden rounded-[26px] border border-white/[0.09] sm:h-[410px] lg:h-[450px]"
        style={{
          background: `
            radial-gradient(
              ellipse at 50% 40%,
              ${scene.accent}24 0%,
              transparent 48%
            ),
            radial-gradient(
              ellipse at 20% 100%,
              #4c182e 0%,
              transparent 45%
            ),
            linear-gradient(
              145deg,
              #1c0b17 0%,
              #10070e 48%,
              #0a0104 100%
            )
          `,
        }}
      >
        {/* SCENE TITLE */}

        <div className="pointer-events-none absolute left-5 top-5 z-10 max-w-[65%]">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.2em]"
            style={{ color: scene.accent }}
          >
            DAYNIX WORLD
          </p>

          <h3 className="mt-1 text-lg font-semibold text-white sm:text-xl">
            {scene.title}
          </h3>

          <p className="mt-1 text-xs text-white/45 sm:text-sm">
            {scene.subtitle}
          </p>
        </div>

        {/* SESSION STATUS */}

        <div className="pointer-events-none absolute right-5 top-5 z-10">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-2 backdrop-blur-md">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                completed
                  ? "bg-emerald-400"
                  : sessionActive
                    ? "animate-pulse bg-emerald-400"
                    : "bg-white/35"
              }`}
            />

            <span className="text-[10px] font-medium text-white/70">
              {completed
                ? "Completed"
                : sessionActive
                  ? "Session active"
                  : "Waiting to begin"}
            </span>
          </div>
        </div>

        {/* 3D CANVAS */}

        <div className="absolute inset-0">
          <CharacterScene
            scene={scene}
            character={character}
            active={isAnimating}
            reducedMotion={Boolean(shouldReduceMotion)}
            completed={completed}
          />
        </div>

        {/* BOTTOM GRADIENT */}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#0a0104]/90 to-transparent" />

        {/* CHARACTER STATUS */}

        <div className="pointer-events-none absolute bottom-4 left-5 z-10 flex items-center gap-2">
          <span className="text-[10px] text-white/40">
            {character.gender === "female"
              ? "Female character"
              : "Male character"}
          </span>

          <span className="text-white/20">•</span>

          <span className="text-[10px] text-white/40">
            {shouldReduceMotion
              ? "Reduced motion"
              : isAnimating
                ? `${scene.activity} in progress`
                : `${scene.activity} idle`}
          </span>
        </div>

        {/* COMPLETION FEEDBACK */}

        {completed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-5 right-5 z-20 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-200 backdrop-blur-md"
          >
            ✦ Session complete
          </motion.div>
        )}
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 sm:p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/40">
            Current streak
          </p>

          <p className="mt-1 text-xl font-semibold text-white sm:text-2xl">
            {currentStreak}

            <span className="ml-1 text-xs font-normal text-white/40">
              days
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 sm:p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/40">
            Best streak
          </p>

          <p className="mt-1 text-xl font-semibold text-white sm:text-2xl">
            {bestStreak}

            <span className="ml-1 text-xs font-normal text-white/40">
              days
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3 sm:p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-white/40">
            Completion
          </p>

          <p className="mt-1 text-xl font-semibold text-white sm:text-2xl">
            {Math.round(completionRate)}%
          </p>
        </div>
      </div>

      {/* TIMER */}

      <div className="rounded-2xl border border-white/[0.08] bg-[#10070e]/70 p-3 sm:p-4">
        <TrackerTimerWithCompletion
          trackerId={tracker?.id}
          onCompleted={handleCompleted}
        />
      </div>
    </div>
  );
}

export default TrackerWorkspace;
