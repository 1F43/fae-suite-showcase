/** Shows how to configure candles with dash, x axis, and y axis. */

import { createFeed, step, tickMs, type Bar } from './data/candles';
import dataset from './data/candles.ts?raw';
import { canvasSource, expression, literal } from './source';
import {
  createCartesianChart,
  type CartesianCanvasOptions, type CartesianTooltipDatum, type OhlcPoint,
} from "@fae-suite/charts-cartesian";
import { DataWindow, presentationOf, readChartAppearance } from "@fae-suite/charts-core";
import { chartExample, colorProps, observeTheme, radiusProp } from "./preview";
import { crosshairProps, navigationProps } from "./props";
import { mountViewTools } from './viewTools';

const source = `import { createCartesianChart, type OhlcPoint } from '@fae-suite/charts-cartesian';
import { DataWindow } from '@fae-suite/charts-core';
import '@fae-suite/charts-cartesian/tooltip.css';
import { createFeed, step, tickMs } from './data';

const { initialBars, nextTick } = createFeed();
const bars = new DataWindow<OhlcPoint>(initialBars.length);
bars.replace(initialBars);
INITIAL_AXIS

const price = createCartesianChart(host, CHART_OPTIONS);

const unbind = price.model.bindOhlcSeries('price', bars, price.invalidate);
const timer = setInterval(() => {
  const { first, bar: latest } = nextTick();
  if (first) bars.append(latest);
  else bars.updateLast(latest);
  price.model.updateOptions({ xAxis: { ...xAxis, min: bars.getSnapshot().data.at(-48)!.time - step / 2, max: latest.time + step / 2 } });
  price.invalidate();
}, tickMs);

// On unmount
clearInterval(timer);
unbind();
price.dispose();
bars.dispose();`;

const money = (value: number) => value.toFixed(2);
const time = { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/New_York" } as const;
const up = "var(--chart-positive)";
const down = "var(--chart-negative)";

export function mount(host: HTMLElement) {
  return chartExample(host, "Price and volume", source, (plot, preview, props) => {
    props.files['data.ts'] = dataset;
    const { nextTick, initialBars } = createFeed();
    const data = new DataWindow<Bar>(initialBars.length);
    data.replace(initialBars);
    const bars = () => data.getSnapshot().data;
    let last = bars().at(-1)!;
    let showVolume = true;
    let volumeHeight: number | undefined;
    let showGrid = true;
    let tooltips = true;
    let showLastPrice = true;
    let cursor = { showCrosshair: true, showCrosshairLabels: true };
    let priceType: "candlestick" | "ohlc" = "candlestick";
    let priceSide: "left" | "right" = "right";
    let timeSide: "top" | "bottom" = "bottom";
    let priceReversed = false;
    let timeReversed = false;
    let interaction = { pan: true, zoom: true };

    preview.classList.add("terminal-chart");
    plot.classList.add("terminal-price");
    let { metrics } = readChartAppearance(plot);
    const summary = document.createElement("div");
    summary.className = "terminal-chart-summary";
    summary.innerHTML = '<strong>ACME</strong><span>5 min · NY</span><span class="terminal-ohlc"></span>';
    const ohlc = summary.querySelector<HTMLElement>(".terminal-ohlc")!;
    plot.before(summary);
    const earlier = () => bars().at(-48)!.time - step / 2;

    function readBar(bar: OhlcPoint) {
      ohlc.dataset.direction = bar.close >= bar.open ? "up" : "down";
      ohlc.textContent = `O ${money(bar.open)}   H ${money(bar.high)}   L ${money(bar.low)}   C ${money(bar.close)}`;
    }
    function marker() {
      return showLastPrice ? [{ id: "last-price", axis: "y" as const, lastVisibleOf: "price",
        dash: metrics.markerDash, axisLabel: true }] : [];
    }
    function axes(): Pick<CartesianCanvasOptions, "xAxis" | "yAxis" | "plotInsets" | "showGrid" | "showCrosshair" | "showCrosshairLabels"> {
      return {
        xAxis: { time, position: timeSide, reverse: timeReversed, followLatest: true, min: earlier(), max: last.time + step / 2 },
        yAxis: { position: priceSide, reverse: priceReversed, padding: 0.1, format: money },
        plotInsets: timeSide === "bottom" ? { top: metrics.axisLabelGap } : { bottom: metrics.axisLabelGap },
        showGrid,
        ...cursor,
      };
    }
    const priceOptions = (): CartesianCanvasOptions => ({
      ...axes(),
      accessibleLabel: "ACME five-minute prices",
      interaction,
      tooltip: tooltips ? undefined : false,
      markerLines: marker(),
      series: [{ id: "price", name: "Price", type: priceType, data: bars(), upColor: up, downColor: down,
        volume: showVolume ? { heightRatio: volumeHeight } : undefined }],
    });
    const price = createCartesianChart(plot, priceOptions());
    let unbind = price.model.bindOhlcSeries("price", data, price.invalidate);
    const stopCursor = price.model.subscribeCrosshair({
      move() {
        const selected = (price.model.getTooltipDatumSnapshot()?.data as CartesianTooltipDatum | undefined)?.values[0]?.ohlc;
        if (selected) readBar(selected);
      },
      leave() { readBar(last); },
    });
    const repaint = price.refreshTheme;
    colorProps(plot, props, { Rising: 'positive', Falling: 'negative' });
    const stopTheme = observeTheme(() => {
      metrics = readChartAppearance(plot).metrics;
      updateAxes();
      repaint();
    }, plot);
    function updatePrice() {
      const { first, bar } = nextTick();
      last = bar;
      if (first) data.append(last);
      else data.updateLast(last);
      price.model.updateOptions(axes());
      price.invalidate();
      if (!price.model.getTooltipDatumSnapshot()?.data) readBar(last);
    }
    props.samples.play(tickMs, updatePrice);
    function updateAxes() {
      price.model.updateOptions({ ...axes(), markerLines: marker() });
      price.invalidate();
    }
    function updateSeries() {
      unbind();
      price.setOptions(priceOptions());
      unbind = price.model.bindOhlcSeries("price", data, price.invalidate);
    }
    props.source(() => {
      const settings = priceOptions();
      const initialAxis = { ...settings.xAxis, min: expression('initialBars.at(-48)!.time - step / 2'), max: expression('initialBars.at(-1)!.time + step / 2') };
      const setup = 'const xAxis = ' + literal(initialAxis) + ' as const;';
      return canvasSource(source.replace('INITIAL_AXIS', () => setup), {
        ...settings,
        xAxis: expression('xAxis'),
        yAxis: { ...settings.yAxis, format: expression('value => value.toFixed(2)') },
        series: settings.series.map(series => ({ ...series, data: expression('bars.getSnapshot().data') })),
      });
    });
    props.select("Price style", priceType, [{ label: "Candlesticks", value: "candlestick" }, { label: "OHLC bars", value: "ohlc" }], (value) => { priceType = value; updateSeries(); });
    crosshairProps(props, (value) => { cursor = value; updateAxes(); });
    props.toggle('Tooltips', true, value => { tooltips = value; updateSeries(); });
    props.toggle("Grid", true, (value) => { showGrid = value; updateAxes(); });
    props.toggle("Last-price marker", true, (value) => { showLastPrice = value; updateAxes(); });
    props.toggle("Volume overlay", true, (value) => { showVolume = value; updateSeries(); });
    props.number("Volume height (%)", Math.round(presentationOf(metrics).volumeHeight * 100), { min: 5, max: 45 }, (value) => { volumeHeight = value / 100; updateSeries(); });
    radiusProp(props, preview, repaint, 'Candle corners (px)');
    navigationProps(props, { placement: { xSide: timeSide, ySide: priceSide },
      interaction: (next) => { interaction = next; updateSeries(); },
      axes: ({ xSide, ySide, reverseX, reverseY }) => {
        timeSide = xSide; priceSide = ySide; timeReversed = reverseX; priceReversed = reverseY;
        updateAxes();
      } });
    readBar(last);
    const disposeTools = mountViewTools(plot, props, price.tools);
    return () => {
      disposeTools();
      stopCursor();
      stopTheme();
      unbind();
      price.dispose();
      data.dispose();
    };
  });
}
