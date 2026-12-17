/** Shows vue configured with example options and class. */

import { defineComponent, h, onScopeDispose, shallowRef, type PropType } from 'vue';
import { IconButton, IconToggleButton } from '@fae-suite/ui/vue';
import { createGallery, customIcon, type Options } from './model';

export default defineComponent({
  props: { exampleOptions: Object as PropType<Options> },
  setup(props) {
    const refresh = () => { gallery.value = read(props.exampleOptions); };
    const read = createGallery(customIcon, refresh);
    const gallery = shallowRef(read(props.exampleOptions));
    const stop = props.exampleOptions?.subscribe(refresh);
    onScopeDispose(() => stop?.());
    return () => {
      const { actions, toggles, message } = gallery.value;
      return h('div', { class: 'button-gallery' }, [
        h('section', [h('h2', 'Actions'), ...actions.map(({ label, buttons }) =>
          h('div', { class: 'button-sample' }, [
            ...buttons.map(settings => h(IconButton, { settings })), h('span', label),
          ]))]),
        h('section', [h('h2', 'Toggles'), ...toggles.map(({ label, buttons }) =>
          h('div', { class: 'button-sample' }, [
            ...buttons.map(settings => h(IconToggleButton, { settings })), h('span', label),
          ]))]),
        h('output', message),
      ]);
    };
  },
});
