/** Runs preview updates while the host is visible and stops the stream when it is detached. */

import dataset from './data/stream.ts?raw';
import { chartExample, colorProps, observeTheme, radiusProp } from './preview';
import { stream } from './stream';
import source from './stream.ts?raw';

export function mount(host: HTMLElement) {
  const code = "import { stream } from './stream';\n" +
    '\nconst live = stream(host);\n\n// On unmount\nlive.dispose();';
  return chartExample(host, 'Live stereo field', code, (plot, _, props) => {
    props.files['data.ts'] = dataset;
    props.files['stream.ts'] = source.replace('./data/stream', './data');
    const live = stream(plot);
    let running = true, channels = 48, batch = 512, speed = 60;
    props.samples.playback(value => live.run(running = value));
    props.number('Channels', channels, { min: 8, max: 128, step: 8 }, value => live.channels(channels = value));
    props.number('Updates per batch', batch, { min: 64, max: 16384, step: 64 }, value => live.batch(batch = value));
    props.number('Target batches/s', speed, { min: 5, max: 120, step: 5 }, value => live.speed(speed = value));
    props.source(() => code.replace('const live = stream(host);', () =>
      'const live = stream(host);\nlive.channels(' + channels + ');\nlive.batch(' + batch +
      ');\nlive.speed(' + speed + ');\nlive.run(' + running + ');'));
    radiusProp(props, plot, live.refreshTheme, 'Bar corners (px)');
    colorProps(plot, props, { Left: 'positive', Right: 'accent' });
    const stop = observeTheme(live.refreshTheme, plot);
    return () => { stop(); live.dispose(); };
  });
}
