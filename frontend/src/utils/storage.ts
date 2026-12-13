export function readLocal<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem(`campuscode:${key}`) ?? "null") ??
      fallback
    );
  } catch {
    return fallback;
  }
}
export function writeLocal(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(`campuscode:${key}`, JSON.stringify(value));
    return true;
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
    return false;
  }
}
export function removeLocal(key: string) {
  try {
    localStorage.removeItem(`campuscode:${key}`);
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
  }
}
export function clearDrafts(scope: string) {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(`campuscode:draft:${scope}:`))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
  }
}
