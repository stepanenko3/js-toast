# Toasts for Javascript and Typescript

## Installation

```bash
npm i @stepanenko3/js-toast
```

## Usage

```js
import Toast from '@stepanenko3/js-toast';
// Optional default styles (or style the classes below yourself):
import '@stepanenko3/js-toast/style.css';

Toast.show({
    title: 'Saved',
    content: 'Your changes were saved.',
    position: 'bottom-right',
    duration: 5000,
    showclose: true,
    progressbar: 'bottom',
    onclose: () => console.log('closed'),
});
```

`Toast.show()` returns the toast element, or `null` when the same title and content are already shown in that
position (`preventDuplicate`, on by default; the shown one restarts its timer).

Without a bundler: `<script src="https://unpkg.com/@stepanenko3/js-toast/dist/js-toast.umd.cjs"></script>`
gives a global `Toast`.

## Options

| Option | Default | |
| --- | --- | --- |
| `title`, `content` | `''` | HTML strings (do not pass untrusted input) |
| `position` | `'top-right'` | `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right` |
| `duration` | `5000` | ms; `0` keeps the toast until it is closed |
| `unfocusduration` | `1000` | ms before removal after the mouse leaves it (hovering pauses the timer) |
| `showclose` | `false` | close button |
| `progressbar` | `'hidden'` | `top`, `bottom` or `hidden` |
| `width`, `margin` | `350`, `10` | px |
| `backgroundColor` | `'#fff'` | sets `--vtoast-bg` |
| `elementsStyle` | `'dark'` | adds `vtoast--dark` or `vtoast--light` |
| `opacity` | `'1'` | |
| `preventDuplicate` | `true` | |
| `onclose` | `() => {}` | called once when the toast starts to close |
| `class.title` | `'vtoast__title'` | classes of the title |

## Classes

`.vtoast` (with `--{position}`, `--dark`/`--light`, `--in` while it appears and `--out` while it closes),
`.vtoast__content`, `.vtoast__title`, `.vtoast__close`, `.progressbar` and `.progressbar__line`.
The element needs `position: fixed`; `style.css` has a complete default look.

## Development

```bash
npm ci
npm test
npm run build
```
