const gallery = document.querySelector('#gallery');
const more = document.querySelector('#more');
const viewer = document.querySelector('#viewer');
const content = document.querySelector('#view-content');
const position = document.querySelector('#position');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
let shown = 0;
let active = 0;
let opener;

function image(src, alt) {
  const element = document.createElement('img');
  element.src = '../' + src;
  element.alt = alt;
  return element;
}

function memory(item) {
  const quote = document.createElement('blockquote');
  for (const line of item.paragraphs.filter(Boolean)) {
    const paragraph = document.createElement('p');
    paragraph.textContent = line;
    quote.append(paragraph);
  }
  return quote;
}

function show(index) {
  active = index;
  const item = archive[index];
  position.textContent = `${index + 1} of ${archive.length}`;
  previous.disabled = index === 0;
  next.disabled = index === archive.length - 1;
  if (item.kind === 'Photo') {
    content.replaceChildren(image(item.src, item.alt || `Gallery photo ${index + 1}`));
  } else if (item.kind === 'Text') {
    content.replaceChildren(memory(item));
  } else if (item.src.startsWith('media/')) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.src = '../' + item.src;
    if (item.poster) video.poster = '../' + item.poster;
    content.replaceChildren(video);
  } else {
    const link = document.createElement('a');
    link.href = item.src;
    link.textContent = 'Watch this video on YouTube';
    link.target = '_blank';
    link.rel = 'noopener';
    content.replaceChildren(link);
  }
}

function appendBatch() {
  const end = Math.min(shown + 48, archive.length);
  const batch = document.createDocumentFragment();
  for (let index = shown; index < end; index += 1) {
    const item = archive[index];
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile';
    const label = item.kind === 'Text' ? 'Written memory' : item.kind;
    tile.setAttribute('aria-label', `${label} ${index + 1}`);
    if (item.kind === 'Text') {
      tile.classList.add('memory');
      tile.textContent = item.paragraphs.filter(Boolean).join(' ');
    } else {
      const thumb = item.kind === 'Photo' ? item.src : item.poster;
      if (thumb) {
        const preview = image(thumb, '');
        preview.loading = 'lazy';
        preview.decoding = 'async';
        tile.append(preview);
      }
      if (item.kind === 'Video') {
        const tag = document.createElement('span');
        tag.textContent = 'Video';
        tile.append(tag);
      }
    }
    tile.addEventListener('click', () => {
      opener = tile;
      show(index);
      viewer.showModal();
      document.querySelector('#close').focus();
    });
    batch.append(tile);
  }
  gallery.append(batch);
  shown = end;
  more.hidden = shown >= archive.length;
}

more.addEventListener('click', appendBatch);
document.querySelector('#close').addEventListener('click', () => viewer.close());
previous.addEventListener('click', () => show(active - 1));
next.addEventListener('click', () => show(active + 1));
viewer.addEventListener('close', () => {
  content.replaceChildren();
  opener?.focus();
});
viewer.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLVideoElement) return;
  if (event.key === 'ArrowLeft' && !previous.disabled) {
    event.preventDefault();
    show(active - 1);
  }
  if (event.key === 'ArrowRight' && !next.disabled) {
    event.preventDefault();
    show(active + 1);
  }
});
appendBatch();
