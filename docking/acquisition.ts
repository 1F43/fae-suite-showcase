/** Provides channels, frequency, and buses for acquisition. */

export const channels = [
  { name: 'Carrier', hz: 2400, db: -6, status: 'Online' },
  { name: 'Modulator', hz: 1200, db: -12, status: 'Online' },
  { name: 'Reference', hz: 960, db: -18, status: 'Locked' },
  { name: 'Auxiliary', hz: 640, db: -9, status: 'Armed' },
  { name: 'Envelope', hz: 120, db: -24, status: 'Online' },
  { name: 'Pilot tone', hz: 3000, db: -7, status: 'Locked' },
  { name: 'Sideband A', hz: 2160, db: -16, status: 'Online' },
  { name: 'Sideband B', hz: 2640, db: -20, status: 'Armed' },
];

export function frequency(hz: number) {
  return hz >= 1000 ? (hz / 1000).toFixed(2) + ' kHz' : hz + ' Hz';
}

export const buses = ['Monitor', 'Record', 'Analysis'];
export const routes = channels.map((_, i) => [i < 3, true, i !== 3 && i !== 7]);
export let sweep = 10;
export const presets = [
  { name: 'Transient inspection', sweep: 2, detail: 'Fast edges and short bursts' },
  { name: 'Carrier alignment', sweep: 10, detail: 'Carrier and reference comparison' },
  { name: 'Envelope tracking', sweep: 50, detail: 'Slow modulation over a longer sweep' },
];
export const history = [
  { time: '09:42:16', source: 'Capture', detail: 'Sweep calibration saved' },
  { time: '09:38:05', source: 'Trigger', detail: 'Transient detected on Auxiliary' },
  { time: '09:31:44', source: 'Reference', detail: 'Reference locked at 960 Hz' },
];
const changes = new EventTarget();
export function listen(type: 'routing' | 'timebase' | 'history', update: () => void) {
  changes.addEventListener(type, update);
  return () => changes.removeEventListener(type, update);
}
function record(source: string, detail: string) {
  history.unshift({ time: new Date().toLocaleTimeString('en-GB', { hour12: false }), source, detail });
  if (history.length > 100) history.pop();
  changes.dispatchEvent(new Event('history'));
}
export function setSweep(value: number) {
  if (value === sweep) return;
  sweep = value;
  changes.dispatchEvent(new Event('timebase'));
  record('Timebase', value + ' ms per division');
}
export function setRoute(channel: number, bus: number, enabled: boolean) {
  routes[channel][bus] = enabled;
  changes.dispatchEvent(new Event('routing'));
  record('Routing', channels[channel].name + ' → ' + buses[bus] + (enabled ? ' enabled' : ' muted'));
}
