/** Mounts the selected preview and manages its host. */

import '../theme.css';
import { createLiveDocsCodeBlock, createDocsPreview, observeDocsTheme } from "@fae-suite/docs/example";
import { frameworkSource } from "./frameworkSource";
import { sampleInputs } from './samples';
import type { ChartProps } from "./props";

export function plotHost(host: HTMLElement) {
  const plot = document.createElement("div");
  plot.className = "chart-plot";
  host.append(plot);
  return plot;
}

export function chartExample(
  host: HTMLElement,
  title: string,
  code: string,
  mount: (plot: HTMLElement, stage: HTMLElement, props: ChartProps) => () => void,
  extraStyles = '',
) {
  host.setAttribute("aria-label", title);
  const preview = createDocsPreview(host, { showReset: false });
  const plot = plotHost(preview.stage);
  let read = () => code;
  const samples = sampleInputs(plot, () => stop.refresh());
  const props: ChartProps = {
    ...preview.props, samples, files: {},
    source(next) { read = next; },
    refreshSource() { stop.refresh(); },
  };
  const dispose = mount(plot, preview.stage, props);
  const stop = createLiveDocsCodeBlock(host, preview, () => {
    const styles = Array.from(plot.style).filter(key => key.startsWith('--chart-'))
      .map(key => 'host.style.setProperty(' + JSON.stringify(key) + ', ' + JSON.stringify(plot.style.getPropertyValue(key)) + ');');
    let sample = read().replaceAll('\r\n', '\n');
    if (styles.length) sample = sample.replace('\n\n', () => '\n\n' + styles.join('\n') + '\n');
    if (props.navigator) {
      const chart = sample.includes('const price = createCartesianChart') ? 'price' : 'chart';
      const setup = "const range = document.createElement('div');\nhost.after(range);\nconst navigator = createRangeNavigator(range, " + chart + ".tools);";
      const cleanup = 'navigator.dispose(); range.remove();';
      sample = "import { createRangeNavigator } from '@fae-suite/charts-core';\n" + sample;
      sample = sample.includes('createFinancialChart(')
        ? sample.replace('  chart.fitContent();', () => '  ' + setup.replaceAll('\n', '\n  ') + '\n  chart.fitContent();')
          .replace('tooltip.dispose();', cleanup + ' tooltip.dispose();')
        : sample.replace('\n\n// On unmount\n', () => '\n' + setup + '\n\n// On unmount\n' + cleanup + '\n');
    }
    return { fileGroups: frameworkSource(sample, extraStyles, props.files) };
  }, 'chart.ts');
  return () => { samples.dispose(); dispose(); stop(); };
}

export function radiusProp(props: ChartProps, plot: HTMLElement, repaint: () => void, label: string) {
  const name = '--chart-mark-radius';
  const css = getComputedStyle(plot);
  const themeRadius = parseFloat(css.getPropertyValue(name));
  const initial = Number.isFinite(themeRadius) ? themeRadius : parseFloat(css.borderTopLeftRadius) || 0;
  props.number(label, initial, { min: 0, max: 16 }, (value) => {
    if (value === initial) plot.style.removeProperty(name);
    else plot.style.setProperty(name, `${value}px`);
    repaint();
  });
}

export function colorProps(plot: HTMLElement, props: ChartProps, colors: Record<string, string> = {
  Accent: 'accent', Positive: 'positive', Negative: 'negative', Auxiliary: 'auxiliary', Warning: 'warning',
}) {
  props.section('Colors');
  for (const [title, name] of Object.entries({ Grid: 'grid', Labels: 'text-muted', Background: 'background', ...colors })) {
    const key = '--chart-' + name;
    const initial = getComputedStyle(plot).getPropertyValue(key).trim() || 'var(--chart-accent)';
    props.color(title + ' color', initial, value => {
      if (value === initial) plot.style.removeProperty(key);
      else plot.style.setProperty(key, value);
      plot.dispatchEvent(new Event('chart-theme'));
    });
  }
}

export function observeTheme(refresh: () => void, plot?: HTMLElement) {
  plot?.addEventListener('chart-theme', refresh);
  const stop = observeDocsTheme(refresh);
  return () => {
    plot?.removeEventListener('chart-theme', refresh);
    stop();
  };
}

