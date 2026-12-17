/** Provides photos for poster. */

import {
  createActionButton, createCheckbox, createColorPicker, createComboBox, createDatePicker,
  createImageCropper, createSlider, createTabSelector, createTextField, cropRegionPixels,
  type CropRegion, type DateOrTimeSettings, type TemporalRange,
} from '@fae-suite/ui';
import { mount as compare } from './comparison';

const photos = [
  { value: import.meta.env.BASE_URL + 'ui/photos/lake-braies.jpg', label: 'Lake Braies' },
  { value: import.meta.env.BASE_URL + 'ui/photos/alpine-lake.jpg', label: 'Alpine lake' },
];
const initial = () => ({
  photo: photos[0].value, title: 'Dolomites', tint: 54, sun: true,
  dates: { start: '2027-06-12', end: '2027-06-18' } as TemporalRange,
  crop: { x: 0, y: 0, width: 1, height: 1 } as CropRegion,
  sky: '#ffab65', shade: '#443199',
});

const format = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
function dates({ start, end }: TemporalRange) {
  if (!start) return '';
  return end && end >= start ? format.formatRange(new Date(start), new Date(end)) : format.format(new Date(start));
}

function paint(canvas: HTMLCanvasElement, image: HTMLImageElement, state: ReturnType<typeof initial>) {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const region = cropRegionPixels(state.crop, { width: image.naturalWidth, height: image.naturalHeight });
  const scale = Math.max(width / region.width, height / region.height);
  const x = region.x + (region.width - width / scale) / 2;
  const y = region.y + (region.height - height / scale) / 2;
  ctx.drawImage(image, x, y, width / scale, height / scale, 0, 0, width, height);

  const wash = ctx.createLinearGradient(0, 0, width * .3, height);
  wash.addColorStop(0, state.sky);
  wash.addColorStop(.42, state.sky);
  wash.addColorStop(.87, state.shade);
  ctx.save();
  ctx.globalAlpha = state.tint / 100;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha *= .66;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  const shadow = ctx.createLinearGradient(0, height * .3, 0, height);
  shadow.addColorStop(0, 'transparent');
  shadow.addColorStop(1, 'rgba(12, 9, 44, .84)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff9e9';
  if (state.sun) {
    ctx.save();
    ctx.translate(width - 184, 180);
    ctx.lineWidth = 7;
    ctx.strokeStyle = ctx.fillStyle;
    for (let i = 0; i < 32; i++) {
      ctx.rotate(Math.PI / 16);
      ctx.beginPath();
      ctx.moveTo(0, 70);
      ctx.lineTo(0, i % 2 ? 97 : 126);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 53, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const caption = dates(state.dates);
  ctx.font = 'bold 216px "Segoe UI", sans-serif';
  ctx.letterSpacing = '-9px';
  ctx.fillText(state.title, 78, height - (caption ? 187 : 96), width - 156);
  ctx.font = '600 52px "Segoe UI", sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText(caption.toUpperCase(), 89, height - 85, width - 178);
  canvas.setAttribute('aria-label', [state.title, caption].filter(Boolean).join(', ') || 'Travel poster');
}

export async function mount(host: HTMLElement) {
  const images = await Promise.all(photos.map(async photo => {
    const image = new Image();
    image.src = photo.value;
    await image.decode();
    return image;
  }));
  host.innerHTML = `<div class="studio-toolbar"><div data-tabs></div><div data-reset></div><div data-save></div></div>
    <div class="studio-design">
      <canvas width="1440" height="960" role="img"></canvas>
      <div class="studio-tools">
        <div data-title></div>
        <div class="studio-field">Photo<div data-photo></div></div>
        <div class="studio-field">Trip dates<div data-dates></div></div>
        <div data-tint></div>
        <div class="studio-palette"><span>Palette</span><div data-sky></div><div data-shade></div><div data-sun></div></div>
      </div>
    </div><div class="studio-tool" hidden></div>`;
  const slot = (key: string) => host.querySelector<HTMLElement>('[data-' + key + ']')!;
  const design = host.querySelector<HTMLElement>('.studio-design')!;
  const tool = host.querySelector<HTMLElement>('.studio-tool')!;
  const canvas = design.querySelector('canvas')!;
  let state = initial();
  let mode = 'design';
  let disposeTool: (() => void) | undefined;
  const redraw = () => paint(canvas, images[photos.findIndex(photo => photo.value === state.photo)], state);
  const titleSettings = () => ({
    label: 'Poster title', value: state.title, placeholder: 'Add a title',
    onChange(value: string) { state.title = value; redraw(); },
  });
  const photoSettings = () => ({
    ariaLabel: 'Photo', value: state.photo, options: photos, triggerWidth: '100%',
    onChange(value: string) {
      state.photo = value;
      state.crop = initial().crop;
      photo.update(photoSettings());
      redraw();
    },
  });
  const dateSettings = (): DateOrTimeSettings<'range'> => ({
    ariaLabel: 'Trip dates', mode: 'range', value: state.dates,
    onChange(value) { state.dates = value; picker.update(dateSettings()); redraw(); },
  });
  const tintSettings = () => ({
    label: 'Tint', min: 0, max: 100, value: state.tint,
    onChange(value: number) { state.tint = value; redraw(); },
  });
  const sunSettings = () => ({
    label: 'Sunburst', checked: state.sun,
    onChange(value: boolean) { state.sun = value; sun.update(sunSettings()); redraw(); },
  });
  const swatchSize = parseFloat(getComputedStyle(host).getPropertyValue('--control-height'));
  const color = (key: 'sky' | 'shade') => ({
    size: swatchSize, ariaLabel: key === 'sky' ? 'Sky color' : 'Shadow color', value: state[key],
    onChange(value: string) { state[key] = value; colors[key].update(color(key)); redraw(); },
  });
  const title = createTextField(slot('title'), titleSettings());
  const photo = createComboBox(slot('photo'), photoSettings());
  const picker = createDatePicker(slot('dates'), dateSettings());
  const tint = createSlider(slot('tint'), tintSettings());
  const sun = createCheckbox(slot('sun'), sunSettings());
  const colors = { sky: createColorPicker(slot('sky'), color('sky')), shade: createColorPicker(slot('shade'), color('shade')) };
  function show(next: string) {
    disposeTool?.();
    disposeTool = undefined;
    tool.replaceChildren();
    mode = next;
    tabs.update(tabSettings());
    tool.hidden = mode === 'design';
    design.hidden = !tool.hidden;
    if (mode === 'crop') {
      const cropper = createImageCropper(tool, {
        src: state.photo, alt: 'Poster background', defaultValue: state.crop,
        description: 'Drag the frame or its corners. The center of your selection fills the poster.',
        onChange(region) { state.crop = region; redraw(); },
        onApply() { show('design'); slot('tabs').querySelector<HTMLElement>('[aria-selected="true"]')?.focus(); },
      });
      disposeTool = cropper.dispose;
    }
    if (mode === 'compare') disposeTool = compare(tool, state.photo, canvas.toDataURL());
  }
  const tabSettings = () => ({
    ariaLabel: 'Poster tools', value: mode, onChange: show,
    options: [{ value: 'design', label: 'Design' }, { value: 'crop', label: 'Crop' }, { value: 'compare', label: 'Compare' }],
  });
  const tabs = createTabSelector(slot('tabs'), tabSettings());
  const reset = createActionButton(slot('reset'), {
    kind: 'standard', content: 'Reset poster', onClick() {
      state = initial();
      photo.update(photoSettings());
      title.update(titleSettings());
      picker.update(dateSettings());
      tint.update(tintSettings());
      sun.update(sunSettings());
      colors.sky.update(color('sky'));
      colors.shade.update(color('shade'));
      redraw();
      show('design');
    },
  });
  const save = createActionButton(slot('save'), {
    kind: 'standard', content: 'Save PNG', onClick() {
      const link = document.createElement('a');
      link.href = canvas.toDataURL();
      link.download = 'travel-poster.png';
      link.click();
    },
  });
  redraw();
  return () => {
    disposeTool?.();
    for (const control of [save, reset, tabs, sun, tint, picker, photo, title, colors.sky, colors.shade]) control.dispose();
  };
}
