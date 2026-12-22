# Release Notes

## 2.0.0 (unreleased)

- Published as built JavaScript (ES module and UMD) with type declarations; it was TypeScript source only, and
  the package's `index.ts` exported a string (`'./src/main'`) instead of the class.
- No dependency on `@stepanenko3/js-utils` any more (the two packages depended on each other).
- Optional default styles: `@stepanenko3/js-toast/style.css`.
- `Toast.show()` returns the toast element, or `null` for a duplicate.
- Fixed: closing a toast by hand left its timer running, so `onclose` ran twice.
- Fixed: a toast with a title was never detected as a duplicate.
- Fixed: a toast without `duration` was removed when the mouse left it.
- Fixed: an unknown `position` threw after the element was already added to the page.
- Fixed: an empty `class.title` threw.
- Removed: the close button's `onclose` attribute handling (eval); the button never had that attribute.
- Built with Vite 8 and TypeScript 7; tests (Vitest, jsdom) and CI. License field corrected to MIT (as LICENSE.md).
