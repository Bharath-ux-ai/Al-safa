import type { Service, Settings } from '@/types';
import type { CatalogService, DemoService, SettingsService } from '../contracts';
import type { Database, MockDatabase } from './database';
import { must, uid } from './helpers';

const find = (db: Database, id: string) => must(db.services.find((s) => s.id === id), 'Service not found.');

export class MockCatalogService implements CatalogService {
  constructor(private db: MockDatabase) {}
  list() { return this.db.read((db) => db.services); }
  save(input: Omit<Service, 'id'>, id?: string) {
    return this.db.write((db) => {
      if (id) return Object.assign(find(db, id), input);
      const service = { ...input, id: uid('svc') };
      db.services.push(service);
      return service;
    });
  }
  setEnabled(id: string, enabled: boolean) {
    return this.db.write((db) => Object.assign(find(db, id), { enabled }));
  }
  setPrice(id: string, basePrice: number) {
    return this.db.write((db) => Object.assign(find(db, id), { basePrice }));
  }
}

export class MockSettingsService implements SettingsService {
  constructor(private db: MockDatabase) {}
  get() { return this.db.read((db) => db.settings); }
  update(patch: Partial<Settings>) { return this.db.write((db) => Object.assign(db.settings, patch)); }
}

export class MockDemoService implements DemoService {
  constructor(private db: MockDatabase) {}
  reset() { return this.db.reset(); }
}
