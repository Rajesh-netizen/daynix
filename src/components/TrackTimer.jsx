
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
  Maximize2,
  Minimize2,
  Music2,
} from "lucide-react";
import { toast } from "react-toastify";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { enablePushNotifications } from "../lib/pushNotifications";
import "./TrackTimer.css";

const PRESETS = [5, 10, 15, 25, 30, 45, 60, 90];

const RINGTONES = [
  { id: "classic", name: "Classic", description: "Traditional repeating alarm" },
  { id: "digital", name: "Digital", description: "Electronic beeping pattern" },
  { id: "gentle", name: "Gentle", description: "Soft, gradual alert" },
  { id: "urgent", name: "Urgent", description: "Fast attention-grabbing tone" },
  { id: "bell", name: "Bell", description: "Repeating bell-style sound" },
  { id: "pulse", name: "Pulse", description: "Deep rhythmic alarm" },
];

// Each note: frequency, duration in seconds, waveform.
const RINGTONE_PATTERNS = {
  classic: [
    [880, 0.22, "sine"],
    [660, 0.22, "sine"],
    [880, 0.22, "sine"],
    [660, 0.22, "sine"],
  ],
  digital: [
    [1046, 0.12, "square"],
    [0, 0.08, "square"],
    [1318, 0.12, "square"],
    [0, 0.08, "square"],
    [1567, 0.18, "square"],
  ],
  gentle: [
    [523, 0.45, "sine"],
    [659, 0.45, "sine"],
    [784, 0.65, "sine"],
  ],
  urgent: [
    [1200, 0.12, "square"],
    [0, 0.07, "square"],
    [1200, 0.12, "square"],
    [0, 0.07, "square"],
    [1500, 0.16, "square"],
  ],
  bell: [
    [784, 0.32, "sine"],
    [1046, 0.48, "sine"],
    [784, 0.32, "sine"],
    [1046, 0.48, "sine"],
  ],
  pulse: [
    [220, 0.28, "triangle"],
    [330, 0.28, "triangle"],
    [220, 0.28, "triangle"],
    [330, 0.28, "triangle"],
  ],
};

// Shared alarm engine.
// It lives outside React so normal component unmounting does not
// automatically terminate a currently ringing alarm.
let sharedAudioContext = null;
let sharedAlarmTimeout = null;
let sharedAlarmNodes = [];
let sharedAlarmActive = false;

function getSharedAudioContext() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!sharedAudioContext || sharedAudioContext.state === "closed") {
    sharedAudioContext = new AudioContextClass();
  }

  return sharedAudioContext;
}

function stopSharedAlarm() {
  if (sharedAlarmTimeout) {
    clearTimeout(sharedAlarmTimeout);
    sharedAlarmTimeout = null;
  }

  sharedAlarmNodes.forEach((node) => {
    try {
      if (node.stop) node.stop();
      node.disconnect();
    } catch {
      // The sound may already have finished.
    }
  });

  sharedAlarmNodes = [];
  sharedAlarmActive = false;
}

async function startSharedAlarm(soundId, loop = true) {
  stopSharedAlarm();

  const context = getSharedAudioContext();
  if (!context) throw new Error("Audio is not supported by this browser.");

  if (context.state === "suspended") {
    await context.resume();
  }

  const pattern = RINGTONE_PATTERNS[soundId] || RINGTONE_PATTERNS.classic;

  const master = context.createGain();
  master.gain.value = 0.3;
  master.connect(context.destination);

  sharedAlarmActive = true;

  const playCycle = () => {
    if (!sharedAlarmActive) return;

    const nodes = [master];
    let offset = 0;
    const startAt = context.currentTime + 0.04;

    pattern.forEach(([frequency, duration, waveform]) => {
      if (frequency > 0) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(frequency, startAt + offset);

        gain.gain.setValueAtTime(0, startAt + offset);
        gain.gain.linearRampToValueAtTime(
          0.42,
          startAt + offset + 0.025
        );
        gain.gain.setValueAtTime(
          0.42,
          startAt + offset + duration * 0.65
        );
        gain.gain.linearRampToValueAtTime(
          0,
          startAt + offset + duration
        );

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(startAt + offset);
        oscillator.stop(startAt + offset + duration + 0.02);

        nodes.push(oscillator, gain);
      }

      offset += duration + 0.07;
    });

    // Previous cycle has finished; retain only the current cycle's nodes.
    sharedAlarmNodes = nodes;

    if (loop) {
      sharedAlarmTimeout = setTimeout(() => {
        if (sharedAlarmActive) playCycle();
      }, (offset + 0.45) * 1000);
    } else {
      sharedAlarmTimeout = setTimeout(() => {
        stopSharedAlarm();
      }, (offset + 0.1) * 1000);
    }
  };

  playCycle();
}

function formatDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function readSavedTimer(key) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    if (parsed.version !== 1) return null;

    return parsed;
  } catch {
    return null;
  }
}

function writeSavedTimer(key, data) {
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        ...data,
        savedAt: Date.now(),
      })
    );
  } catch (error) {
    console.warn("Unable to save DAYNIX timer:", error);
  }
}

function createTimerSessionId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = [...bytes]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export default function TrackTimer({ trackerId }) {
  const timerCardRef = useRef(null);

  const [isFullscreen, setIsFullscreen] = useState(false);

  const { timeFormat, setTimeFormat } = useApp();
  const { user } = useAuth();

  const storageKey = `daynix:timer:v1:${user?.id || "guest"}`;
  const ringtoneStorageKey = `daynix:alarm-sound:v1:${user?.id || "guest"}`;

  const [mode, setMode] = useState("countdown");

  // Countdown
  const [selectedMinutes, setSelectedMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [remaining, setRemaining] = useState(25 * 60 * 1000);
  const [countdownRunning, setCountdownRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Stopwatch
  const [elapsed, setElapsed] = useState(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  // Clock
  const [now, setNow] = useState(new Date());

  // Clock alarm
  const [alarmTime, setAlarmTime] = useState("07:00");
  const [clockAlarmEnabled, setClockAlarmEnabled] = useState(false);

  // Sound
  const [alarmSound, setAlarmSound] = useState(() => {
    try {
      const saved = localStorage.getItem(ringtoneStorageKey);
      return RINGTONES.some((sound) => sound.id === saved)
        ? saved
        : "classic";
    } catch {
      return "classic";
    }
  });

  const [alarmPlaying, setAlarmPlaying] = useState(sharedAlarmActive);

  // Timer refs
  const countdownRunningRef = useRef(false);
  const stopwatchRunningRef = useRef(false);

  const countdownEndRef = useRef(0);
  const stopwatchStartRef = useRef(0);

  const remainingRef = useRef(25 * 60 * 1000);
  const elapsedRef = useRef(0);
  const completedRef = useRef(false);
  const lastAlarmMinuteRef = useRef("");

  const selectedMinutesRef = useRef(25);
  const customMinutesRef = useRef("25");
  const modeRef = useRef("countdown");

  // Background push session
  const countdownSessionIdRef = useRef(null);

  const restoredRef = useRef(false);

  // Notification setup refs
  const pushSetupCompleteRef = useRef(false);
  const pushSetupInProgressRef = useRef(false);
  const notificationDeniedNoticeRef = useRef(false);

  // ------------------------------------------
  // SAVE TIMER STATE
  // ------------------------------------------

  const saveTimerState = useCallback(
    (overrides = {}) => {
      if (!restoredRef.current) return;

      writeSavedTimer(storageKey, {
        mode: modeRef.current,
        selectedMinutes: selectedMinutesRef.current,
        customMinutes: customMinutesRef.current,
        remaining: remainingRef.current,
        elapsed: elapsedRef.current,
        completed: completedRef.current,
        countdownRunning: false,
        stopwatchRunning: false,
        ...overrides,
      });
    },
    [storageKey]
  );

  // ------------------------------------------
  // SAVE RINGTONE PREFERENCE
  // ------------------------------------------

  useEffect(() => {
    try {
      localStorage.setItem(ringtoneStorageKey, alarmSound);
    } catch (error) {
      console.warn("Unable to save DAYNIX ringtone preference:", error);
    }
  }, [ringtoneStorageKey, alarmSound]);

  // ------------------------------------------
  // RESTORE TIMER STATE
  // ------------------------------------------

  useEffect(() => {
    restoredRef.current = false;

    const saved = readSavedTimer(storageKey);

    countdownRunningRef.current = false;
    stopwatchRunningRef.current = false;
    countdownSessionIdRef.current = null;

    if (saved) {
      const savedMode = [
        "countdown",
        "stopwatch",
        "clock",
      ].includes(saved.mode)
        ? saved.mode
        : "countdown";

      const savedMinutes =
        Number.isInteger(saved.selectedMinutes) &&
        saved.selectedMinutes >= 1 &&
        saved.selectedMinutes <= 600
          ? saved.selectedMinutes
          : 25;

      const savedRemaining = Math.max(
        0,
        Number(saved.remaining) || 0
      );

      const savedElapsed = Math.max(
        0,
        Number(saved.elapsed) || 0
      );

      modeRef.current = savedMode;
      selectedMinutesRef.current = savedMinutes;
      customMinutesRef.current =
        String(saved.customMinutes || savedMinutes);

      remainingRef.current = savedRemaining;
      elapsedRef.current = savedElapsed;
      completedRef.current = Boolean(saved.completed);

      setMode(savedMode);
      setSelectedMinutes(savedMinutes);
      setCustomMinutes(customMinutesRef.current);

      setRemaining(savedRemaining);
      setElapsed(savedElapsed);
      setCompleted(completedRef.current);

      setCountdownRunning(false);
      setStopwatchRunning(false);
    }

    countdownEndRef.current = 0;
    stopwatchStartRef.current = 0;

    restoredRef.current = true;
    saveTimerState();
  }, [storageKey, saveTimerState]);

  // ------------------------------------------
  // REQUEST NOTIFICATION PERMISSION
  // ------------------------------------------

  const requestNotificationPermission = useCallback(() => {
    if (!user?.id) {
      toast.info("Sign in to enable DAYNIX notifications.");
      return Promise.resolve(false);
    }

    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      toast.info(
        "Push notifications are not supported by this browser."
      );

      return Promise.resolve(false);
    }

    if (pushSetupCompleteRef.current) {
      return Promise.resolve(
        Notification.permission === "granted"
      );
    }

    if (pushSetupInProgressRef.current) {
      return Promise.resolve(false);
    }

    if (Notification.permission === "denied") {
      if (!notificationDeniedNoticeRef.current) {
        notificationDeniedNoticeRef.current = true;

        toast.info(
          "Notifications are blocked. Allow them in your browser's site settings.",
          {
            position: "top-center",
            autoClose: 5000,
          }
        );
      }

      return Promise.resolve(false);
    }

    // Request permission immediately from the user's click.
    const permissionPromise =
      Notification.permission === "default"
        ? Notification.requestPermission()
        : Promise.resolve(Notification.permission);

    pushSetupInProgressRef.current = true;

    return permissionPromise
      .then(async (permission) => {
        if (permission !== "granted") {
          if (permission === "denied") {
            notificationDeniedNoticeRef.current = true;

            toast.info(
              "Notifications are blocked. You can enable them later in browser settings.",
              {
                position: "top-center",
                autoClose: 5000,
              }
            );
          }

          return false;
        }

        const result = await enablePushNotifications();

        pushSetupCompleteRef.current = true;

        toast.success(
          result?.message || "DAYNIX notifications enabled!",
          {
            position: "top-center",
            autoClose: 3000,
          }
        );

        return true;
      })
      .catch((error) => {
        console.error(
          "DAYNIX notification setup failed:",
          error
        );

        toast.error(
          error?.message || "Unable to enable notifications.",
          {
            position: "top-center",
            autoClose: 5000,
          }
        );

        return false;
      })
      .finally(() => {
        pushSetupInProgressRef.current = false;
      });
  }, [user?.id]);

  // ------------------------------------------
  // BACKGROUND PUSH SCHEDULING
  // ------------------------------------------

  const scheduleCountdownPush = useCallback(
    async (sessionId, scheduledFor, permissionPromise) => {
      try {
        const pushReady = await permissionPromise;

        if (!pushReady) return;

        if (
          !countdownRunningRef.current ||
          countdownSessionIdRef.current !== sessionId
        ) {
          return;
        }

        const { error } = await supabase.functions.invoke(
          "timer-push",
          {
            body: {
              action: "schedule",
              timer_session_id: sessionId,
              scheduled_for: new Date(scheduledFor).toISOString(),
              title: "DAYNIX Timer Completed",
              body: "Your countdown is complete. Take a short break!",
            },
          }
        );

        if (error) {
          throw error;
        }

        if (
          !countdownRunningRef.current ||
          countdownSessionIdRef.current !== sessionId
        ) {
          await supabase.functions.invoke("timer-push", {
            body: {
              action: "cancel",
              timer_session_id: sessionId,
            },
          });
        } else {
          console.log(
            "DAYNIX background notification scheduled:",
            sessionId
          );
        }
      } catch (error) {
        console.error(
          "Unable to schedule DAYNIX background notification:",
          error
        );

        toast.error(
          "Timer started, but its background notification could not be scheduled.",
          {
            position: "top-center",
            autoClose: 5000,
          }
        );
      }
    },
    []
  );

  const cancelCountdownPush = useCallback(
    async (sessionId) => {
      if (!sessionId) return;

      try {
        const { error } = await supabase.functions.invoke(
          "timer-push",
          {
            body: {
              action: "cancel",
              timer_session_id: sessionId,
            },
          }
        );

        if (error) {
          throw error;
        }

        console.log(
          "DAYNIX background notification cancelled:",
          sessionId
        );
      } catch (error) {
        console.error(
          "Unable to cancel DAYNIX background notification:",
          error
        );
      }
    },
    []
  );

  // ------------------------------------------
  // FULLSCREEN
  // ------------------------------------------

  useEffect(() => {
    const syncFullscreenState = () => {
      setIsFullscreen(
        document.fullscreenElement === timerCardRef.current
      );
    };

    document.addEventListener(
      "fullscreenchange",
      syncFullscreenState
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        syncFullscreenState
      );
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === timerCardRef.current) {
        await document.exitFullscreen();
        return;
      }

      if (timerCardRef.current?.requestFullscreen) {
        await timerCardRef.current.requestFullscreen();
      } else {
        toast.info("Fullscreen is not supported by this browser.");
      }
    } catch (error) {
      console.warn("Unable to toggle timer fullscreen:", error);
      toast.error("Could not open fullscreen. Please try again.");
    }
  };

  // ------------------------------------------
  // AUDIO
  // ------------------------------------------

  const getAudioContext = useCallback(() => {
    return getSharedAudioContext();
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
    stopSharedAlarm();
    setAlarmPlaying(false);
  }, []);

  const playAlarm = useCallback(
    async (preview = false) => {
      try {
        await startSharedAlarm(alarmSound, !preview);
        setAlarmPlaying(true);

        if (preview) {
          toast.info(`Previewing ${RINGTONES.find((item) => item.id === alarmSound)?.name || "alarm"} ringtone.`, {
            position: "bottom-right",
            autoClose: 2000,
          });

          // Preview plays one pattern only, then stops.
          const previewDuration =
            (RINGTONE_PATTERNS[alarmSound] || RINGTONE_PATTERNS.classic)
              .reduce((total, note) => total + note[1] + 0.07, 0);

          window.setTimeout(() => {
            if (!sharedAlarmActive) {
              setAlarmPlaying(false);
            } else {
              stopSharedAlarm();
              setAlarmPlaying(false);
            }
          }, (previewDuration + 0.25) * 1000);
        }
      } catch (error) {
        console.warn("Unable to play alarm:", error);

        toast.error(
          "Unable to play alarm. Check your browser audio settings."
        );
      }
    },
    [alarmSound]
  );

  // ------------------------------------------
  // NOTIFICATIONS
  // ------------------------------------------

  const sendNotification = useCallback(async (title, body) => {
    if (
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return;
    }

    try {
      const registration = await navigator.serviceWorker.ready;

      await registration.showNotification(title, {
        body,
        icon: "/logo.png",
        badge: "/logo.png",
        tag: "daynix-timer",
      });
    } catch (error) {
      console.warn(
        "Unable to display DAYNIX notification:",
        error
      );
    }
  }, []);

  // ------------------------------------------
  // STUDY ENVIRONMENT
  // ------------------------------------------

  const syncEnvironment = useCallback(() => {
    const active =
      countdownRunningRef.current ||
      stopwatchRunningRef.current;

    window.dispatchEvent(
      new Event(
        active
          ? "daynix-study-start"
          : "daynix-study-pause"
      )
    );
  }, []);

  // ------------------------------------------
  // COUNTDOWN COMPLETION
  // ------------------------------------------

  const finishCountdown = useCallback(() => {
    if (completedRef.current) return;

    completedRef.current = true;
    countdownRunningRef.current = false;

    // Leave the server schedule active for background delivery.
    countdownSessionIdRef.current = null;

    remainingRef.current = 0;

    setRemaining(0);
    setCountdownRunning(false);
    setCompleted(true);

    saveTimerState({
      remaining: 0,
      completed: true,
    });

    // Notify the matching tracker that its countdown reached zero.
    window.dispatchEvent(
      new CustomEvent("daynix-timer-completed", {
        detail: {
          trackerId,
          completedAt: Date.now(),
        },
      })
    );

    // The ringtone continues until the user presses Stop.
    void playAlarm();

    toast.success("Focus session completed! Great work.", {
      position: "top-center",
      autoClose: 5000,
    });

    syncEnvironment();
  }, [
    playAlarm,
    syncEnvironment,
    saveTimerState,
    trackerId,
  ]);

  // ------------------------------------------
  // TIMER ENGINE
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
    const interval = setInterval(() => {
      updateTimers();

      if (countdownRunningRef.current) {
        saveTimerState({
          remaining: Math.max(
            0,
            countdownEndRef.current - Date.now()
          ),
        });
      }

      if (stopwatchRunningRef.current) {
        saveTimerState({
          elapsed:
            elapsedRef.current +
            (Date.now() - stopwatchStartRef.current),
        });
      }
    }, 1000);

    const handleVisibility = () => {
      if (!document.hidden) {
        updateTimers();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    window.addEventListener("focus", updateTimers);

    return () => {
      clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

      window.removeEventListener("focus", updateTimers);
    };
  }, [updateTimers, saveTimerState]);

  // ------------------------------------------
  // LIVE CLOCK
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
  // CLOCK ALARM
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

        void playAlarm();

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
  // START COUNTDOWN
  // ------------------------------------------

  const startCountdown = () => {
    if (countdownRunningRef.current) return;

    // If the user entered a new duration but did not press
    // Apply & Start, use that duration when Start is clicked.
    //
    // If the input still matches the selected duration, preserve
    // remainingRef so a paused countdown resumes where it stopped.
    const enteredValue = String(customMinutesRef.current).trim();

    const hasUnappliedDuration =
      enteredValue !== String(selectedMinutesRef.current);

    if (hasUnappliedDuration) {
      const enteredMinutes = Number(enteredValue);

      if (
        !Number.isInteger(enteredMinutes) ||
        enteredMinutes < 1 ||
        enteredMinutes > 600
      ) {
        toast.error(
          "Enter a valid duration between 1 and 600 minutes."
        );
        return;
      }

      const newDuration = enteredMinutes * 60 * 1000;

      selectedMinutesRef.current = enteredMinutes;
      customMinutesRef.current = String(enteredMinutes);

      setSelectedMinutes(enteredMinutes);
      setCustomMinutes(String(enteredMinutes));

      remainingRef.current = newDuration;
      setRemaining(newDuration);

      completedRef.current = false;
      setCompleted(false);
    }

    if (remainingRef.current <= 0) {
      toast.warning(
        "Choose a duration or reset the countdown first."
      );
      return;
    }

    const permissionPromise = requestNotificationPermission();

    unlockAudio();
    stopAlarm();

    completedRef.current = false;
    setCompleted(false);

    const sessionId = createTimerSessionId();

    countdownSessionIdRef.current = sessionId;

    countdownEndRef.current =
      Date.now() + remainingRef.current;

    countdownRunningRef.current = true;
    setCountdownRunning(true);

    saveTimerState({
      remaining: remainingRef.current,
      completed: false,
    });

    scheduleCountdownPush(
      sessionId,
      countdownEndRef.current,
      permissionPromise
    );

    syncEnvironment();
  };

  // ------------------------------------------
  // START STOPWATCH
  // ------------------------------------------

  const startStopwatch = () => {
    if (stopwatchRunningRef.current) return;

    requestNotificationPermission();

    unlockAudio();

    stopwatchStartRef.current = Date.now();

    stopwatchRunningRef.current = true;
    setStopwatchRunning(true);

    saveTimerState();
    syncEnvironment();
  };

  // ------------------------------------------
  // START SELECTED TIMER
  // ------------------------------------------

  const startSelected = () => {
    if (mode === "countdown") startCountdown();
    if (mode === "stopwatch") startStopwatch();
  };

  // ------------------------------------------
  // PAUSE SELECTED TIMER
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

      const sessionId = countdownSessionIdRef.current;
      countdownSessionIdRef.current = null;

      cancelCountdownPush(sessionId);
    }

    if (mode === "stopwatch" && stopwatchRunningRef.current) {
      elapsedRef.current +=
        currentTime - stopwatchStartRef.current;

      stopwatchRunningRef.current = false;

      setElapsed(elapsedRef.current);
      setStopwatchRunning(false);
    }

    saveTimerState();
    syncEnvironment();
  };

  // ------------------------------------------
  // RESET SELECTED TIMER
  // ------------------------------------------

  const resetSelected = () => {
    if (mode === "countdown") {
      countdownRunningRef.current = false;

      const sessionId = countdownSessionIdRef.current;
      countdownSessionIdRef.current = null;

      cancelCountdownPush(sessionId);

      const newDuration =
        selectedMinutes * 60 * 1000;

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

    saveTimerState();
    syncEnvironment();
  };

  // ------------------------------------------
  // APPLY CUSTOM DURATION AND START
  // ------------------------------------------

  const applyDuration = (value) => {
    const minutes = Number(value);

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 600
    ) {
      toast.error(
        "Enter a valid duration between 1 and 600 minutes."
      );
      return;
    }

    if (countdownRunningRef.current) {
      toast.warning(
        "Pause the countdown before changing its duration."
      );
      return;
    }

    const permissionPromise = requestNotificationPermission();

    selectedMinutesRef.current = minutes;
    customMinutesRef.current = String(minutes);
    modeRef.current = "countdown";

    setSelectedMinutes(minutes);
    setCustomMinutes(String(minutes));

    const duration = minutes * 60 * 1000;

    remainingRef.current = duration;
    setRemaining(duration);

    completedRef.current = false;
    setCompleted(false);

    setMode("countdown");

    unlockAudio();
    stopAlarm();

    const sessionId = createTimerSessionId();

    countdownSessionIdRef.current = sessionId;

    countdownEndRef.current = Date.now() + duration;

    countdownRunningRef.current = true;
    setCountdownRunning(true);

    saveTimerState({
      remaining: duration,
      completed: false,
    });

    scheduleCountdownPush(
      sessionId,
      countdownEndRef.current,
      permissionPromise
    );

    syncEnvironment();

    toast.success(`${minutes}-minute countdown started!`, {
      position: "bottom-right",
      autoClose: 2000,
    });
  };

  // ------------------------------------------
  // SELECT PRESET
  // ------------------------------------------

  const selectPreset = (minutes) => {
    if (countdownRunningRef.current) {
      toast.warning(
        "Pause the countdown before changing duration."
      );
      return;
    }

    selectedMinutesRef.current = minutes;
    customMinutesRef.current = String(minutes);
    modeRef.current = "countdown";

    setSelectedMinutes(minutes);
    setCustomMinutes(String(minutes));

    const duration = minutes * 60 * 1000;

    remainingRef.current = duration;
    setRemaining(duration);

    completedRef.current = false;
    setCompleted(false);

    setMode("countdown");
    stopAlarm();

    saveTimerState({
      remaining: duration,
      completed: false,
    });
  };

  // ------------------------------------------
  // MODE SWITCHING
  // ------------------------------------------

  const changeMode = (nextMode) => {
    modeRef.current = nextMode;
    setMode(nextMode);

    saveTimerState();
    syncEnvironment();
  };

  // ------------------------------------------
  // AUTOMATIC PAUSE WHEN TRACKER UNMOUNTS
  // ------------------------------------------

  useEffect(() => {
    return () => {
      const currentTime = Date.now();

      if (countdownRunningRef.current) {
        remainingRef.current = Math.max(
          0,
          countdownEndRef.current - currentTime
        );
      }

      if (stopwatchRunningRef.current) {
        elapsedRef.current +=
          currentTime - stopwatchStartRef.current;
      }

      countdownRunningRef.current = false;
      stopwatchRunningRef.current = false;

      const sessionId = countdownSessionIdRef.current;
      countdownSessionIdRef.current = null;

      if (sessionId) {
        void cancelCountdownPush(sessionId);
      }

      saveTimerState({
        remaining: remainingRef.current,
        elapsed: elapsedRef.current,
        completed: completedRef.current,
        countdownRunning: false,
        stopwatchRunning: false,
      });

      // Intentionally do not stop the shared alarm here.
      // It keeps ringing through normal component unmounting.

      window.dispatchEvent(
        new Event("daynix-study-pause")
      );
    };
  }, [saveTimerState, cancelCountdownPush]);

  // ------------------------------------------
  // DISPLAY CALCULATIONS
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

  const anyTimerRunning =
    countdownRunning || stopwatchRunning;

  // ------------------------------------------
  // UI
  // ------------------------------------------

  return (
    <section
      ref={timerCardRef}
      className={`focus-timer-card${isFullscreen ? " timer-fullscreen-mode" : ""}`}
      style={
        isFullscreen
          ? {
              position: "fixed",
              inset: 0,
              zIndex: 9999,
              width: "100vw",
              height: "100vh",
              minHeight: "100vh",
              maxWidth: "none",
              margin: 0,
              overflowY: "auto",
              borderRadius: 0,
              padding: "clamp(16px, 4vw, 40px)",
              background: "#0a0104",
            }
          : undefined
      }
    >
      {/* Header */}
      <div className="focus-timer-header">
        <div>
          <h3>Focus Timer</h3>
          <p>Make every minute count.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="timer-live-status">
            <span
              className={
                anyTimerRunning
                  ? "live-dot active"
                  : "live-dot"
              }
            />

            {countdownRunning && stopwatchRunning
              ? "2 timers running"
              : countdownRunning
                ? "Countdown running"
                : stopwatchRunning
                  ? "Stopwatch running"
                  : "Ready"}
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/65 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            title={
              isFullscreen
                ? "Exit fullscreen"
                : "Open fullscreen"
            }
            aria-label={
              isFullscreen
                ? "Exit timer fullscreen"
                : "Open timer fullscreen"
            }
          >
            {isFullscreen ? (
              <Minimize2 size={17} />
            ) : (
              <Maximize2 size={17} />
            )}
          </button>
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
          <p className="timer-section-label">
            Choose duration
          </p>

          <div className="timer-presets">
            {PRESETS.map((minutes) => (
              <button
                type="button"
                key={minutes}
                disabled={countdownRunning}
                className={
                  selectedMinutes === minutes ? "active" : ""
                }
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
              onChange={(event) => {
                const value = event.target.value;
                customMinutesRef.current = value;
                setCustomMinutes(value);
              }}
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

      {/* Timer display */}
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
              style={{
                width: `${Math.max(
                  0,
                  Math.min(100, progress)
                )}%`,
              }}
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
            onClick={
              currentRunning
                ? pauseSelected
                : startSelected
            }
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

            <span
              className={
                clockAlarmEnabled
                  ? "alarm-status active"
                  : "alarm-status"
              }
            >
              {clockAlarmEnabled ? "Enabled" : "Off"}
            </span>
          </div>

          <div className="clock-alarm-controls">
            <input
              type="time"
              value={alarmTime}
              onChange={(event) =>
                setAlarmTime(event.target.value)
              }
              aria-label="Choose alarm time"
            />

            <button
              type="button"
              onClick={() => {
                if (!clockAlarmEnabled) {
                  requestNotificationPermission();
                }

                unlockAudio();

                setClockAlarmEnabled((previous) => !previous);

                toast.info(
                  clockAlarmEnabled
                    ? "Alarm disabled."
                    : `Alarm set for ${alarmTime}.`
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

      {/* Ringtone selection */}
      <div className="clock-alarm-panel" style={{ marginTop: "18px" }}>
        <div className="clock-alarm-heading">
          <div>
            <h4>
              <Music2 size={17} />
              Alarm ringtone
            </h4>

            <p>Choose the sound DAYNIX plays when an alarm rings.</p>
          </div>
        </div>

        <div className="clock-alarm-controls">
          <select
            value={alarmSound}
            onChange={(event) => setAlarmSound(event.target.value)}
            aria-label="Choose alarm ringtone"
            disabled={alarmPlaying}
          >
            {RINGTONES.map((sound) => (
              <option key={sound.id} value={sound.id}>
                {sound.name} — {sound.description}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={alarmPlaying}
            onClick={() => {
              unlockAudio();
              void playAlarm(true);
            }}
          >
            <Volume2 size={15} />
            Preview
          </button>
        </div>

        <p className="timer-hint">
          Your selected ringtone is saved automatically.
        </p>
      </div>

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
          {anyTimerRunning
            ? "Your timer is running."
            : "Leaving this tracker automatically pauses your timers."}
        </span>
      </div>
    </section>
  );
}
