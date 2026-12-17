/** Groups the timer source files and mounts the timer example in the documentation reader. */

import { createLiveDocsCodeBlock, createDocsPreview } from '@fae-suite/docs/example';
import { viewGroups } from '../../src/source/views';
import { defaults, mount as mountTimer } from './timer';
import timer from './timer.ts?raw';
import styles from './timer.css?raw';

export const shared = [{ name: 'timer.ts', code: timer }, { name: 'timer.css', code: styles }];
export const fileGroups = viewGroups(shared, 'timer');

export function mount(host: HTMLElement) {
  const preview = createDocsPreview(host);
  const timerControl = mountTimer(preview.stage);
  const options = { ...defaults };
  const props = preview.props;
  props.section('Duration input');
  props.number('Step', options.step, { min: 1, max: 60 }, value => { options.step = value; });
  props.select('Variant', options.variant, [
    { label: 'Default', value: 'default' }, { label: 'Inline', value: 'inline' },
  ], value => { options.variant = value; });
  props.select('Unit', options.unit, [
    { label: 'None', value: '' }, { label: 's', value: 's' }, { label: 'sec', value: 'sec' },
  ], value => { options.unit = value; });
  props.select('Mouse wheel', options.wheelStep || 'off', [
    { label: 'Off', value: 'off' }, { label: 'While focused', value: 'focus' }, { label: 'On hover', value: 'hover' },
  ], value => { options.wheelStep = value === 'off' ? false : value; });
  props.toggle('Disabled', options.disabled, value => { options.disabled = value; });
  props.subscribe(() => timerControl.update({ ...options }));
  const dispose = createLiveDocsCodeBlock(host, preview, () => ({
    fileGroups: fileGroups.map(group => ({
      ...group, files: group.files.map(file => file.name === 'timer.ts' ? {
        ...file, code: timer.replace('let inputOptions = defaults;', () =>
          'let inputOptions: typeof defaults = ' + JSON.stringify(options, null, 2) + ';'),
      } : file),
    })),
  }), 'timer.ts');
  return () => { timerControl(); dispose(); };
}
