import type { Services } from '../contracts';
import { MockBookingService } from './bookings';
import { MockCatalogService, MockDemoService, MockSettingsService } from './business';
import { MockDatabase } from './database';
import { MockPaymentService } from './payments';
import { MockAuthService, MockCustomerService, MockTechnicianService } from './people';
import type { StorageAdapter } from './storage';

export function createMockServices(storage: StorageAdapter, latency?: number): Services {
  const db = new MockDatabase(storage, latency);
  return {
    auth: new MockAuthService(db),
    customers: new MockCustomerService(db),
    technicians: new MockTechnicianService(db),
    bookings: new MockBookingService(db),
    payments: new MockPaymentService(db),
    catalog: new MockCatalogService(db),
    settings: new MockSettingsService(db),
    demo: new MockDemoService(db),
    changes: db,
  };
}
