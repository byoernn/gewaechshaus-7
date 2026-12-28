// Vibration auf Geräten, die sie anbieten (Android). iPhones kennen navigator.vibrate nicht, dort fehlt auch der Schalter.
const PATTERNS = { take: 18, plant: 28, grow: [15, 50, 25], goal: [20, 60, 35], chapter: [25, 70, 25, 70, 50], hold: 10, award: [15, 40, 15, 40, 40] };
let enabled = true;
export const canBuzz = () => typeof navigator.vibrate === 'function' && matchMedia('(pointer: coarse)').matches;
export function setBuzz(on) { enabled = on; }
export function buzz(kind) {
  if (!enabled || !canBuzz()) return;
  try { navigator.vibrate(PATTERNS[kind] ?? 15); } catch { /* vom Gerät gesperrt */ }
}
