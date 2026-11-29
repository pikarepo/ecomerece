import {
  BadgeCheck,
  Boxes,
  Coffee,
  Home,
  Leaf,
  Package,
  Shirt,
  Shapes,
  Sparkles,
  Truck,
  Utensils,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  badge: BadgeCheck,
  boxes: Boxes,
  coffee: Coffee,
  home: Home,
  leaf: Leaf,
  package: Package,
  shirt: Shirt,
  sparkles: Sparkles,
  truck: Truck,
  utensils: Utensils,
  zap: Zap,
};

export function IconByName({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && icons[name.toLowerCase()]) || Shapes;
  return <Icon className={className} aria-hidden />;
}
