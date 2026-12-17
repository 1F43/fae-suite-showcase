import { resolve } from 'node:path';
import { existsSync, readFileSync, realpathSync } from 'node:fs';

const ui = realpathSync(resolve(import.meta.dirname, '../node_modules/@fae-suite/ui/dist')).replaceAll('\\', '/');
const controls = {
  'applicationTabs/view': ['ApplicationTabControl'],
  'fileTree/view': ['FileTree'],
  filePicker: ['FilePicker', 'DropZone'],
  imageViewer: ['Image'],
  imageComparison: ['ImageComparison'],
  imageCropper: ['ImageCropper'],
  colorPicker: ['ColorPicker'],
  codeBlock: ['CodeBlock'],
  temporalPicker: ['TemporalPicker'],
  sliders: ['Slider'],
  checkTree: ['CheckTree'],
  buttonGroup: ['ButtonGroup'],
  section: ['Section'],
  oneTimePassword: ['CredentialInputs'],
  passwordInput: ['CredentialInputs'],
  choices: ['ModeToggle', 'FilterChips'],
  choiceToggle: ['ChoiceToggle'],
  optionList: ['ComboBox.virtual'],
  tabSelector: ['TabSelector'],
  multiToggle: ['TabSelector'],
  progressBar: ['ProgressBar'],
  statusControls: ['ProgressBar'],
  toolbarFlyout: ['ToolbarFlyout'],
  toolbarPanel: ['ToolbarPanel'],
  toolFlyout: ['ToolFlyout', 'CompactToolFlyout'],
  radioGroup: ['RadioGroup'],
  tagInput: ['TagInput'],
  toast: ['Toast'],
};
const styles = new Map(Object.entries(controls).map(([module, names]) =>
  [ui + '/dom/' + module + '.js', names.map(name => ui + '/styles/' + name + '.css')]));
const deferred = new Set([...styles.values()].flat());
for (const file of [...styles.keys(), ...deferred]) {
  if (!existsSync(file)) throw Error('Missing component asset ' + file);
}
const shared = new Set(['fonts', 'motion', 'theme', 'control-metrics', 'scroll'].map(name =>
  readFileSync(resolve(import.meta.dirname, '../node_modules/@fae-suite/core/styles/' + name + '.css'), 'utf8')));

function splitStyles(root) {
  const file = root.source.input.file?.replaceAll('\\', '/');
  const shell = file?.endsWith('/src/landing.css') || file?.endsWith('/src/reader.css');
  const seen = new Map();
  root.each(node => {
    const input = node.source?.input;
    if (!input?.file) return;
    if (shared.has(input.css)) {
      if (!shell || (seen.has(input.css) && seen.get(input.css) !== input.file)) node.remove();
      else seen.set(input.css, input.file);
      return;
    }
    if (!shell) return;
    const source = input.file.replaceAll('\\', '/');
    if (deferred.has(source) || source.startsWith(ui + '/styles/ApplicationTab')) node.remove();
  });
}

export function controlStyles() {
  return {
    name: 'control-styles',
    config() {
      const plugins = [{ postcssPlugin: 'split-control-styles', Once: splitStyles }];
      return { css: { postcss: { plugins } } };
    },
    transform(code, id) {
      const files = styles.get(id);
      if (files) return files.map(file => 'import ' + JSON.stringify(file) + ';').join('\n') + '\n' + code;
    },
  };
}
