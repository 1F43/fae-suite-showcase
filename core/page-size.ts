/** Mounts a page size control backed by a shared state primitive. */

import { ControllableValue } from '@fae-suite/core/state';

export function mount(host: HTMLElement) {
  const size = new ControllableValue(25);
  const button = document.createElement('button');
  button.type = 'button';
  function render() {
    button.textContent = 'Page size ' + size.value;
  }
  button.onclick = () => {
    size.set(size.value + 25);
    render();
  };
  render();
  host.append(button);
  return () => button.remove();
}
