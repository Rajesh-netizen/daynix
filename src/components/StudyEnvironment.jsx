
import { useEffect, useState } from "react";
import {
  Code2,
  BookOpen,
  PenLine,
  Brain,
  GraduationCap,
} from "lucide-react";

import "./StudyEnvironment.css";

const STUDY_SCENES = {
  coding: {
    label: "DEVELOPER MODE",
    title: "Build something great.",
    subtitle: "Think logically. Write clean code. Keep learning.",
    icon: Code2,
    className: "study-coding",
    symbols: ["{ }", "</>", "01", "JS", "⚡"],
  },

  reading: {
    label: "READING MODE",
    title: "Explore new ideas.",
    subtitle: "Every page brings a new perspective.",
    icon: BookOpen,
    className: "study-reading",
    symbols: ["📖", "✦", "A+", "❝", "📚"],
  },

  writing: {
    label: "WRITING MODE",
    title: "Turn thoughts into ideas.",
    subtitle: "Write, create, and express your knowledge.",
    icon: PenLine,
    className: "study-writing",
    symbols: ["✍️", "Aa", "✦", "📝", "✎"],
  },

  focus: {
    label: "DEEP FOCUS",
    title: "Enter your focus zone.",
    subtitle: "Remove distractions. Give your best.",
    icon: Brain,
    className: "study-focus",
    symbols: ["◉", "✦", "◎", "∞", "◇"],
  },

  general: {
    label: "LEARNING MODE",
    title: "Make learning a habit.",
    subtitle: "Small steps today. Better knowledge tomorrow.",
    icon: GraduationCap,
    className: "study-general",
    symbols: ["📚", "✦", "A+", "💡", "✎"],
  },
};

export default function StudyEnvironment({ variant = "general" }) {
  const [running, setRunning] = useState(false);

  const scene = STUDY_SCENES[variant] || STUDY_SCENES.general;
  const SceneIcon = scene.icon;

  useEffect(() => {
    const handleStart = () => setRunning(true);
    const handlePause = () => setRunning(false);

    window.addEventListener("daynix-study-start", handleStart);
    window.addEventListener("daynix-study-pause", handlePause);

    return () => {
      window.removeEventListener("daynix-study-start", handleStart);
      window.removeEventListener("daynix-study-pause", handlePause);
    };
  }, []);

  return (
    <section
      className={`study-scene ${scene.className} ${
        running ? "study-active" : "study-paused"
      }`}
    >
      {/* Background atmosphere */}
      <div className="study-atmosphere study-atmosphere-one" />
      <div className="study-atmosphere study-atmosphere-two" />

      {/* Background grid */}
      <div className="study-grid-pattern" />

      {/* Floating particles */}
      <div className="study-particles" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, index) => (
          <span
            key={index}
            style={{
              left: `${(index * 37 + 8) % 100}%`,
              top: `${(index * 23 + 12) % 90}%`,
              animationDelay: `${(index % 7) * 0.6}s`,
              animationDuration: `${5 + (index % 5)}s`,
            }}
          />
        ))}
      </div>

      {/* Floating learning symbols */}
      <div className="study-floating-symbols" aria-hidden="true">
        {scene.symbols.map((symbol, index) => (
          <span
            key={`${symbol}-${index}`}
            className={`study-symbol study-symbol-${index + 1}`}
          >
            {symbol}
          </span>
        ))}
      </div>

      {/* Main animation area */}
      <div className="study-visual-area">

        {/* CODING */}
        {variant === "coding" && (
          <div className="coding-visual">
            <div className="coding-window">
              <div className="coding-window-header">
                <span />
                <span />
                <span />
                <small>daynix.js</small>
              </div>

              <div className="coding-content">
                <div className="code-line">
                  <span className="code-number">01</span>
                  <span className="code-purple">const</span>
                  <span className="code-blue"> focus</span>
                  <span> = </span>
                  <span className="code-green">true</span>
                  <span>;</span>
                </div>

                <div className="code-line">
                  <span className="code-number">02</span>
                  <span className="code-purple">function</span>
                  <span className="code-yellow"> learn</span>
                  <span>() {"{"}</span>
                </div>

                <div className="code-line">
                  <span className="code-number">03</span>
                  <span className="code-indent code-green">
                    return progress++;
                  </span>
                </div>

                <div className="code-line">
                  <span className="code-number">04</span>
                  <span>{"}"}</span>
                  <span className="coding-cursor" />
                </div>
              </div>
            </div>

            <div className="coding-orbit" />
          </div>
        )}

        {/* READING */}
        {variant === "reading" && (
          <div className="reading-visual">
            <div className="reading-book-back" />
            <div className="reading-book">
              <div className="reading-book-page">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="reading-book-cover" />
            </div>
            <div className="reading-page reading-page-one">📄</div>
            <div className="reading-page reading-page-two">📖</div>
            <div className="reading-light" />
          </div>
        )}

        {/* WRITING */}
        {variant === "writing" && (
          <div className="writing-visual">
            <div className="writing-paper">
              <div className="writing-paper-heading" />
              <span />
              <span />
              <span />
              <span />
              <span />
              <div className="writing-ink-line" />
            </div>

            <div className="writing-pen">✒️</div>
            <div className="writing-spark writing-spark-one">✦</div>
            <div className="writing-spark writing-spark-two">✧</div>
          </div>
        )}

        {/* DEEP FOCUS */}
        {variant === "focus" && (
          <div className="focus-visual">
            <div className="focus-ring focus-ring-one" />
            <div className="focus-ring focus-ring-two" />
            <div className="focus-ring focus-ring-three" />

            <div className="focus-core">
              <Brain size={43} strokeWidth={1.4} />
            </div>

            <div className="focus-orbit-dot focus-dot-one" />
            <div className="focus-orbit-dot focus-dot-two" />
            <div className="focus-orbit-dot focus-dot-three" />
          </div>
        )}

        {/* GENERAL STUDY */}
        {variant === "general" && (
          <div className="general-study-visual">
            <div className="general-book general-book-back">📚</div>
            <div className="general-book general-book-front">📖</div>
            <div className="general-bulb">💡</div>
            <div className="general-light-ring" />
            <div className="general-star general-star-one">✦</div>
            <div className="general-star general-star-two">✧</div>
          </div>
        )}
      </div>

      {/* Study title and status */}
      <div className="study-scene-content">
        <span className="study-scene-label">
          <span className="study-status-dot" />
          {scene.label}
        </span>

        <h3>{scene.title}</h3>
        <p>{scene.subtitle}</p>

        <div className="study-running-status">
          <SceneIcon size={14} />

          <span>
            {running ? "Deep focus in progress" : "Ready when you are"}
          </span>
        </div>
      </div>

      {/* Bottom progress decoration */}
      <div className="study-scene-footer">
        <span>STAY CONSISTENT</span>

        <div className="study-footer-track">
          <span />
        </div>

        <span>KEEP LEARNING</span>
      </div>

      {/* Paused indicator */}
      {!running && (
        <div className="study-paused-indicator">
          PAUSED
        </div>
      )}
    </section>
  );
}
