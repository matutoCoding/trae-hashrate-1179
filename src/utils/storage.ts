const STORAGE_PREFIX = 'bdc_registry_';

export const storage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      const fullKey = STORAGE_PREFIX + key;
      const value = localStorage.getItem(fullKey);
      if (value === null || value === undefined) {
        return defaultValue;
      }
      return JSON.parse(value) as T;
    } catch {
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      const fullKey = STORAGE_PREFIX + key;
      localStorage.setItem(fullKey, JSON.stringify(value));
    } catch {
      console.warn('[Storage] 保存失败', key);
    }
  },

  remove(key: string): void {
    try {
      const fullKey = STORAGE_PREFIX + key;
      localStorage.removeItem(fullKey);
    } catch {
      // ignore
    }
  }
};

export const nowString = (): string => {
  return new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-');
};
