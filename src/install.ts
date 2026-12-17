/** Formats installation and script commands for the supported package managers. */

export const managers = [
  { name: 'npm', command: 'npm install', init: 'npm init -y', run: 'npm run', lockfile: 'package-lock.json' },
  { name: 'pnpm', command: 'pnpm add', init: 'pnpm init', run: 'pnpm run', lockfile: 'pnpm-lock.yaml' },
  { name: 'Yarn', command: 'yarn add', init: 'yarn init -y', run: 'yarn run', lockfile: 'yarn.lock' },
  { name: 'Bun', command: 'bun add', init: 'bun init -y', run: 'bun run', lockfile: 'bun.lock or bun.lockb' },
] as const;

export function terminalCommands(source: string, manager: typeof managers[number]) {
  return source.split('\n').map(line => {
    if (line === 'npm init -y') return manager.init;
    if (line === 'npm install') return manager.name.toLowerCase() + ' install';
    if (line.startsWith('npm install ')) return manager.command + line.slice('npm install'.length);
    if (line.startsWith('npm run ')) {
      const args = line.slice('npm run '.length);
      return manager.run + ' ' + (manager.name === 'npm' ? args : args.replace(' -- ', ' '));
    }
    throw Error('Missing package manager variants for ' + line);
  }).join('\n');
}
