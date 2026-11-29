import type { BadgeTone } from '@/components/ui/badge';

const tones: Record<string, BadgeTone> = {
  pending: 'warning',
  confirmed: 'accent',
  completed: 'success',
  delivered: 'success',
  paid: 'success',
  active: 'success',
  cancelled: 'destructive',
  failed: 'destructive',
  refunded: 'destructive',
  returned: 'warning',
  deleted: 'destructive',
  blocked: 'destructive',
  banned: 'destructive',
};

export function statusTone(status: string | null | undefined): BadgeTone {
  return tones[(status ?? '').toLowerCase()] ?? 'secondary';
}

export function titleCase(value: string | null | undefined): string {
  if (!value) return 'Unknown';
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}
