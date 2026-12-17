/** Declares the build-provided example bundles used to show copyable framework source. */

declare module 'virtual:showcase-examples' {
  export interface ExampleModule {
    default?: unknown;
    mountExample?: (host: HTMLElement, options: import('@fae-suite/docs/example').PreviewOptions) => () => void;
    markup?: string;
    connectExample?: (host: HTMLElement, options: import('@fae-suite/docs/example').PreviewOptions) => void | (() => void);
  }
  export interface SourceBundle { entry: string; files: Record<string, string> }
  interface ExampleEntry {
    load(): Promise<ExampleModule>;
    source(): Promise<SourceBundle>;
  }
  export type Variants = Record<import('@fae-suite/docs/example').Framework, ExampleEntry>;
  export interface Example {
    api: string;
    tip: string | ((values: import('@fae-suite/docs/example').OptionValues) => string);
    rows: readonly import('@fae-suite/ui').TypeTableRow[];
    fields: readonly import('@fae-suite/docs/example').OptionField[];
  }
}
