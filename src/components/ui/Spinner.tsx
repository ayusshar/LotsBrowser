interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const sizeMap = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' };

export function Spinner({ size = 'md', label = 'Loading…' }: SpinnerProps) {
  return (
    <div role="status" className="inline-flex items-center gap-2">
      <span
        className={[
          sizeMap[size],
          'animate-spin rounded-full border-2 border-gray-300 border-t-blue-600',
        ].join(' ')}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
