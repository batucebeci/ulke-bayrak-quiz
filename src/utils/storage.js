const KEY_SETTINGS = 'ubq_settings_v1'
const KEY_BEST = 'ubq_best_v1'

const DEFAULTS = {
  optionCount: 4,
  totalQuestions: 'All', // or number as string e.g. '20'
  regions: [],           // empty -> all
  timerEnabled: false,
  timerSeconds: 30,
  sound: true,
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY_SETTINGS)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw)
    return { ...DEFAULTS, ...parsed }
  } catch {
    return { ...DEFAULTS }
  }
}
export function saveSettings(s) {
  try {
    localStorage.setItem(KEY_SETTINGS, JSON.stringify(s))
  } catch {}
}
export function loadBestScore() {
  try {
    return parseInt(localStorage.getItem(KEY_BEST)||'0', 10)
  } catch {
    return 0
  }
}
export function saveBestScore(n) {
  try {
    localStorage.setItem(KEY_BEST, String(n))
  } catch {}
}
