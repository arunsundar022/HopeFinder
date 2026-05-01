const STORAGE_KEY = "hopefinder_onboarding";

const defaultOnboarding = {
  personal: {
    dob: "",
    sex: "Select…",
    city: "",
    country: "Ireland",
    units: "metric",
    height: "",
    weight: "",
  },
  diagnosis: {
    condition: null,
    notes: "",
  },
  priorities: {
    phase: "Phase III / IV",
    distance: 100,
    weights: {
      distance: 70,
      phase: 60,
      status: 80,
      alignment: 90,
    },
  },
};

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function loadOnboarding() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const stored = raw ? safeParse(raw) : null;
  if (!stored) return defaultOnboarding;

  return {
    personal: {
      ...defaultOnboarding.personal,
      ...(stored.personal || {}),
    },
    diagnosis: {
      ...defaultOnboarding.diagnosis,
      ...(stored.diagnosis || {}),
    },
    priorities: {
      ...defaultOnboarding.priorities,
      ...(stored.priorities || {}),
      weights: {
        ...defaultOnboarding.priorities.weights,
        ...((stored.priorities && stored.priorities.weights) || {}),
      },
    },
  };
}

export function saveOnboarding(update) {
  const current = loadOnboarding();
  const next = {
    personal: {
      ...current.personal,
      ...(update.personal || {}),
    },
    diagnosis: {
      ...current.diagnosis,
      ...(update.diagnosis || {}),
    },
    priorities: {
      ...current.priorities,
      ...(update.priorities || {}),
      weights: {
        ...current.priorities.weights,
        ...((update.priorities && update.priorities.weights) || {}),
      },
    },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearOnboarding() {
  localStorage.removeItem(STORAGE_KEY);
}
