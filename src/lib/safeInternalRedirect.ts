export function safeInternalRedirect(value: string | null, origin: string): string | null {
  if (!value || value !== value.trim() || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return null;
  }
  if (/[\u0000-\u001f\u007f]/.test(value)) return null;

  try {
    const appOrigin = new URL(origin).origin;
    const target = new URL(value, appOrigin);
    if (target.origin !== appOrigin) return null;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return null;
  }
}