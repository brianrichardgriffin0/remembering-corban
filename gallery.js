const opening = document.querySelector('#gallery-opening');
const continuation = document.querySelector('#gallery-more');
// The opening mosaic uses the tile positions from the original gallery.
const openingBoxes = [
  [0.0, 0.0, 203.0, 370.0],
  [208.0, 0.0, 204.0, 370.0],
  [0.0, 375.0, 412.0, 232.0],
  [417.0, 0.0, 493.0, 277.0],
  [417.0, 282.0, 244.0, 325.0],
  [666.0, 282.0, 244.0, 325.0],
  [915.0, 0.0, 535.0, 301.0],
  [915.0, 306.0, 535.0, 301.0],
  [0.0, 612.299, 132.0, 291.0],
  [137.0, 612.299, 518.0, 291.0],
  [0.0, 908.299, 655.0, 274.0],
  [660.0, 612.299, 194.0, 345.0],
  [859.0, 612.299, 194.0, 345.0],
  [660.0, 962.299, 393.0, 220.0],
  [1058.0, 612.299, 193.0, 345.0],
  [1256.0, 612.299, 194.0, 345.0],
  [1058.0, 962.299, 392.0, 220.0],
  [0.0, 1187.644, 307.0, 545.0],
  [312.0, 1187.644, 306.0, 545.0],
  [623.0, 1187.644, 164.0, 291.0],
  [792.0, 1187.644, 163.0, 291.0],
  [623.0, 1483.644, 332.0, 249.0],
  [960.0, 1187.644, 133.0, 264.0],
  [1098.0, 1187.644, 352.0, 264.0],
  [960.0, 1456.644, 490.0, 276.0],
];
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
  const openingBatch = document.createDocumentFragment();
  const nextBatch = document.createDocumentFragment();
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
        preview.loading = index < 8 ? 'eager' : 'lazy';
        preview.decoding = 'async';
        tile.append(preview);
      }
      if (item.kind === 'Video') {
        const tag = document.createElement('span');
        tag.className = 'play-icon';
        tag.setAttribute('aria-hidden', 'true');
        tile.append(tag);
      }
    }
    tile.addEventListener('click', () => {
      opener = tile;
      show(index);
      viewer.showModal();
      document.querySelector('#close').focus();
    });
    const ratio = item.kind === 'Text' ? 2.4 : item.w / item.h;
    tile.dataset.ratio = ratio;
    if (ratio > 1.3) tile.classList.add('wide');
    const box = openingBoxes[index];
    if (box) {
      const [x, y, width, height] = box;
      tile.style.setProperty('--x', `${x / 14.5}%`);
      tile.style.setProperty('--y', `${y / 17.33}%`);
      tile.style.setProperty('--w', `${width / 14.5}%`);
      tile.style.setProperty('--h', `${height / 17.33}%`);
      openingBatch.append(tile);
    } else {
      nextBatch.append(tile);
    }
  }
  opening.append(openingBatch);
  continuation.append(nextBatch);
  sizeTiles();
  shown = end;
  more.hidden = shown >= archive.length;
}

function sizeTiles() {
  const columns = Number(getComputedStyle(continuation).getPropertyValue('--columns'));
  const gap = 5;
  const cell = (continuation.clientWidth - (columns - 1) * gap) / columns;
  const mobile = columns === 2;
  const maxHeight = mobile ? 360 : 520;
  const tiles = mobile ? document.querySelectorAll('#gallery .tile') : continuation.children;
  for (const tile of tiles) {
    const wide = tile.classList.contains('wide');
    const span = wide && (!mobile || tile.classList.contains('memory')) ? 2 : 1;
    const width = cell * span + gap * (span - 1);
    const height = Math.min(maxHeight, Math.max(85, width / Number(tile.dataset.ratio)));
    tile.style.gridRowEnd = `span ${Math.round((height + gap) / gap)}`;
  }
}

let galleryWidth = 0;
new ResizeObserver(([entry]) => {
  if (entry.contentRect.width === galleryWidth) return;
  galleryWidth = entry.contentRect.width;
  sizeTiles();
}).observe(continuation);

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
