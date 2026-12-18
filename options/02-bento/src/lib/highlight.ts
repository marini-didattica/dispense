import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import python from 'highlight.js/lib/languages/python';

hljs.registerLanguage('python', python);
hljs.registerLanguage('cpp', cpp);

const LANG_LABELS: Record<string, string> = {
  python: 'Python',
  cpp: 'C++',
  text: 'Testo',
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function highlightCode(code: string, lang: string): string {
  if (lang === 'python' || lang === 'cpp') {
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return escapeHtml(code);
    }
  }
  return escapeHtml(code);
}

export function langLabel(lang: string): string {
  return LANG_LABELS[lang] ?? lang;
}
