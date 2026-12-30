import type { Role, ServiceCategory, User, VehicleDetails } from '@/types';
import { DEMO_OTP } from '@/constants';
import type { AuthService, CustomerService, TechnicianService } from '../contracts';
import { ServiceError } from '../contracts';
import type { Database, MockDatabase } from './database';
import { must, publicUser, uid } from './helpers';
import { hashPassword } from './password';

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function assertEmailFree(db: Database, email: string, exceptId?: string) {
  if (db.users.some((u) => u.id !== exceptId && sameEmail(u.email, email))) {
    throw new ServiceError('An account with this email already exists. Log in instead.');
  }
}

export class MockAuthService implements AuthService {
  constructor(private db: MockDatabase) {}

  currentUser(role: Role) {
    return this.db.read((db) => {
      const user = db.users.find((u) => u.id === db.sessions[role]);
      return user ? publicUser(user) : null;
    });
  }

  login({ email, password, role }: { email: string; password: string; role: Role }) {
    return this.db.write((db) => {
      const user = db.users.find((u) => sameEmail(u.email, email));
      if (!user || user.passwordHash !== hashPassword(password)) {
        throw new ServiceError('Email or password is incorrect.');
      }
      if (user.role !== role) throw new ServiceError(`This is a ${user.role} account. Use the ${user.role} login.`);
      db.sessions[role] = user.id;
      return publicUser(user);
    });
  }

  register(input: { name: string; email: string; phone: string; password: string }) {
    return this.db.write((db) => {
      assertEmailFree(db, input.email);
      const user = {
        id: uid('cus'), role: 'customer' as const, name: input.name.trim(), email: input.email.trim(),
        phone: input.phone, phoneVerified: false, createdAt: new Date().toISOString(),
        passwordHash: hashPassword(input.password),
      };
      db.users.push(user);
      db.sessions.customer = user.id;
      return publicUser(user);
    });
  }

  logout(role: Role) { return this.db.write((db) => { delete db.sessions[role]; }); }

  requestOtp(_userId: string) { return this.db.read(() => ({ demoCode: DEMO_OTP })); }

  verifyOtp(userId: string, code: string) {
    return this.db.write((db) => {
      if (code !== DEMO_OTP) throw new ServiceError('That code doesn’t match. Check the code shown above.');
      const user = must(db.users.find((u) => u.id === userId), 'Account not found.');
      user.phoneVerified = true;
      return publicUser(user);
    });
  }
}

export class MockCustomerService implements CustomerService {
  constructor(private db: MockDatabase) {}

  list() { return this.db.read((db) => db.users.filter((u) => u.role === 'customer').map(publicUser)); }

  get(id: string) {
    return this.db.read((db) => {
      const user = db.users.find((u) => u.id === id && u.role === 'customer');
      return user ? publicUser(user) : null;
    });
  }

  updateProfile(id: string, patch: Pick<User, 'name' | 'email' | 'phone'>) {
    return this.db.write((db) => {
      assertEmailFree(db, patch.email, id);
      const user = must(db.users.find((u) => u.id === id), 'Account not found.');
      if (user.phone !== patch.phone) user.phoneVerified = false;
      Object.assign(user, patch);
      return publicUser(user);
    });
  }

  listVehicles(customerId?: string) {
    return this.db.read((db) => db.vehicles.filter((v) => !customerId || v.customerId === customerId));
  }

  saveVehicle(customerId: string, details: VehicleDetails, id?: string) {
    return this.db.write((db) => {
      const clash = db.vehicles.some((v) => v.customerId === customerId && v.registration === details.registration && v.id !== id);
      if (clash) throw new ServiceError('You have already added a vehicle with this registration.');
      if (id) {
        const vehicle = must(db.vehicles.find((v) => v.id === id && v.customerId === customerId), 'Vehicle not found.');
        return Object.assign(vehicle, details);
      }
      const vehicle = { ...details, id: uid('veh'), customerId };
      db.vehicles.push(vehicle);
      return vehicle;
    });
  }

  removeVehicle(customerId: string, id: string) {
    return this.db.write((db) => {
      db.vehicles = db.vehicles.filter((v) => !(v.id === id && v.customerId === customerId));
    });
  }
}

export class MockTechnicianService implements TechnicianService {
  constructor(private db: MockDatabase) {}

  list() { return this.db.read((db) => db.technicians); }
  get(id: string) { return this.db.read((db) => db.technicians.find((t) => t.id === id) ?? null); }

  setAvailability(id: string, available: boolean) {
    return this.db.write((db) => {
      const tech = must(db.technicians.find((t) => t.id === id), 'Technician not found.');
      tech.available = available;
      return tech;
    });
  }

  updateProfile(id: string, patch: { phone: string; areaId: string; skills: ServiceCategory[] }) {
    return this.db.write((db) => {
      const tech = must(db.technicians.find((t) => t.id === id), 'Technician not found.');
      const user = must(db.users.find((u) => u.id === id), 'Account not found.');
      user.phone = patch.phone;
      return Object.assign(tech, patch);
    });
  }
}
