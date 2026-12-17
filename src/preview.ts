/** Mounts the selected preview and manages its host. */

import type { Framework } from '@fae-suite/docs/example';
import type { ExampleModule } from 'virtual:showcase-examples';
import type { PreviewOptions } from '@fae-suite/docs/example';

type Preview = (host: HTMLElement, exampleOptions: PreviewOptions) => (() => void) | Promise<() => void>;
const runners: Record<Exclude<Framework, 'typescript'>, (example: ExampleModule) => Promise<Preview>> = {
  async react(example) {
    const [{ createElement }, { createRoot }, { flushSync }] = await Promise.all([
      import('react'), import('react-dom/client'), import('react-dom'),
    ]);
    return (host, exampleOptions) => {
      const root = createRoot(host);
      flushSync(() => root.render(createElement(example.default as import('react').ComponentType<{ exampleOptions: PreviewOptions }>,
        { exampleOptions })));
      return () => root.unmount();
    };
  },
  async vue(example) {
    const { createApp } = await import('vue');
    return (host, exampleOptions) => {
      const app = createApp(example.default as import('vue').Component,
        Object.keys(exampleOptions.read()).length ? { exampleOptions } : undefined);
      app.mount(host);
      return () => app.unmount();
    };
  },
  async angular(example) {
    const { createApplication, createComponent, provideZonelessChangeDetection } = await import('./angularRuntime');
    return async (host, exampleOptions) => {
      const app = await createApplication({ providers: [provideZonelessChangeDetection()] });
      try {
        const component = createComponent(example.default as import('@angular/core').Type<unknown>, {
          hostElement: host, environmentInjector: app.injector,
        });
        if ('exampleOptions' in (component.instance as object)) component.setInput('exampleOptions', exampleOptions);
        app.attachView(component.hostView);
        app.tick();
        return () => app.destroy();
      } catch (error) {
        app.destroy();
        throw error;
      }
    };
  },
  async element(example) {
    return (host, exampleOptions) => {
      host.innerHTML = example.markup!;
      const stop = example.connectExample!(host.firstElementChild as HTMLElement, exampleOptions);
      return () => { stop?.(); host.replaceChildren(); };
    };
  },
};


export async function createPreview(framework: Framework, example: ExampleModule): Promise<Preview> {
  return framework === 'typescript' ? example.mountExample! : runners[framework](example);
}
