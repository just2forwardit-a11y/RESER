/**
 * Custom Services Store
 * Centralized persistent storage for custom services.
 * Services are NEVER auto-deleted — only admin can delete.
 */

export interface CustomService {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  isCustom: true;
  createdAt: string;
  createdBy?: string;
}

const STORAGE_KEY = 'customRateServices';

export const customServicesStore = {
  /** Get all custom services from localStorage */
  getAll(): CustomService[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  /** Save full list to localStorage */
  saveAll(services: CustomService[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(services));
      // Dispatch a custom event so other components can react immediately
      window.dispatchEvent(new CustomEvent('customServicesUpdated', { detail: services }));
    } catch (e) {
      console.error('Failed to save custom services:', e);
    }
  },

  /** Add a new custom service */
  add(service: Omit<CustomService, 'isCustom' | 'createdAt'>): CustomService {
    const existing = customServicesStore.getAll();
    const newService: CustomService = {
      ...service,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    customServicesStore.saveAll([...existing, newService]);
    return newService;
  },

  /** Update an existing custom service */
  update(id: string, updates: Partial<CustomService>): void {
    const existing = customServicesStore.getAll();
    const updated = existing.map(s => s.id === id ? { ...s, ...updates } : s);
    customServicesStore.saveAll(updated);
  },

  /** Delete a custom service — ONLY admin allowed (caller must check) */
  delete(id: string): void {
    const existing = customServicesStore.getAll();
    customServicesStore.saveAll(existing.filter(s => s.id !== id));
  },

  /** Subscribe to changes */
  subscribe(callback: (services: CustomService[]) => void): () => void {
    const handler = (e: Event) => {
      const custom = e as CustomEvent;
      callback(custom.detail);
    };
    window.addEventListener('customServicesUpdated', handler);
    // Also handle cross-tab changes
    const storageHandler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        callback(customServicesStore.getAll());
      }
    };
    window.addEventListener('storage', storageHandler);
    return () => {
      window.removeEventListener('customServicesUpdated', handler);
      window.removeEventListener('storage', storageHandler);
    };
  }
};
