/** Shows how to configure buttons model with variant, icon, and disabled. */

import type { IconName } from '@fae-suite/ui';
import './buttons.css';

export interface Options {
  read(): Record<string, unknown>;
  subscribe(refresh: () => void): () => void;
}

const exampleProps = {
  variant: 'both',
  icon: 'custom',
  disabled: false,
};

export function customIcon() {
  const star = document.createElement('span');
  star.textContent = '✦';
  return star;
}

export function createGallery<T>(custom: () => T, refresh: () => void) {
  const selected = new Set(['Visibility']);
  const customIcons = [custom(), custom()];
  let message = 'Both styles share the same toggle state.';
  let clicks = 0;
  return (options?: Options) => {
    const { variant, icon, disabled } = { ...exampleProps, ...options?.read() };
    const variants = (['transparent', 'bordered'] as const).filter(style => variant === 'both' || style === variant);
    function action(label: string, name?: IconName) {
      return {
        label,
        buttons: variants.map((variant, index) => ({
          label, variant, disabled, tooltip: label,
          icon: name ?? customIcons[index],
          onClick() {
            message = label + ' clicked · ' + ++clicks + (clicks === 1 ? ' action' : ' actions');
            refresh();
          },
        })),
      };
    }
    function toggle(label: string, icon: IconName, activeIcon?: IconName) {
      const active = selected.has(label);
      return {
        label,
        buttons: variants.map(variant => ({
          label, variant, disabled, tooltip: label, icon, activeIcon, active,
          onClick() {
            if (active) selected.delete(label);
            else selected.add(label);
            message = label + (active ? ' off' : ' on');
            refresh();
          },
        })),
      };
    }
    return {
      actions: [action('Add', 'AddIcon'), action('Help', 'HelpIcon'), action('Close', 'CloseIcon'),
        icon === 'custom' ? action('Custom') : action(icon.replace(/Icon$/, ''), icon as IconName)],
      toggles: [toggle('Favorite', 'FavoriteIcon'), toggle('Visibility', 'VisibilityIcon'),
        toggle('Playback', 'PlayIcon', 'PauseIcon'), toggle('Folder', 'FolderIcon', 'FolderOpenIcon')],
      message,
    };
  };
}
