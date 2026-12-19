export function scrollElementIntoViewOrTop(
  element,
  { behavior = 'smooth', block = 'start' } = {}
) {
  if (typeof window === 'undefined') return;

  try {
    if (element && typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior, block });
      return;
    }
  } catch {
    // Abaikan bila scrollIntoView tidak didukung oleh environment
  }

  const isJsdom = /jsdom/i.test(window.navigator?.userAgent || '');
  if (isJsdom) return;

  try {
    if (typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior });
    }
  } catch {
    // Guard aman untuk environment non-browser
  }
}
