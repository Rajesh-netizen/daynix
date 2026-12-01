
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Shepherd from "shepherd.js";
import "shepherd.js/dist/css/shepherd.css";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";

const waitForElement = (selector, isCancelled, timeout = 3000) => {
  return new Promise((resolve) => {
    const start = Date.now();

    const check = () => {
      if (isCancelled?.()) {
        resolve(null);
        return;
      }

      const el = document.querySelector(selector);

      if (el) {
        resolve(el);
      } else if (Date.now() - start < timeout) {
        requestAnimationFrame(check);
      } else {
        resolve(null);
      }
    };

    check();
  });
};

function removeShepherdOverlays(tour) {
  tour?.modal?.modalOverlay?.remove();
  document
    .querySelectorAll(".shepherd-modal-overlay-container")
    .forEach((node) => node.remove());
}

export default function Tutorial({ forceStart = false }) {
  const { user } = useAuth();
  const { hasSeenTutorial, markTutorialSeen } = useApp();

  const navigate = useNavigate();

  const tourRef = useRef(null);
  const timerRef = useRef(null);
  const disposedRef = useRef(false);
  const startedForceRef = useRef(false);
  const navigateRef = useRef(navigate);
  const markTutorialSeenRef = useRef(markTutorialSeen);

  // Always keep latest callbacks without re-initializing the tour.
  navigateRef.current = navigate;
  markTutorialSeenRef.current = markTutorialSeen;

  const cleanupActiveTour = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const activeTour = tourRef.current;
    tourRef.current = null;

    if (activeTour) {
      activeTour.cancel();
      removeShepherdOverlays(activeTour);
    } else {
      removeShepherdOverlays(null);
    }
  };

  useEffect(() => {
    disposedRef.current = false;

    return () => {
      disposedRef.current = true;
      cleanupActiveTour();
    };
  }, []);

  useEffect(() => {
    if (!forceStart) {
      startedForceRef.current = false;
    }

    if (!user) {
      cleanupActiveTour();
      return;
    }

    if (hasSeenTutorial && (!forceStart || startedForceRef.current)) {
      return;
    }

    if (tourRef.current || timerRef.current !== null) {
      return;
    }

    if (forceStart) {
      startedForceRef.current = true;
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;

      if (disposedRef.current || tourRef.current) return;

      const tour = new Shepherd.Tour({
        useModalOverlay: true,

        defaultStepOptions: {
          classes: "shepherd-daymark-theme",
          scrollTo: {
            behavior: "smooth",
            block: "center",
          },
          cancelIcon: {
            enabled: true,
          },
          modalOverlayOpeningPadding: 12,
          modalOverlayOpeningRadius: 16,
        },
      });

      const isCancelled = () =>
        disposedRef.current || tourRef.current !== tour;

      // --- 1. DASHBOARD ---
      tour.addStep({
        id: "dashboard",
        title: "Your Command Center",
        text: "This is your Dashboard. Get a live overview of your consistency here.",

        attachTo: {
          element: '[data-tour="dashboard-header"]',
          on: "bottom",
        },

        beforeShowPromise: () => {
          navigateRef.current("/dashboard", { replace: true });

          return waitForElement(
            '[data-tour="dashboard-header"]',
            isCancelled
          );
        },

        buttons: [
          {
            text: "Skip",
            action: () => tour.cancel(),
            secondary: true,
          },
          {
            text: "Next",
            action: () => tour.next(),
            classes: "btn-primary",
          },
        ],
      });

      // --- 2. OPEN TRACKS ---
      tour.addStep({
        id: "open-tracks",
        title: "Open Your Tracks",
        text: "Click the list icon in the navigation to view all your saved habits and trackers.",

        attachTo: {
          element: '[data-tour="nav-tasks"]',
          on: "top",
        },

        beforeShowPromise: () => {
          return waitForElement(
            '[data-tour="nav-tasks"]',
            isCancelled
          );
        },

        buttons: [
          {
            text: "Back",
            action: () => tour.back(),
            secondary: true,
          },
          {
            text: "Next",
            action: () => tour.next(),
            classes: "btn-primary",
          },
        ],
      });

      // --- 3. CREATE A TRACK ---
      tour.addStep({
        id: "create-track",
        title: "Create Your First Track",
        text: "You can start a new habit here. The first track you open will auto-complete after 2 seconds to help you build momentum!",

        attachTo: {
          element: '[data-tour="tracks-create-btn"]',
          on: "top",
        },

        beforeShowPromise: () => {
          navigateRef.current("/tracks");

          return waitForElement(
            '[data-tour="tracks-create-btn"]',
            isCancelled
          );
        },

        buttons: [
          {
            text: "Back",
            action: () => tour.back(),
            secondary: true,
          },
          {
            text: "Next",
            action: () => tour.next(),
            classes: "btn-primary",
          },
        ],
      });

      // --- 4. OPEN CALENDAR ---
      tour.addStep({
        id: "open-calendar",
        title: "Open Your Calendar",
        text: "Click the calendar icon to see your scheduled activities and track your progress over time.",

        attachTo: {
          element: '[data-tour="nav-calendar"]',
          on: "top",
        },

        beforeShowPromise: () => {
          return waitForElement(
            '[data-tour="nav-calendar"]',
            isCancelled
          );
        },

        buttons: [
          {
            text: "Back",
            action: () => tour.back(),
            secondary: true,
          },
          {
            text: "Next",
            action: () => tour.next(),
            classes: "btn-primary",
          },
        ],
      });

      // --- 5. CALENDAR VIEW ---
      tour.addStep({
        id: "calendar-view",
        title: "Manage Your Schedule",
        text: "Switch between views and click on days to see completed habits.",

        attachTo: {
          element: '[data-tour="calendar-view-toggles"]',
          on: "bottom",
        },

        beforeShowPromise: () => {
          navigateRef.current("/calendar");

          return waitForElement(
            '[data-tour="calendar-view-toggles"]',
            isCancelled
          );
        },

        buttons: [
          {
            text: "Back",
            action: () => tour.back(),
            secondary: true,
          },
          {
            text: "Finish",
            action: () => tour.complete(),
            classes: "btn-primary",
          },
        ],
      });

      // --- COMPLETION / CANCELLATION ---
      const finishTour = () => {
        if (disposedRef.current || tourRef.current !== tour) return;

        tourRef.current = null;
        removeShepherdOverlays(tour);
        markTutorialSeenRef.current();
        navigateRef.current("/dashboard", { replace: true });
      };

      tour.on("complete", finishTour);
      tour.on("cancel", finishTour);

      tourRef.current = tour;
      tour.start();
    }, 1000);
  }, [user, hasSeenTutorial, forceStart]);

  return null;
}
