/**
 * Whether the open certificate was opened from its month page (rather than from a shared link).
 * Closing it then steps back in history, so the browser's Back button and the close button do the
 * same thing.
 */
let openedInPage = false;

export function markOpenedInPage() {
  openedInPage = true;
}

export function consumeOpenedInPage() {
  const v = openedInPage;
  openedInPage = false;
  return v;
}
