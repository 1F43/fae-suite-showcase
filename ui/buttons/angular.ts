/** Shows how to configure angular with selector, standalone, and imports. */

import { Component, signal } from '@angular/core';
import { IconButton, IconToggleButton } from '@fae-suite/ui/angular';
import { createGallery, customIcon, type Options } from './model';

@Component({
  selector: 'ui-example-page',
  standalone: true,
  imports: [IconButton, IconToggleButton],
  inputs: ['exampleOptions'],
  template: `
    <div class="button-gallery">
      <section>
        <h2>Actions</h2>
        @for (item of gallery().actions; track item.label) {
          <div class="button-sample">
            @for (button of item.buttons; track button.variant) {
              <ui-icon-button [settings]="button" />
            }
            <span>{{item.label}}</span>
          </div>
        }
      </section>
      <section>
        <h2>Toggles</h2>
        @for (item of gallery().toggles; track item.label) {
          <div class="button-sample">
            @for (button of item.buttons; track button.variant) {
              <ui-icon-toggle-button [settings]="button" />
            }
            <span>{{item.label}}</span>
          </div>
        }
      </section>
      <output>{{gallery().message}}</output>
    </div>`,
})
export default class Example {
  exampleOptions?: Options;
  read = createGallery(customIcon, () => this.refresh());
  gallery = signal(this.read());
  stop?: () => void;
  refresh() { this.gallery.set(this.read(this.exampleOptions)); }
  ngOnInit() {
    this.refresh();
    this.stop = this.exampleOptions?.subscribe(() => this.refresh());
  }
  ngOnDestroy() { this.stop?.(); }
}
