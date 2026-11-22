
import "./HealthEnvironment.css";

const HEALTH_SCENES = {
  gym: {
    label: "STRENGTH MODE",
    title: "Build your strength.",
    subtitle: "Every rep takes you closer to your goal.",
    emoji: "🏋️",
    className: "health-gym",
    elements: ["🏋️", "💪", "⚡", "✦", "🔥"],
  },

  workout: {
    label: "WORKOUT MODE",
    title: "Move with energy.",
    subtitle: "Show up, move forward, repeat.",
    emoji: "🔥",
    className: "health-workout",
    elements: ["🔥", "⚡", "💥", "✦", "💪"],
  },

  walking: {
    label: "WALKING MODE",
    title: "One step at a time.",
    subtitle: "Small steps create big changes.",
    emoji: "🚶",
    className: "health-walking",
    elements: ["👟", "👣", "🌿", "✦", "☀️"],
  },

  jogging: {
    label: "RUNNING MODE",
    title: "Find your pace.",
    subtitle: "Keep moving. Keep improving.",
    emoji: "🏃",
    className: "health-jogging",
    elements: ["🏃", "⚡", "💨", "✦", "🔥"],
  },

  wellness: {
    label: "WELLNESS MODE",
    title: "Invest in yourself.",
    subtitle: "Your health is your greatest asset.",
    emoji: "❤️",
    className: "health-wellness",
    elements: ["❤️", "🌱", "✨", "💚", "☀️"],
  },
};

export default function HealthEnvironment({ variant = "wellness" }) {
  const scene = HEALTH_SCENES[variant] || HEALTH_SCENES.wellness;

  return (
    <section className={`health-scene ${scene.className}`}>
      <div className="health-scene-glow health-glow-one" />
      <div className="health-scene-glow health-glow-two" />

      {/* Animated background particles */}
      <div className="health-particles" aria-hidden="true">
        {Array.from({ length: 16 }).map((_, index) => (
          <span
            key={index}
            style={{
              left: `${(index * 31 + 7) % 100}%`,
              top: `${(index * 19 + 13) % 85}%`,
              animationDelay: `${(index % 6) * 0.7}s`,
              animationDuration: `${5 + (index % 5)}s`,
            }}
          />
        ))}
      </div>

      {/* Animated theme elements */}
      <div className="health-floating-elements" aria-hidden="true">
        {scene.elements.map((element, index) => (
          <span
            key={`${element}-${index}`}
            className={`health-float health-float-${index + 1}`}
          >
            {element}
          </span>
        ))}
      </div>

      {/* Main visual */}
      <div className="health-main-visual">
        {variant === "gym" && (
          <div className="gym-animation">
            <div className="gym-weight">🏋️</div>
            <div className="gym-energy-ring" />
            <div className="gym-energy-ring second" />
          </div>
        )}

        {variant === "workout" && (
          <div className="workout-animation">
            <div className="workout-fire">🔥</div>
            <div className="workout-pulse" />
            <div className="workout-pulse second" />
          </div>
        )}

        {variant === "walking" && (
          <div className="walking-animation">
            <span>👟</span>
            <span>👣</span>
            <span>👟</span>
          </div>
        )}

        {variant === "jogging" && (
          <div className="jogging-animation">
            <div className="jogging-runner">🏃</div>
            <div className="jogging-speed-lines">
              <span />
              <span />
              <span />
            </div>
          </div>
        )}

        {variant === "wellness" && (
          <div className="wellness-animation">
            <div className="wellness-heart">❤️</div>
            <div className="wellness-heart-ring" />
            <div className="wellness-heart-ring second" />
          </div>
        )}
      </div>

      {/* Scene information */}
      <div className="health-scene-content">
        <span className="health-scene-label">
          <span className="health-label-dot" />
          {scene.label}
        </span>

        <h3>{scene.title}</h3>
        <p>{scene.subtitle}</p>
      </div>

      {/* Bottom visual indicator */}
      <div className="health-scene-footer">
        <span>YOUR JOURNEY</span>
        <div className="health-footer-line">
          <span />
        </div>
        <span>KEEP GOING</span>
      </div>
    </section>
  );
}
