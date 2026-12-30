export interface StorageAdapter {
  read(key: string): string | null;
  write(key: string, value: string): void;
  /** Called when another tab changes the key. */
  onExternalChange?(key: string, listener: () => void): void;
}

export function memoryStorage(): StorageAdapter {
  const map = new Map<string, string>();
  return { read: (k) => map.get(k) ?? null, write: (k, v) => void map.set(k, v) };
}

/** localStorage, falling back to memory where the browser blocks it. */
export function browserStorage(): StorageAdapter {
  try {
    localStorage.setItem('alsafa.probe', '1');
    localStorage.removeItem('alsafa.probe');
  } catch {
    return memoryStorage();
  }
  return {
    read: (k) => localStorage.getItem(k),
    write: (k, v) => localStorage.setItem(k, v),
    onExternalChange: (key, listener) =>
      window.addEventListener('storage', (e) => { if (e.key === key || e.key === null) listener(); }),
  };
}
