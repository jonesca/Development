interface Props {
  amount: number;
  colored?: boolean;
  className?: string;
}

export function CurrencyDisplay({ amount, colored = false, className = '' }: Props) {
  const formatted = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(amount));
  const colorClass = colored
    ? amount >= 0 ? 'text-emerald-600' : 'text-red-500'
    : '';
  return (
    <span className={`font-mono ${colorClass} ${className}`}>
      {amount < 0 && colored ? '-' : ''}{formatted}
    </span>
  );
}
