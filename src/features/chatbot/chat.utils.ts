/**
 * Links come from the assistant, so treat them as untrusted: only same-app paths
 * are rendered (no external URLs, protocol-relative URLs or javascript: schemes).
 */
export function isSafeInternalPath(to: string) {
  return to.startsWith('/') && !to.startsWith('//') && !/[\s\\<>"']/.test(to)
}
