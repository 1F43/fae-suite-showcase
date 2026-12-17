import { createProgressList, createOneTimePassword, createActionButton } from '@fae-suite/ui';

export function mount(host: HTMLElement) {
  host.innerHTML = `<div class="widget"><strong>One-time password</strong><div data-steps></div>
    <div data-otp></div>
    <div class="sample-heading"><span role="status"></span><div data-clear></div></div></div>`;
  const items = ['Enter', 'Confirm', 'Done'].map(label => ({ id: label, label }));
  const progress = createProgressList(host.querySelector('[data-steps]')!, { items, label: 'Verification' });
  let value = '';
  const settings = () => ({ value, label: 'Sample code', onChange: change });
  const otp = createOneTimePassword(host.querySelector('[data-otp]')!, settings());
  function change(next: string) {
    value = next;
    otp.update(settings());
    progress.update({ label: 'Verification', items, selectedKey: !value ? 'Enter' : value.length === 6 ? 'Done' : 'Confirm' });
    host.querySelector('[role=status]')!.textContent = value.length === 6 ? 'Code complete' : value.length + ' of 6 digits';
  }
  const clear = createActionButton(host.querySelector('[data-clear]')!, { kind: 'standard', content: 'Clear', onClick: () => change('') });
  change('123');
  return () => { clear.dispose(); otp.dispose(); progress.dispose(); };
}
