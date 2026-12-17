/** Shows toasts with dismiss handling in a working example. */

import { createToast, createToastQueue, type ToastSettings } from '@fae-suite/ui';
import { el, button } from '../view';

function createNotificationExample(refresh: () => void) {
  let id = 0;
  let result = '';
  const queue = createToastQueue<{ id: string; settings: ToastSettings; duration?: number }>(3);
  queue.subscribe(refresh);

  function save() {
    result = '';
    const key = String(++id);
    function dismiss() { queue.dismiss(key); }
    queue.show({ id: key, duration: 7000, settings: {
      title: 'Collection saved', details: ['Your changes are now visible to the team.'], tone: 'success',
      onDismiss: dismiss,
      onPauseChange(paused, reason) { if (paused) queue.pause(key, reason); else queue.resume(key, reason); },
      action: { label: 'Undo', run() { result = 'Save undone'; dismiss(); } },
    } });
  }

  return Object.assign(() => ({
    save, toasts: queue.snapshot(), result,
  }), { dispose: queue.dispose });
}

export function mount(host: HTMLElement, props: Pick<ToastSettings, 'tone' | 'elevation' | 'swipeToDismiss'> = {}) {
  const card = el('div', 'compact-preview');
  host.append(card);
  const result = el('output', 'value');
  const stack = el('div', 'notification-stack');
  stack.setAttribute('aria-live', 'polite');
  const read = createNotificationExample(refresh);
  card.append(button('Show toast', read().save), result, stack);
  const toasts = new Map<string, ReturnType<typeof createToast>>();

  function refresh() {
    const current = read();
    result.textContent = current.result;
    const active = new Set(current.toasts.map(item => item.id));
    for (const [id, toast] of toasts) if (!active.has(id)) {
      toast.dispose();
      toasts.delete(id);
    }
    for (const { id, settings } of current.toasts) if (!toasts.has(id)) {
      toasts.set(id, createToast(stack, { ...settings, ...props }));
    }
  }

  refresh();
  return () => { read.dispose(); for (const toast of toasts.values()) toast.dispose(); };
}
