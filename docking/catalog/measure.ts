/** Provides observer for measure. */

import './measure.css';

export function measurePane(host: HTMLElement) {
  const label = host.appendChild(host.ownerDocument.createElement('span'));
  label.className = 'example-pane-size';
  const observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    label.textContent = Math.round(width) + ' × ' + Math.round(height) + ' px';
  });
  observer.observe(host);
  return () => {
    observer.disconnect();
    label.remove();
  };
}
