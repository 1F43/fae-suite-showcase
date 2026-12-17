/** Builds the demo panel content and updates it from workspace controls. */

import { type DockPanelContent, type DockPanelDefinition } from '@fae-suite/docking';
import { createMeter, createPlayButton, createTextArea, type PlayButtonSettings } from '@fae-suite/ui/dom';

import { buses, channels, frequency, listen, routes, setSweep, sweep } from './acquisition';
import { acquisitionPresets, events, measurements, routing, spectrum } from './instruments';
import { demoCombo, setDemoTheme } from './ui';

type Mount = DockPanelDefinition['mount'];

const notes: Mount = (host, id, dock) => {
  const captures = [
    [
      'Sweep calibration',
      '09:42:16',
      'Carrier sweep · pass 03\n\nThe reference stays locked through the first two sweeps. A short burst near the upper band adds a second harmonic.\n\nRepeat with the carrier isolated and compare the noise floor.',
    ],
    [
      'Transient at input 4',
      '09:38:05',
      'Input 4 · transient\n\nA short impulse arrives just before the envelope opens. Compare the auxiliary feed against the reference.',
    ],
    [
      'Reference lock',
      '09:31:44',
      'Reference oscillator\n\nStable across the full capture. Use this session as the baseline for the next sweep.',
    ],
  ];
  const section = document.createElement('section');
  section.className = 'capture-notebook';
  const list = document.createElement('div');
  list.className = 'capture-list';
  const metadata = document.createElement('dl');
  metadata.className = 'capture-details';
  const captureDetails = [
    ['Carrier', '2.40 kHz', '100 ms'],
    ['Auxiliary', '640 Hz', '20 ms'],
    ['Reference', '960 Hz', '500 ms'],
  ];
  const original = captures.map(capture => capture[2]);
  let selected = 0;
  let text = original[0];
  const frame = document.createElement('div');
  frame.className = 'notes-frame';
  const editorSettings = { label: 'Workspace notes', value: text, onChange(value: string) { text = value; } };
  const editor = createTextArea(frame, editorSettings);
  const input = frame.querySelector('textarea')!;
  input.addEventListener('change', save);
  function save() {
    captures[selected][2] = text;
    dock.setPanelData(id, { selected, entries: captures.map(capture => capture[2]) });
  }
  function restore(value: unknown) {
    const saved = value as { selected?: number; entries?: unknown[] } | null;
    captures.forEach((capture, i) => {
      const entry = saved?.entries?.[i];
      capture[2] = typeof entry === 'string' ? entry : original[i];
    });
    text = captures[selected][2];
    const index = saved?.selected;
    select(typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < captures.length ? index : 0);
  }
  function select(index: number) {
    captures[selected][2] = text;
    selected = index;
    text = captures[index][2];
    editor.update({ ...editorSettings, value: text });
    metadata.replaceChildren();
    ['Source', 'Frequency', 'Window'].forEach((label, i) => {
      const key = document.createElement('dt'),
        value = document.createElement('dd');
      key.textContent = label;
      value.textContent = captureDetails[index][i];
      metadata.append(key, value);
    });
    capturePicker.select(String(index));
  }
  const capturePicker = demoCombo(list, {
    ariaLabel: 'Capture', value: String(selected), triggerWidth: '100%',
    options: captures.map(([label], index) => ({ label, value: String(index) })),
    onChange(value) { select(Number(value)); save(); },
  });
  restore(dock.getPanelData(id));
  section.append(list, metadata, frame);
  host.append(section);
  return { dispose() {
    input.removeEventListener('change', save);
    editor.dispose();
    capturePicker.dispose();
  }, dataChanged: restore };
};

const frame: Mount = (host) => {
  const iframe = document.createElement('iframe');
  iframe.title = 'Pulse sequencer';
  iframe.setAttribute('aria-busy', 'true');
  const page = host.ownerDocument.documentElement;
  const syncTheme = () => {
    const target = iframe.contentDocument?.documentElement;
    if (!target) return;
    const theme = getComputedStyle(host);
    setDemoTheme(target, page.dataset.theme === 'light' ? 'light' : 'default');
    for (const token of [
      '--accent-color', '--border-color', '--surface-primary', '--surface-secondary', '--text-primary',
      '--text-secondary', '--text-on-accent', '--ui-panel-surface', '--corner-radius', '--card-gap',
      '--font-family-base', '--font-size', '--control-height', '--editor-height',
    ])
      target.style.setProperty(token, theme.getPropertyValue(token));
    target.style.colorScheme = theme.colorScheme;
  };
  const loaded = () => {
    syncTheme();
    iframe.removeAttribute('aria-busy');
  };
  iframe.addEventListener('load', loaded);
  const observer = new MutationObserver(syncTheme);
  observer.observe(page, { attributes: true });
  const workspace = host.closest('.ui-browser-dock');
  if (workspace) observer.observe(workspace, { attributeFilter: ['style'] });
  iframe.src = './sequencer.html';
  host.append(iframe);
  return { dispose() { observer.disconnect(); iframe.removeEventListener('load', loaded); } };
};

const inputs: Mount = (host) => {
  const table = document.createElement('table');
  table.className = 'channels';
  const head = table.createTHead().insertRow();
  for (const name of ['Input', 'Frequency', 'Level', 'Buses']) {
    const th = document.createElement('th');
    th.textContent = name;
    head.append(th);
  }
  const body = table.createTBody();
  const meters: (() => void)[] = [];
  const busCells = channels.map((channel) => {
    const row = body.insertRow();
    const input = row.insertCell();
    const name = document.createElement('strong');
    name.textContent = channel.name;
    const status = document.createElement('span');
    status.className = 'channel-status';
    status.textContent = channel.status;
    input.append(name, status);
    row.insertCell().textContent = frequency(channel.hz);
    const level = channel.db;
    const meter = createMeter(row.insertCell(), {
      label: channel.name + ' level', value: level, min: -48, max: 0, valueText: level + ' dB', compact: true, showValue: true,
    });
    meters.push(meter.dispose);
    return row.insertCell();
  });
  const update = () =>
    busCells.forEach((cell, i) => {
      const active = buses.filter((_, j) => routes[i][j]);
      cell.textContent = active.map((bus) => bus[0]).join(' · ') || '—';
      cell.title = active.join(', ') || 'Disconnected';
    });
  update();
  host.append(table);
  const stop = listen('routing', update);
  return { dispose() { stop(); meters.forEach((dispose) => dispose()); } };
};

export const acquisitionBar: DockPanelDefinition = {
  title: 'Acquisition toolbar',
  mount(host) {
    const toolbar = document.createElement('div');
    toolbar.className = 'acquisition-bar';
    const label = document.createElement('strong');
    label.textContent = 'Acquisition';
    const rate = document.createElement('span');
    rate.className = 'acquisition-rate';
    rate.textContent = '48 kHz · stereo';
    const control = document.createElement('span');
    control.className = 'acquisition-timebase';
    const caption = document.createElement('span');
    caption.textContent = 'Timebase';
    control.append(caption);
    const timebase = demoCombo(control, {
      ariaLabel: 'Timebase', value: String(sweep),
      options: [2, 5, 10, 20, 50].map((n) => ({ label: n + ' ms / div', value: String(n) })),
      onChange: (value) => setSweep(Number(value)),
    });
    toolbar.append(label, rate, control);
    host.append(toolbar);
    const stop = listen('timebase', () => timebase.select(String(sweep)));
    return { dispose() { stop(); timebase.dispose(); } };
  },
};

const frequencies = ['Carrier', 'Modulator', 'Reference'];
const tuners = new WeakMap<Parameters<Mount>[2], Map<string, (index: number) => void>>();
const signal: Mount = (host, id, dock) => {
  let band = 0;
  const tune = tuners.get(dock) ?? new Map<string, (index: number) => void>();
  tuners.set(dock, tune);
  tune.set(id, (index) => {
    band = index;
    updateLegend();
    schedule();
  });
  const section = document.createElement('section');
  section.className = 'scope';
  const toolbar = document.createElement('div');
  toolbar.className = 'scope-toolbar';
  const title = document.createElement('strong');
  title.textContent = 'Dual-trace oscilloscope';
  toolbar.append(title);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-label', 'Live simulated waveform');
  const legend = document.createElement('div');
  legend.className = 'scope-legend';
  const updateLegend = () => {
    legend.replaceChildren();
    for (const [key, value] of [
      ['Trace A', frequencies[band]],
      ['Trace B', 'Reference'],
      ['Sampling', '48 kHz'],
      ['Timebase', sweep + ' ms / div'],
    ]) {
      const metric = document.createElement('span'),
        reading = document.createElement('strong');
      reading.textContent = value;
      metric.append(key + ' ', reading);
      legend.append(metric);
    }
  };
  updateLegend();
  section.append(toolbar, canvas, legend);
  host.append(section);
  const ctx = canvas.getContext('2d');
  let tick = 0,
    running = true,
    hasSize = false,
    visible = true,
    frameId = 0,
    last = 0;
  function draw() {
    if (!ctx) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const colors = getComputedStyle(canvas);
    ctx.lineWidth = 1;
    ctx.strokeStyle = colors.getPropertyValue('--scope-grid').trim();
    ctx.beginPath();
    for (let x = 0; x < w; x += 36) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = 0; y < h; y += 32) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = colors.color;
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 2) {
      const t = (x / w) * Math.PI * 8 * (sweep / 10) + tick;
      const y = h * (0.69 + Math.sin(t * (band + 1)) * 0.09);
      if (!x) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const t = (x / Math.max(1, w)) * Math.PI * (5 + band * 2) * (sweep / 10) + tick;
      const y = h * (0.37 + Math.sin(t) * 0.21 + Math.sin(t * 3.1 + 0.7) * 0.08 + Math.cos(t * 7.2) * 0.025);
      if (!x) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  function paint(now: number) {
    frameId = 0;
    if (!running || !visible || !hasSize) return;
    if (now - last > 32) {
      tick += 0.035;
      draw();
      last = now;
    }
    frameId = requestAnimationFrame(paint);
  }
  function schedule() {
    cancelAnimationFrame(frameId);
    if (visible && hasSize) {
      draw();
      if (running) frameId = requestAnimationFrame(paint);
    }
  }
  const playbackSettings: PlayButtonSettings = {
    playing: running,
    playLabel: 'Resume waveform',
    pauseLabel: 'Pause waveform',
    onPlayingChange(playing) {
      running = playing;
      playback.update({ ...playbackSettings, playing });
      schedule();
    },
  };
  const playback = createPlayButton(toolbar, playbackSettings);
  const observer = new ResizeObserver(([{ contentRect }]) => {
    hasSize = contentRect.width > 0 && contentRect.height > 0;
    schedule();
  });
  observer.observe(canvas);
  const updateSweep = () => {
    updateLegend();
    schedule();
  };
  const stopSweep = listen('timebase', updateSweep);
  const result: DockPanelContent = {
    visibilityChanged(value) {
      visible = value;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frameId);
      stopSweep();
      playback.dispose();
      tune.delete(id);
      observer.disconnect();
    },
  };
  return result;
};

function signalHeader(host: HTMLElement, id: string, dock: Parameters<Mount>[2]) {
  return demoCombo(host, {
    ariaLabel: 'Oscilloscope source', value: '0', variant: 'inline',
    options: frequencies.map((label, index) => ({ label, value: String(index) })),
    onChange: (value) => tuners.get(dock)?.get(id)?.(Number(value)),
  }).dispose;
}
export const panels: Record<string, DockPanelDefinition> = Object.fromEntries(
  Object.entries({
    Signal: signal,
    Spectrum: spectrum,
    Notes: notes,
    Inputs: inputs,
    Embed: frame,
    Routing: routing,
    Presets: acquisitionPresets,
    Events: events,
    Measurements: measurements,
  }).map(([name, mount]) => [
    name,
    {
      title: name,
      allowNativePopout: name !== 'Embed',
      minimumWidth: 140,
      minimumHeight: 90,
      mount,
      mountHeader: name === 'Signal' ? signalHeader : undefined,
    },
  ]),
);
