
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Shepherd from "shepherd.js";
import "shepherd.js/dist/css/shepherd.css";
import { useApp } from "../context/AppContext";

const waitForElement = (selector, timeout = 3000) => {
  return new Promise((resolve) => {
    const start = Date.now();

    const check = () => {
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

export default function Tutorial({ forceStart = false }) {
  const { hasSeenTutorial, markTutorialSeen } = useApp();

  const navigate = useNavigate();

  const tourRef = useRef(null);
  const markTutorialSeenRef = useRef(markTutorialSeen);

  // Always keep the latest context function without
  // forcing the Shepherd tour to initialize again.
  markTutorialSeenRef.current = markTutorialSeen;

  useEffect(() => {
    // Don't create a tour unnecessarily.
    if (hasSeenTutorial && !forceStart) {
      return;
    }

    let disposed = false;
    let started = false;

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
        navigate("/dashboard");

        return waitForElement(
          '[data-tour="dashboard-header"]'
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
          '[data-tour="nav-tasks"]'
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
        navigate("/tracks");

        return waitForElement(
          '[data-tour="tracks-create-btn"]'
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
          '[data-tour="nav-calendar"]'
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
        navigate("/calendar");

        return waitForElement(
          '[data-tour="calendar-view-toggles"]'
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

    // --- COMPLETION ---
    const handleComplete = () => {
      if (disposed) return;

      markTutorialSeenRef.current();
      navigate("/dashboard");
    };

    // --- CANCELLATION ---
    const handleCancel = () => {
      if (disposed) return;

      markTutorialSeenRef.current();
      navigate("/dashboard");
    };

    tour.on("complete", handleComplete);
    tour.on("cancel", handleCancel);

    tourRef.current = tour;

    // Start only once for this effect instance.
    const timer = setTimeout(() => {
      if (disposed || started) return;

      started = true;
      tour.start();
    }, 1000);

    // --- CLEANUP ---
    return () => {
      disposed = true;

      clearTimeout(timer);

      // Cancel the existing tour and remove its overlay.
      // The disposed flag prevents cleanup from marking
      // the tutorial as completed.
      if (started) {
        tour.cancel();
      }

      if (tourRef.current === tour) {
        tourRef.current = null;
      }
    };

  }, [hasSeenTutorial, forceStart, navigate]);

  return null;
}
