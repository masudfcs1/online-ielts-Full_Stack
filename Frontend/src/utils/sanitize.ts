import DOMPurify from 'dompurify';

export function sanitizeHtml(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
  });
}

export function stripHtmlToText(html: string): string {
  const clean = sanitizeHtml(html);
  if (typeof document === 'undefined') {
    return clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const div = document.createElement('div');
  div.innerHTML = clean;
  return (div.textContent || div.innerText || '').replace(/\s+/g, ' ').trim();
}
