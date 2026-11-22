
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Timer,
  Clock,
  AlarmClock,
  Play,
  Pause,
  RotateCcw,
  Bell,
  CheckCircle2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { toast } from "react-toastify";
import { useApp } from "../context/AppContext";
import "./TrackTimer.css";

const PRESETS = [5, 10, 15, 25, 30, 45, 60, 90];

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export default function TrackTimer() {
  const { timeFormat, setTimeFormat } = useApp();

  const [mode, setMode] = useState("countdown");

  // Countdown state
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [remaining, setRemaining] = useState(25 * 60 * 1000);
  const [countdownRunning, setCountdownRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Stopwatch state
  const [elapsed, setElapsed] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  // Clock state
  const [now, setNow] = useState(new Date());

  // Clock alarm
  const [alarmTime, setAlarmTime] = useState("07:00");
  const [clockAlarmEnabled, setClockAlarmEnabled] = useState(false);

  // Sound
  const [alarmPlaying, setAlarmPlaying] = useState(false);

  // Refs keep both timers independent.
  const countdownRunningRef = useRef(false);
  const stopwatchRunningRef = useRef(false);

  const countdownEndRef = useRef(0);
  const stopwatchStartRef = useRef(0);

  const remainingRef = useRef(25 * 60 * 1000);
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const lastAlarmMinuteRef = useRef("");

  const audioContextRef = useRef(null);
  const alarmTimeoutRef = useRef(null);
  const audioNodesRef = useRef([]);

  // ------------------------------------------
  // Audio
  // ------------------------------------------

  const getAudioContext = useCallback(() => {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContextClass();
    }

    return audioContextRef.current;
  }, []);

  const unlockAudio = useCallback(() => {
    try {
      const context = getAudioContext();

      if (context?.state === "suspended") {
        context.resume().catch(() => {});
      }
    } catch (error) {
      console.warn("Audio initialization failed:", error);
    }
  }, [getAudioContext]);

  const stopAlarm = useCallback(() => {
    if (alarmTimeoutRef.current) {
      clearTimeout(alarmTimeoutRef.current);
      alarmTimeoutRef.current = null;
    }

    audioNodesRef.current.forEach((node) => {
      try {
        if (node.stop) node.stop();
        node.disconnect();
      } catch {
        // Node may already have stopped.
      }
    });

    audioNodesRef.current = [];
    setAlarmPlaying(false);
  }, []);

  const playAlarm = useCallback(async () => {
    stopAlarm();

    try {
      const context = getAudioContext();
      if (!context) return;

      if (context.state === "suspended") {
        await context.resume();
      }

      const master = context.createGain();
      master.gain.value = 0.3;
      master.connect(context.destination);

      const startAt = context.currentTime + 0.05;

      // Three groups of three short beeps.
      for (let group = 0; group < 3; group++) {
        for (let beep = 0; beep < 3; beep++) {
          const start = startAt + group * 1.2 + beep * 0.25;

          const oscillator = context.createOscillator();
          const gain = context.createGain();

          oscillator.type = "sine";
          oscillator.frequency.value = 880;

          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(0.4, start + 0.025);
          gain.gain.setValueAtTime(0.4, start + 0.14);
          gain.gain.linearRampToValueAtTime(0, start + 0.2);

          oscillator.connect(gain);
          gain.connect(master);

          oscillator.start(start);
          oscillator.stop(start + 0.22);

          audioNodesRef.current.push(oscillator, gain);
        }
      }

      audioNodesRef.current.push(master);
      setAlarmPlaying(true);

      alarmTimeoutRef.current = setTimeout(stopAlarm, 4500);
    } catch (error) {
      console.warn("Unable to play alarm:", error);
      toast.error("Unable to play alarm. Check your browser audio settings.");
    }
  }, [getAudioContext, stopAlarm]);

  // ------------------------------------------
  // Notifications
  // ------------------------------------------

  const requestNotificationPermission = useCallback(async () => {
    if (!("Notification" in window)) return;

    if (Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        // Notifications are optional.
      }
    }
  }, []);

  const sendNotification = useCallback((title, body) => {
    if (
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(title, {
          body,
          icon: "/favicon.ico",
        });
      } catch {
        // Browser notification unavailable.
      }
    }
  }, []);

  // ------------------------------------------
  // Synchronize study scene with active timers
  // ------------------------------------------

  const syncEnvironment = useCallback(() => {
    const active =
      countdownRunningRef.current ||
      stopwatchRunningRef.current;

    window.dispatchEvent(
      new Event(active ? "daynix-study-start" : "daynix-study-pause")
    );
  }, []);

  // ------------------------------------------
  // Countdown completion
  // ------------------------------------------

  const finishCountdown = useCallback(() => {
    if (completedRef.current) return;

    completedRef.current = true;
    countdownRunningRef.current = false;

    remainingRef.current = 0;

    setRemaining(0);
    setCountdownRunning(false);
    setCompleted(true);

    playAlarm();

    toast.success("Focus session completed! Great work.", {
      position: "top-center",
      autoClose: 5000,
    });

    sendNotification(
      "DAYNIX Timer Completed",
      "Your countdown is complete. Take a short break!"
    );

    syncEnvironment();
  }, [playAlarm, sendNotification, syncEnvironment]);

  // ------------------------------------------
  // Independent timer engine
  // ------------------------------------------

  const updateTimers = useCallback(() => {
    const currentTime = Date.now();

    if (countdownRunningRef.current) {
      const nextRemaining = Math.max(
        0,
        countdownEndRef.current - currentTime
      );

      remainingRef.current = nextRemaining;
      setRemaining(nextRemaining);

      if (nextRemaining <= 0) {
        finishCountdown();
      }
    }

    if (stopwatchRunningRef.current) {
      const nextElapsed =
        elapsedRef.current +
        (currentTime - stopwatchStartRef.current);

      setElapsed(nextElapsed);
    }
  }, [finishCountdown]);

  useEffect(() => {
    const interval = setInterval(updateTimers, 200);

    const handleVisibility = () => {
      if (!document.hidden) updateTimers();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", updateTimers);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", updateTimers);
    };
  }, [updateTimers]);

  // ------------------------------------------
  // Live clock
  // ------------------------------------------

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formattedClock = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: timeFormat === "12",
  });

  // ------------------------------------------
  // Clock alarm
  // ------------------------------------------

  useEffect(() => {
    if (!clockAlarmEnabled) return;

    const checkClockAlarm = () => {
      const current = new Date();

      const currentTime =
        `${String(current.getHours()).padStart(2, "0")}:` +
        `${String(current.getMinutes()).padStart(2, "0")}`;

      const minuteKey =
        `${current.getFullYear()}-${current.getMonth()}-${current.getDate()}-${currentTime}`;

      if (
        currentTime === alarmTime &&
        lastAlarmMinuteRef.current !== minuteKey
      ) {
        lastAlarmMinuteRef.current = minuteKey;
        setClockAlarmEnabled(false);

        playAlarm();

        toast.success("Your DAYNIX alarm is ringing!", {
          position: "top-center",
          autoClose: 5000,
        });

        sendNotification(
          "DAYNIX Clock Alarm",
          "Your scheduled alarm has arrived."
        );
      }
    };

    checkClockAlarm();

    const interval = setInterval(checkClockAlarm, 1000);

    return () => clearInterval(interval);
  }, [
    alarmTime,
    clockAlarmEnabled,
    playAlarm,
    sendNotification,
  ]);

  // ------------------------------------------
  // Start countdown
  // ------------------------------------------

  const startCountdown = () => {
    if (countdownRunningRef.current) return;

    if (remainingRef.current <= 0) {
      toast.warning("Choose a duration or reset the countdown first.");
      return;
    }

    unlockAudio();
    stopAlarm();

    completedRef.current = false;
    setCompleted(false);

    countdownEndRef.current =
      Date.now() + remainingRef.current;

    countdownRunningRef.current = true;
    setCountdownRunning(true);

    requestNotificationPermission();
    syncEnvironment();
  };

  // ------------------------------------------
  // Start stopwatch
  // ------------------------------------------

  const startStopwatch = () => {
    if (stopwatchRunningRef.current) return;

    unlockAudio();

    stopwatchStartRef.current = Date.now();

    stopwatchRunningRef.current = true;
    setStopwatchRunning(true);

    requestNotificationPermission();
    syncEnvironment();
  };

  // ------------------------------------------
  // Start selected timer
  // ------------------------------------------

  const startSelected = () => {
    if (mode === "countdown") startCountdown();
    if (mode === "stopwatch") startStopwatch();
  };

  // ------------------------------------------
  // Pause selected timer only
  // ------------------------------------------

  const pauseSelected = () => {
    const currentTime = Date.now();

    if (mode === "countdown" && countdownRunningRef.current) {
      const nextRemaining = Math.max(
        0,
        countdownEndRef.current - currentTime
      );

      countdownRunningRef.current = false;

      remainingRef.current = nextRemaining;

      setRemaining(nextRemaining);
      setCountdownRunning(false);
    }

    if (mode === "stopwatch" && stopwatchRunningRef.current) {
      elapsedRef.current +=
        currentTime - stopwatchStartRef.current;

      stopwatchRunningRef.current = false;

      setElapsed(elapsedRef.current);
      setStopwatchRunning(false);
    }

    syncEnvironment();
  };

  // ------------------------------------------
  // Reset selected timer only
  // ------------------------------------------

  const resetSelected = () => {
    if (mode === "countdown") {
      countdownRunningRef.current = false;

      const newDuration = selectedMinutes * 60 * 1000;

      remainingRef.current = newDuration;
      countdownEndRef.current = 0;

      setRemaining(newDuration);
      setCountdownRunning(false);

      completedRef.current = false;
      setCompleted(false);

      stopAlarm();
    }

    if (mode === "stopwatch") {
      stopwatchRunningRef.current = false;

      elapsedRef.current = 0;
      stopwatchStartRef.current = 0;

      setElapsed(0);
      setStopwatchRunning(false);
    }

    syncEnvironment();
  };

  // ------------------------------------------
  // Apply custom duration AND START countdown
  // ------------------------------------------

  const applyDuration = (value) => {
    const minutes = Number(value);

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 600
    ) {
      toast.error("Enter a valid duration between 1 and 600 minutes.");
      return;
    }

    if (countdownRunningRef.current) {
      toast.warning("Pause the countdown before changing its duration.");
      return;
    }

    setSelectedMinutes(minutes);
    setCustomMinutes(String(minutes));

    const duration = minutes * 60 * 1000;

    remainingRef.current = duration;
    setRemaining(duration);

    completedRef.current = false;
    setCompleted(false);

    // Automatically start after applying.
    setMode("countdown");

    unlockAudio();
    stopAlarm();

    countdownEndRef.current = Date.now() + duration;

    countdownRunningRef.current = true;
    setCountdownRunning(true);

    requestNotificationPermission();
    syncEnvironment();

    toast.success(`${minutes}-minute countdown started!`, {
      position: "bottom-right",
      autoClose: 2000,
    });
  };

  // ------------------------------------------
  // Select preset duration
  // ------------------------------------------

  const selectPreset = (minutes) => {
    if (countdownRunningRef.current) {
      toast.warning("Pause the countdown before changing duration.");
      return;
    }

    setSelectedMinutes(minutes);
    setCustomMinutes(String(minutes));

    const duration = minutes * 60 * 1000;

    remainingRef.current = duration;
    setRemaining(duration);

    completedRef.current = false;
    setCompleted(false);

    setMode("countdown");
    stopAlarm();
  };

  // ------------------------------------------
  // Mode switching does not stop timers
  // ------------------------------------------

  const changeMode = (nextMode) => {
    setMode(nextMode);
    syncEnvironment();
  };

  // ------------------------------------------
  // Cleanup
  // ------------------------------------------

  useEffect(() => {
    return () => {
      if (alarmTimeoutRef.current) {
        clearTimeout(alarmTimeoutRef.current);
      }

      audioNodesRef.current.forEach((node) => {
        try {
          if (node.stop) node.stop();
          node.disconnect();
        } catch {
          // Already stopped.
        }
      });

      if (audioContextRef.current) {
        audioContextRef.current.close().catch(() => {});
      }

      window.dispatchEvent(new Event("daynix-study-pause"));
    };
  }, []);

  // ------------------------------------------
  // Display calculations
  // ------------------------------------------

  const currentRunning =
    mode === "countdown"
      ? countdownRunning
      : mode === "stopwatch"
        ? stopwatchRunning
        : false;

  const displayTime =
    mode === "countdown"
      ? formatDuration(remaining)
      : mode === "stopwatch"
        ? formatDuration(elapsed)
        : formattedClock;

  const progress =
    mode === "countdown"
      ? ((selectedMinutes * 60 * 1000 - remaining) /
          (selectedMinutes * 60 * 1000)) * 100
      : mode === "stopwatch"
        ? Math.min((elapsed / 3600000) * 100, 100)
        : 0;

  const anyTimerRunning = countdownRunning || stopwatchRunning;

  return (
    <section className="focus-timer-card">
      {/* Header */}
      <div className="focus-timer-header">
        <div>
          <h3>Focus Timer</h3>
          <p>Make every minute count.</p>
        </div>

        <div className="timer-live-status">
          <span className={anyTimerRunning ? "live-dot active" : "live-dot"} />
          {countdownRunning && stopwatchRunning
            ? "2 timers running"
            : countdownRunning
              ? "Countdown running"
              : stopwatchRunning
                ? "Stopwatch running"
                : "Ready"}
        </div>
      </div>

      {/* Mode tabs */}
      <div className="timer-mode-tabs">
        <button
          type="button"
          className={mode === "countdown" ? "selected" : ""}
          onClick={() => changeMode("countdown")}
        >
          <Timer size={17} />
          Timer
        </button>

        <button
          type="button"
          className={mode === "stopwatch" ? "selected" : ""}
          onClick={() => changeMode("stopwatch")}
        >
          <AlarmClock size={17} />
          Stopwatch
        </button>

        <button
          type="button"
          className={mode === "clock" ? "selected" : ""}
          onClick={() => changeMode("clock")}
        >
          <Clock size={17} />
          Clock
        </button>
      </div>

      {/* Countdown settings */}
      {mode === "countdown" && (
        <div className="timer-settings">
          <p className="timer-section-label">Choose duration</p>

          <div className="timer-presets">
            {PRESETS.map((minutes) => (
              <button
                type="button"
                key={minutes}
                disabled={countdownRunning}
                className={selectedMinutes === minutes ? "active" : ""}
                onClick={() => selectPreset(minutes)}
              >
                {minutes} min
              </button>
            ))}
          </div>

          <div className="custom-duration">
            <input
              type="number"
              min="1"
              max="600"
              step="1"
              value={customMinutes}
              disabled={countdownRunning}
              placeholder="Enter minutes"
              aria-label="Custom countdown duration in minutes"
              onChange={(event) => setCustomMinutes(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyDuration(customMinutes);
                }
              }}
            />

            <button
              type="button"
              disabled={countdownRunning}
              onClick={() => applyDuration(customMinutes)}
            >
              Apply & Start
            </button>
          </div>

          <p className="timer-hint">
            Enter a duration and press Enter, or click Apply & Start.
          </p>
        </div>
      )}

      {/* Animated timer display */}
      <div className={`timer-display-area mode-${mode}`}>
        <div className="timer-orbit orbit-one" />
        <div className="timer-orbit orbit-two" />
        <div className="timer-particle particle-one" />
        <div className="timer-particle particle-two" />
        <div className="timer-particle particle-three" />

        <div className="timer-display-content">
          <div className="timer-digits">{displayTime}</div>

          <p>
            {mode === "countdown"
              ? "TIME REMAINING"
              : mode === "stopwatch"
                ? "TIME ELAPSED"
                : now.toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
          </p>
        </div>
      </div>

      {/* Progress */}
      {mode !== "clock" && (
        <div className="timer-progress-area">
          <div className="timer-progress-track">
            <div
              className="timer-progress-fill"
              style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
            />
          </div>

          {mode === "countdown" && completed && (
            <div className="timer-completed">
              <CheckCircle2 size={17} />
              Session completed. Excellent work!
            </div>
          )}
        </div>
      )}

      {/* Timer controls */}
      {mode !== "clock" && (
        <div className="timer-controls">
          <button
            type="button"
            className="timer-main-button"
            onClick={currentRunning ? pauseSelected : startSelected}
          >
            {currentRunning ? (
              <>
                <Pause size={18} />
                Pause
              </>
            ) : (
              <>
                <Play size={18} fill="currentColor" />
                Start
              </>
            )}
          </button>

          <button
            type="button"
            className="timer-reset-button"
            onClick={resetSelected}
            title="Reset current timer"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      )}

      {/* Clock and alarm */}
      {mode === "clock" && (
        <div className="clock-alarm-panel">
          <div className="clock-format-options">
            <span>Time format</span>

            <div>
              <button
                type="button"
                className={timeFormat === "12" ? "active" : ""}
                onClick={() => setTimeFormat("12")}
              >
                12H
              </button>

              <button
                type="button"
                className={timeFormat === "24" ? "active" : ""}
                onClick={() => setTimeFormat("24")}
              >
                24H
              </button>
            </div>
          </div>

          <div className="clock-alarm-divider" />

          <div className="clock-alarm-heading">
            <div>
              <h4>
                <Bell size={17} />
                Set an alarm
              </h4>
              <p>Get a reminder at your chosen time.</p>
            </div>

            <span className={clockAlarmEnabled ? "alarm-status active" : "alarm-status"}>
              {clockAlarmEnabled ? "Enabled" : "Off"}
            </span>
          </div>

          <div className="clock-alarm-controls">
            <input
              type="time"
              value={alarmTime}
              onChange={(event) => setAlarmTime(event.target.value)}
              aria-label="Choose alarm time"
            />

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                requestNotificationPermission();
                setClockAlarmEnabled((previous) => !previous);
                toast.info(
                  clockAlarmEnabled ? "Alarm disabled." : `Alarm set for ${alarmTime}.`
                );
              }}
            >
              {clockAlarmEnabled ? "Turn Off" : "Set Alarm"}
            </button>
          </div>

          {clockAlarmEnabled && (
            <p className="clock-alarm-note">
              <Bell size={13} />
              Your alarm is set for {alarmTime}.
            </p>
          )}
        </div>
      )}

      {/* Stop alarm */}
      {alarmPlaying && (
        <div className="alarm-ringing">
          <div>
            <Volume2 size={17} />
            Alarm is ringing!
          </div>

          <button type="button" onClick={stopAlarm}>
            <VolumeX size={16} />
            Stop
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="timer-footer">
        <span>
          {countdownRunning && stopwatchRunning
            ? "Countdown and stopwatch are both active."
            : "Your timers continue running when you switch modes."}
        </span>
      </div>
    </section>
  );
}
