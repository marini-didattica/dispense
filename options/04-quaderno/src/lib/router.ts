import { ref } from 'vue';

function normalize(pathname: string): string {
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}` : '/';
}

export const routePath = ref<string>(normalize(window.location.pathname));

export function editionUrl(port: number): string {
  const host = window.location.hostname || 'localhost';
  return `${window.location.protocol}//${host}:${port}${window.location.pathname}${window.location.search}${window.location.hash}`;
}

export function navigate(to: string): void {
  window.history.pushState({}, '', to);
  routePath.value = normalize(to);
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function handleLink(event: MouseEvent, to: string): void {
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
  routePath.value = normalize(window.location.pathname);
  window.scrollTo({ top: 0, behavior: 'auto' });
});
