/** Manages value changes and click actions for instruments. */

import type { DockPanelDefinition } from '@fae-suite/docking';
import { createCheckbox } from '@fae-suite/ui/dom';
import { demoButton } from './ui';
import {
  buses,
  channels,
  frequency,
  history,
  listen,
  presets,
  routes,
  setRoute,
  setSweep,
  sweep,
} from './acquisition';

type Mount = (host: HTMLElement) => ReturnType<DockPanelDefinition['mount']>;

function instrument(host: HTMLElement, title: string) {
  const section = document.createElement('section');
  section.className = 'instrument';
  const heading = document.createElement('h2');
  heading.textContent = title;
  section.append(heading);
  host.append(section);
  return section;
}

function dataTable(section: HTMLElement, headings: string[]) {
  const table = document.createElement('table');
  table.className = 'instrument-table';
  const row = table.createTHead().insertRow();
  for (const heading of headings) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = heading;
    row.append(cell);
  }
  section.append(table);
  return table.createTBody();
}

export const routing: Mount = (host) => {
  const section = instrument(host, 'Signal routing');
  const body = dataTable(section, ['Input', ...buses]);
  const checks = channels.map((channel, i) => {
    const row = body.insertRow();
    row.insertCell().textContent = channel.name;
    return buses.map((bus, j) => {
      const settings = { ariaLabel: channel.name + ' to ' + bus, checked: routes[i][j], onChange: (value: boolean) => setRoute(i, j, value) };
      const checkbox = createCheckbox(row.insertCell(), settings);
      return { update: () => checkbox.update({ ...settings, checked: routes[i][j] }), dispose: checkbox.dispose };
    });
  });
  const stop = listen('routing', () => checks.flat().forEach((check) => check.update()));
  return { dispose() { stop(); checks.flat().forEach((check) => check.dispose()); } };
};

export const acquisitionPresets: Mount = (host) => {
  const section = instrument(host, 'Acquisition presets');
  const list = document.createElement('div');
  list.className = 'preset-list';
  section.append(list);
  const buttons = presets.map((preset) => {
    const content = document.createElement('span');
    content.className = 'preset-content';
    const name = document.createElement('strong');
    name.textContent = preset.name;
    const value = document.createElement('span');
    value.textContent = preset.sweep + ' ms/div';
    const detail = document.createElement('small');
    detail.textContent = preset.detail;
    content.append(name, value, detail);
    return demoButton(list, {
      className: 'preset', content, active: sweep === preset.sweep, onClick: () => setSweep(preset.sweep),
    }, 'toggle');
  });
  const update = () =>
    buttons.forEach((button, i) => button.update({ active: sweep === presets[i].sweep }));
  const stop = listen('timebase', update);
  return { dispose() { stop(); buttons.forEach((button) => button.dispose()); } };
};

export const measurements: Mount = (host) => {
  const section = instrument(host, 'Reference measurements');
  const body = dataTable(section, ['Analysis input', 'Frequency', 'Period', 'Peak', 'Sine RMS']);
  function update() {
    body.replaceChildren();
    channels.forEach((channel, i) => {
      if (!routes[i][2]) return;
      const row = body.insertRow();
      for (const value of [
        channel.name,
        frequency(channel.hz),
        (1000 / channel.hz).toFixed(3) + ' ms',
        channel.db + ' dBFS',
        (channel.db - 10 * Math.log10(2)).toFixed(2) + ' dBFS',
      ])
        row.insertCell().textContent = value;
    });
    if (!body.rows.length) {
      const empty = body.insertRow().insertCell();
      empty.colSpan = 5;
      empty.textContent = 'Enable an Analysis input in Routing.';
    }
  }
  update();
  return { dispose: listen('routing', update) };
};

export const events: Mount = (host) => {
  const section = instrument(host, 'Acquisition log');
  const body = dataTable(section, ['Time', 'Source', 'Event']);
  function update() {
    body.replaceChildren();
    for (const { time, source, detail } of history) {
      const row = body.insertRow();
      for (const value of [time, source, detail]) row.insertCell().textContent = value;
    }
  }
  update();
  return { dispose: listen('history', update) };
};

export const spectrum: Mount = (host) => {
  const section = instrument(host, 'Frequency spectrum');
  section.classList.add('spectrum');
  const plot = document.createElement('div');
  plot.className = 'spectrum-plot';
  plot.setAttribute('role', 'img');
  plot.setAttribute('aria-label', 'Simulated spectrum of the routed analysis inputs, from 0 to 4 kHz');
  const bins = Array.from({ length: 80 }, () => plot.appendChild(document.createElement('i')));
  const axis = document.createElement('div');
  axis.className = 'spectrum-axis';
  for (const tick of ['0 Hz', '1k', '2k', '3k', '4 kHz']) {
    const label = document.createElement('span');
    label.textContent = tick;
    axis.append(label);
  }
  section.append(plot, axis);
  const body = dataTable(section, ['Strongest peaks', 'Frequency', 'Peak']);
  function update() {
    const active = channels.filter((_, i) => routes[i][2]).sort((a, b) => b.db - a.db);
    bins.forEach((bin, i) => {
      const hz = (i + 0.5) * 50;
      const floor = -55 + 3 * Math.sin(i * 2.7) + 2 * Math.cos(i * 1.8);
      const db = Math.max(floor, ...active.map((p) => p.db - Math.abs(hz - p.hz) * 0.14));
      bin.style.height = (100 * (60 + db)) / 60 + '%';
    });
    body.replaceChildren();
    for (const peak of active.slice(0, 3)) {
      const row = body.insertRow();
      for (const value of [peak.name, frequency(peak.hz), peak.db + ' dBFS'])
        row.insertCell().textContent = value;
    }
    if (!active.length) body.insertRow().insertCell().textContent = 'No routed inputs';
  }
  update();
  return { dispose: listen('routing', update) };
};
