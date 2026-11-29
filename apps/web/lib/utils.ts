type ClassValue = string | false | null | undefined;

/**
 * Joins class names. The repo has no tailwind-merge dependency, so callers
 * should pass layout overrides rather than duplicating a base utility.
 */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(' ');
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

const compactNumber = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatMoney(value: number | null | undefined): string {
  return currency.format(value ?? 0);
}

export function formatNumber(value: number | null | undefined): string {
  return compactNumber.format(value ?? 0);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

export function priceRange(min: number, max: number): string {
  if (!min && !max) return 'Price unavailable';
  if (min === max) return formatMoney(min);
  return `${formatMoney(min)} – ${formatMoney(max)}`;
}

export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function productImage(
  images: { url: string; default: boolean }[] | undefined,
): string | undefined {
  if (!images?.length) return undefined;
  return (images.find((image) => image.default) ?? images[0])?.url;
}
