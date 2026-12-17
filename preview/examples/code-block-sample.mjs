/** Shows code block sample with labelledby handling in a working example. */

export const gallerySource = `<link rel="stylesheet" href="gallery.css">

<main class="gallery" aria-labelledby="gallery-title">
  <header class="gallery-header">
    <h1 id="gallery-title">Lakes of the Alps</h1>
    <p>Two stops for a day in the mountains.</p>
  </header>

  <div class="gallery-grid">
    <figure class="photo">
      <img
        src="/photos/lake-braies.jpg"
        alt="Pale peaks rising above the turquoise water of Lake Braies"
        width="640"
        height="420">
      <figcaption>
        <h2>Lake Braies</h2>
        <p>Dolomites, Italy</p>
      </figcaption>
      <details>
        <summary>Trail notes</summary>
        <p>Follow the footpath along the shore. The reflections are clearest before the wind picks up.</p>
      </details>
    </figure>

    <figure class="photo">
      <img
        src="/photos/alpine-lake.jpg"
        alt="Snow-covered mountains reflected in an alpine lake"
        width="640"
        height="420">
      <figcaption>
        <h2>Alpine lake</h2>
        <p>Swiss Alps</p>
      </figcaption>
      <details>
        <summary>Trail notes</summary>
        <p>Bring an extra layer for the exposed stretch above the lake.</p>
      </details>
    </figure>
  </div>
</main>`;

export const galleryStyles = `:root {
  --background: var(--surface-primary);
  --surface: var(--surface-secondary);
  --text: var(--text-primary);
  --muted: var(--text-secondary);
  --border: var(--border-color);
  --accent: var(--accent-color);
  --radius: var(--corner-radius);
  --gap: var(--space-8);

  font: var(--font-size)/var(--line-height-body) var(--font-family-base);
  background: var(--background);
  color: var(--text);
}

body {
  margin: 0;
}

.gallery {
  max-inline-size: var(--preview-gallery-width);
  margin-inline: auto;
  padding: var(--gap);
}

.gallery-header {
  margin-block-end: var(--gap);
}

h1, h2, p {
  margin: 0;
}

h1 {
  font-size: calc(1.5 * var(--font-size));
  line-height: var(--line-height-tight);
}

h2 {
  font-size: var(--font-size);
}

p {
  color: var(--muted);
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--preview-photo-width)), 1fr));
  gap: var(--gap);
}

.photo {
  margin: 0;
  overflow: clip;
  border: var(--border-width) solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.photo img {
  display: block;
  inline-size: 100%;
  block-size: auto;
  aspect-ratio: 3 / 2;
  object-fit: cover;
}

figcaption, details {
  padding: calc(var(--gap) / 2) var(--gap);
}

details {
  border-block-start: var(--border-width) solid var(--border);
}

summary {
  cursor: pointer;
  color: var(--accent);
}

summary:focus-visible {
  outline: var(--focus-ring-width) solid var(--accent);
}`;
