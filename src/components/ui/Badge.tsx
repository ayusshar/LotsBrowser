import type { LotStatus } from '@/features/lots/types';

type BadgeVariant = 'green' | 'amber' | 'gray' | 'blue';

const STATUS_VARIANT: Record<LotStatus, BadgeVariant> = {
  Open: 'green',
  'Closing soon': 'amber',
  Closed: 'gray',
  Awarded: 'blue',
};

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  green: 'bg-green-100 text-green-800 ring-green-200',
  amber: 'bg-amber-100 text-amber-800 ring-amber-200',
  gray: 'bg-gray-100 text-gray-600 ring-gray-200',
  blue: 'bg-blue-100 text-blue-800 ring-blue-200',
};

interface StatusBadgeProps {
  status: LotStatus;
  label: string;
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const variant = STATUS_VARIANT[status];
  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        VARIANT_CLASSES[variant],
      ].join(' ')}
    >
      {label}
    </span>
  );
}
