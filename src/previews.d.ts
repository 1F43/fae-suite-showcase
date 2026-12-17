interface Preview {
  mount(host: HTMLElement, id: string): void | (() => void);
}

export type Previews = Record<string, (id: string) => Promise<Preview>>;
