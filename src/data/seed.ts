import type { Booking, BookingStatus, Settings, Technician, Transaction, User, Vehicle } from '@/types';
import type { Database } from '@/services/mock/database';
import { BOOKING_FLOW, DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/constants';
import { calculateQuote, technicianPayout } from '@/services/booking/pricing';
import { hashPassword } from '@/services/mock/password';
import { AREAS } from './areas';
import { SEED_SERVICES } from './services';

/** Small deterministic generator so every reset produces the same story. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export const DEFAULT_SETTINGS: Settings = {
  businessName: 'Al Safa 24x7 Roadside Assistance',
  supportPhone: '+91 80 0000 0247',
  supportEmail: 'help@alsafa.demo',
  address: 'Hosur Road, Koramangala, Bangalore 560095',
  acceptingBookings: true,
  priorityFee: 150,
  nightSurchargePct: 20,
  gstPct: 18,
  payoutPct: 65,
};

const customers: Array<[string, string, string]> = [
  [DEMO_ACCOUNTS.customer.name, DEMO_ACCOUNTS.customer.email, '9845000101'],
  ['Rohit Menon', 'rohit.menon@example.com', '9845000102'],
  ['Shalini Gowda', 'shalini.gowda@example.com', '9845000103'],
  ['Arjun Shetty', 'arjun.shetty@example.com', '9845000104'],
  ['Nikhat Fathima', 'nikhat.fathima@example.com', '9845000105'],
  ['Vivek Iyer', 'vivek.iyer@example.com', '9845000106'],
  ['Deepa Kulkarni', 'deepa.kulkarni@example.com', '9845000107'],
];

const vehicles: Array<Omit<Vehicle, 'id'>> = [
  { customerId: 'cus-1', type: 'hatchback', make: 'Maruti Suzuki', model: 'Swift', registration: 'KA05MN4217', fuel: 'petrol' },
  { customerId: 'cus-1', type: 'suv', make: 'Hyundai', model: 'Creta', registration: 'KA01HB8830', fuel: 'diesel' },
  { customerId: 'cus-2', type: 'sedan', make: 'Honda', model: 'City', registration: 'KA03NC1156', fuel: 'petrol' },
  { customerId: 'cus-3', type: 'suv', make: 'Tata', model: 'Nexon', registration: 'KA51MP6072', fuel: 'electric' },
  { customerId: 'cus-4', type: 'hatchback', make: 'Hyundai', model: 'i20', registration: 'KA53EA3391', fuel: 'petrol' },
  { customerId: 'cus-5', type: 'suv', make: 'Mahindra', model: 'XUV700', registration: 'KA04MZ7745', fuel: 'diesel' },
  { customerId: 'cus-6', type: 'motorcycle', make: 'Royal Enfield', model: 'Classic 350', registration: 'KA02KL9024', fuel: 'petrol' },
  { customerId: 'cus-7', type: 'sedan', make: 'Skoda', model: 'Slavia', registration: 'KA41AB2608', fuel: 'petrol' },
];

type TechSeed = [string, string, string, string, boolean, Technician['skills'], string];
const technicians: TechSeed[] = [
  [DEMO_ACCOUNTS.technician.name, DEMO_ACCOUNTS.technician.email, '9845000201', 'koramangala', true, ['towing', 'battery', 'tyre', 'breakdown', 'general'], 'KA01TR2471'],
  ['Suresh Naik', 'suresh.naik@example.com', '9845000202', 'indiranagar', true, ['battery', 'tyre', 'fuel', 'general'], 'KA03TR1182'],
  ['Joseph D’Souza', 'joseph.dsouza@example.com', '9845000203', 'whitefield', true, ['towing', 'breakdown', 'general'], 'KA53TR6640'],
  ['Mahesh Babu', 'mahesh.babu@example.com', '9845000204', 'hebbal', true, ['battery', 'lockout', 'fuel', 'general'], 'KA04TR3905'],
  ['Syed Kareem', 'syed.kareem@example.com', '9845000205', 'electronic-city', false, ['towing', 'tyre', 'breakdown'], 'KA51TR7718'],
  ['Prakash Hegde', 'prakash.hegde@example.com', '9845000206', 'jayanagar', true, ['lockout', 'battery', 'tyre', 'general'], 'KA05TR5023'],
];

const problems: Record<string, string[]> = {
  towing: ['Clutch gave way on the flyover, car will not move.', 'Front bumper damaged after a minor hit, wheel is rubbing.'],
  battery: ['Clicking sound when I turn the key.', 'Lights were left on overnight in the basement.'],
  tyre: ['Rear left tyre is flat, spare is in the boot.', 'Hit a pothole, tyre lost air within minutes.'],
  fuel: ['Ran out just before the signal.', 'Range showed 10 km but the engine cut off.'],
  breakdown: ['Temperature warning came on and the engine shut down.', 'Loud belt noise, then steering went heavy.'],
  lockout: ['Keys are on the driver seat, doors auto-locked.', 'Key fob is not responding.'],
  general: ['Dashboard warning light and a burning smell.', 'Car is jerking in second gear.'],
};

export function createSeedDatabase(now = Date.now()): Database {
  const rand = rng(247);
  const pick = <T,>(list: T[]): T => list[Math.floor(rand() * list.length)] as T;
  const iso = (ms: number) => new Date(ms).toISOString();
  const DAY = 86_400_000;
  const MIN = 60_000;
  const passwordHash = hashPassword(DEMO_PASSWORD);

  const users: User[] = [
    { id: 'adm-1', role: 'admin', name: DEMO_ACCOUNTS.admin.name, email: DEMO_ACCOUNTS.admin.email, phone: '9845000001', phoneVerified: true, createdAt: iso(now - 400 * DAY) },
    ...customers.map(([name, email, phone], i): User => ({ id: `cus-${i + 1}`, role: 'customer', name, email, phone, phoneVerified: true, createdAt: iso(now - (200 - i * 21) * DAY) })),
    ...technicians.map(([name, email, phone], i): User => ({ id: `tec-${i + 1}`, role: 'technician', name, email, phone, phoneVerified: true, createdAt: iso(now - (330 - i * 30) * DAY) })),
  ];
  const techs: Technician[] = technicians.map(([name, email, phone, areaId, available, skills, vanRegistration], i) => ({
    id: `tec-${i + 1}`, name, email, phone, areaId, available, skills, vanRegistration, joinedAt: iso(now - (330 - i * 30) * DAY),
  }));
  const vehicleRows: Vehicle[] = vehicles.map((v, i) => ({ ...v, id: `veh-${i + 1}` }));

  const bookings: Booking[] = [];
  const transactions: Transaction[] = [];
  let serial = 3107;

  const add = (created: number, customerIdx: number, techIdx: number | null, status: BookingStatus, serviceIdx: number, areaIdx: number) => {
    const user = users[customerIdx] as User;
    const vehicle = pick(vehicleRows.filter((v) => v.customerId === user.id));
    const service = SEED_SERVICES[serviceIdx % SEED_SERVICES.length]!;
    const area = AREAS[areaIdx % AREAS.length]!;
    const tech = techIdx === null ? undefined : techs[techIdx];
    const price = calculateQuote({ basePrice: service.basePrice, timing: 'immediate', at: new Date(created), settings: DEFAULT_SETTINGS });
    const d = new Date(created);
    const stamp = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const id = `AS-${stamp}-${(serial += 37)}`;
    const offsets = [0, 2, 3, 6, 24, 27, 58];
    const reached = status === 'cancelled' ? 0 : BOOKING_FLOW.indexOf(status);
    const timeline = BOOKING_FLOW.slice(0, reached + 1).map((s, i) => ({
      status: s, at: iso(created + offsets[i]! * MIN),
      by: i === 0 ? user.name : i === 1 ? 'Dispatch' : (tech?.name ?? 'Dispatch'),
    }));
    if (status === 'cancelled') timeline.push({ status, at: iso(created + 5 * MIN), by: user.name });
    const done = status === 'completed';
    bookings.push({
      id, customerId: user.id, contact: { name: user.name, phone: user.phone, email: user.email },
      serviceId: service.id, serviceName: service.name, serviceCategory: service.category,
      vehicle: { type: vehicle.type, make: vehicle.make, model: vehicle.model, registration: vehicle.registration, fuel: vehicle.fuel },
      location: { areaId: area.id, address: area.near, lat: area.lat, lng: area.lng },
      timing: 'immediate', problem: pick(problems[service.category]!), status, technicianId: tech?.id,
      declinedBy: [], timeline, price, paymentStatus: done ? 'paid' : 'unpaid',
      payout: done ? technicianPayout(price, DEFAULT_SETTINGS) : undefined, createdAt: iso(created),
    });
    if (done) {
      const method = pick(['upi', 'upi', 'upi', 'card', 'cash'] as const);
      const at = created + 62 * MIN;
      const base = { bookingId: id, customerId: user.id, customerName: user.name, amount: price.total, method };
      const instrument = method === 'upi' ? 'Demo UPI app' : method === 'card' ? 'Demo card ending 0000' : 'Cash to technician';
      if (method !== 'cash' && rand() < 0.12) {
        transactions.push({ ...base, id: `TXN${serial}F`, instrument, status: 'failed', failureReason: 'Simulated bank decline', createdAt: iso(at - 2 * MIN), updatedAt: iso(at - 2 * MIN) });
      }
      transactions.push({ ...base, id: `TXN${serial}`, instrument, status: 'success', createdAt: iso(at), updatedAt: iso(at) });
    }
  };

  // Thirty days of history, busier towards today.
  const start = new Date(now); start.setHours(0, 0, 0, 0);
  for (let day = 29; day >= 1; day--) {
    const count = 1 + Math.floor(rand() * (day < 14 ? 3 : 2));
    for (let n = 0; n < count; n++) {
      const at = start.getTime() - day * DAY + (6 + rand() * 16) * 60 * MIN;
      add(at, 1 + Math.floor(rand() * customers.length), Math.floor(rand() * techs.length), rand() < 0.09 ? 'cancelled' : 'completed', Math.floor(rand() * 7), Math.floor(rand() * AREAS.length));
    }
  }
  // Fixed history so both demo accounts always have something to show.
  add(start.getTime() - 19 * DAY + 11 * 60 * MIN, 1, 0, 'completed', 1, 0);
  add(start.getTime() - 6 * DAY + 18 * 60 * MIN, 1, 5, 'completed', 2, 5);
  add(start.getTime() - 2 * DAY + 14 * 60 * MIN, 4, 0, 'completed', 0, 4);
  // Jobs that are live right now, none of them on the demo accounts.
  add(now - 31 * MIN, 3, 2, 'in_progress', 4, 2);
  add(now - 12 * MIN, 5, 3, 'accepted', 1, 7);
  add(now - 6 * MIN, 6, null, 'pending', 2, 11);

  return {
    version: 1,
    users: users.map((u) => ({ ...u, passwordHash })),
    technicians: techs,
    vehicles: vehicleRows,
    services: structuredClone(SEED_SERVICES),
    bookings: bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    transactions: transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    settings: { ...DEFAULT_SETTINGS },
    sessions: {},
  };
}
