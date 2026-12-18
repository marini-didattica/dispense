import { writable } from 'svelte/store';

function normalize(pathname: string): string {
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}` : '/';
}

export const routePath = writable<string>(normalize(window.location.pathname));

export function editionUrl(port: number): string {
  const host = window.location.hostname || 'localhost';
  return `${window.location.protocol}//${host}:${port}${window.location.pathname}${window.location.search}${window.location.hash}`;
}

export function navigate(to: string): void {
  window.history.pushState({}, '', to);
  routePath.set(normalize(to));
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function handleLinkClick(event: MouseEvent, to: string): void {
  if (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  ) {
    return;
  }
  event.preventDefault();
  navigate(to);
}

window.addEventListener('popstate', () => {
  routePath.set(normalize(window.location.pathname));
  window.scrollTo({ top: 0, behavior: 'auto' });
});
