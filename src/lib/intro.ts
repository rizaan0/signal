const INTRO_KEY = "signal-intro";

export function introSettled() {
  if (typeof document === "undefined") return false;
  if (document.documentElement.dataset.introDone !== undefined) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export function settleIntro() {
  document.documentElement.dataset.introDone = "";
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Private mode can block sessionStorage. The in-page flag still holds.
  }
}
