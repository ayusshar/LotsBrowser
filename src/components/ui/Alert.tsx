import type { ReactNode } from 'react';

type AlertVariant = 'error' | 'warning' | 'info' | 'success';

const CLASSES: Record<AlertVariant, string> = {
  error: 'bg-red-50 text-red-800 border-red-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
  success: 'bg-green-50 text-green-800 border-green-200',
};

interface AlertProps {
  variant?: AlertVariant;
  children: ReactNode;
  className?: string;
}

export function Alert({ variant = 'error', children, className = '' }: AlertProps) {
  return (
    <div
      role="alert"
      className={['rounded-md border p-4 text-sm', CLASSES[variant], className].join(' ')}
    >
      {children}
    </div>
  );
}
