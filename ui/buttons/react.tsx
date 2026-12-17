/** Mounts the same button example through the React adapter. */

import React, { useLayoutEffect, useReducer, useState } from 'react';
import { IconButton, IconToggleButton } from '@fae-suite/ui/react';
import { createGallery, type Options } from './model';

export default function Example({ exampleOptions }: { exampleOptions?: Options }) {
  const [, refresh] = useReducer(n => n + 1, 0);
  const [read] = useState(() => createGallery(() => <span>✦</span>, refresh));
  useLayoutEffect(() => exampleOptions?.subscribe(refresh), [exampleOptions]);
  const { actions, toggles, message } = read(exampleOptions);
  return (
    <div className="button-gallery">
      <section>
        <h2>Actions</h2>
        {actions.map(({ label, buttons }) => (
          <div className="button-sample" key={label}>
            {buttons.map(props => <IconButton key={props.variant} {...props} />)}
            <span>{label}</span>
          </div>
        ))}
      </section>
      <section>
        <h2>Toggles</h2>
        {toggles.map(({ label, buttons }) => (
          <div className="button-sample" key={label}>
            {buttons.map(props => <IconToggleButton key={props.variant} {...props} />)}
            <span>{label}</span>
          </div>
        ))}
      </section>
      <output>{message}</output>
    </div>
  );
}
