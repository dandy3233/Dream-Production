export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const variants = {
    primary: 'bg-navy text-white hover:bg-brandBlue',
    gold: 'bg-gold text-navy font-semibold hover:brightness-95',
    outline: 'border-2 border-navy text-navy hover:bg-navy hover:text-white',
    ghost: 'text-navy hover:bg-slate-100',
  };
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-medium transition-all disabled:opacity-50 ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
