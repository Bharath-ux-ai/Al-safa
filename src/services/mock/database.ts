import type { Booking, Role, Service, Settings, Technician, Transaction, User, Vehicle } from '@/types';
import { createSeedDatabase } from '@/data/seed';
import type { ChangeFeed } from '../contracts';
import type { StorageAdapter } from './storage';

export interface Database {
  version: number;
  users: Array<User & { passwordHash: string }>;
  technicians: Technician[];
  vehicles: Vehicle[];
  services: Service[];
  bookings: Booking[];
  transactions: Transaction[];
  settings: Settings;
  /** One session per role, so a presenter can be all three people at once. */
  sessions: Partial<Record<Role, string>>;
}

const KEY = 'alsafa.prototype.v1';

/** Single source of truth behind every mock service. */
export class MockDatabase implements ChangeFeed {
  private listeners = new Set<() => void>();
  private storage: StorageAdapter;
  private latency: number;

  constructor(storage: StorageAdapter, latency = 160) {
    this.storage = storage;
    this.latency = latency;
    storage.onExternalChange?.(KEY, () => this.notify());
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  async read<T>(select: (db: Database) => T): Promise<T> {
    await this.wait();
    return select(this.load());
  }

  /** Loads fresh, applies the change, saves and notifies. Nothing is saved if `change` throws. */
  async write<T>(change: (db: Database) => T): Promise<T> {
    await this.wait();
    const db = this.load();
    const result = structuredClone(change(db));
    this.save(db);
    return result;
  }

  async reset() {
    await this.wait();
    const { sessions } = this.load();
    const db = createSeedDatabase();
    for (const role of Object.keys(sessions) as Role[]) {
      if (db.users.some((u) => u.id === sessions[role])) db.sessions[role] = sessions[role];
    }
    this.save(db);
  }

  private load(): Database {
    const raw = this.storage.read(KEY);
    if (raw) {
      try {
        const db = JSON.parse(raw) as Database;
        if (db.version === 1) return db;
      } catch { /* unreadable data falls through to a fresh seed */ }
    }
    const db = createSeedDatabase();
    this.storage.write(KEY, JSON.stringify(db));
    return db;
  }

  private save(db: Database) {
    this.storage.write(KEY, JSON.stringify(db));
    this.notify();
  }

  private notify() { this.listeners.forEach((l) => l()); }
  private wait() { return new Promise<void>((r) => setTimeout(r, this.latency)); }
}
