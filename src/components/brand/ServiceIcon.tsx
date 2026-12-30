import { BatteryCharging, CarFront, CircleDot, Fuel, KeyRound, LifeBuoy, Truck, Wrench, type LucideIcon } from 'lucide-react';
import type { ServiceCategory } from '@/types';

const icons: Record<ServiceCategory, LucideIcon> = {
  towing: Truck, battery: BatteryCharging, tyre: CircleDot, fuel: Fuel,
  breakdown: Wrench, lockout: KeyRound, general: LifeBuoy,
};
export function ServiceIcon({ category, size = 22, className }: { category: ServiceCategory; size?: number; className?: string }) {
  const Icon = icons[category] ?? CarFront;
  return <Icon size={size} strokeWidth={1.9} className={className} aria-hidden />;
}
