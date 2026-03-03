import { defaultData } from "../data/defaultData.js";

const STORAGE_KEY = "swing-finance-state";

function cloneDefaultData() {
  return JSON.parse(JSON.stringify(defaultData));
}

export function loadAppState() {
  if (typeof window === "undefined") {
    return cloneDefaultData();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return cloneDefaultData();
    }

    const defaults = cloneDefaultData();
    const parsed = JSON.parse(raw);
    const nextState = {
      ...defaults,
      ...parsed,
      taxProfile: {
        ...defaults.taxProfile,
        ...parsed.taxProfile
      }
    };

    return nextState;
  } catch (error) {
    console.error("Unable to load state from localStorage", error);
    return cloneDefaultData();
  }
}

export function saveAppState(nextState) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }
}

export function exportAppState(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "swing-finance-backup.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function importAppState(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        resolve({
          ...cloneDefaultData(),
          ...JSON.parse(event.target?.result ?? "{}")
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error("Import failed"));
    reader.readAsText(file);
  });
}

export function resetAppState() {
  const freshState = cloneDefaultData();
  saveAppState(freshState);
  return freshState;
}
