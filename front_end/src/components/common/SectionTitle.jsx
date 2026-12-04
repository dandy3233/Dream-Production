export default function SectionTitle({ subtitle, title, align = 'center', dark = false }) {
  const alignCls = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';
  return (
    <div className={`max-w-2xl mb-12 flex flex-col ${alignCls}`}>
      {subtitle && (
        <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold mb-2">
          {subtitle}
        </span>
      )}
      <h2 className={`text-3xl md:text-4xl font-bold tracking-tight ${dark ? 'text-white' : 'text-navy'}`}>
        {title}
      </h2>
      <div className="w-16 h-1 bg-gold rounded-full mt-4" />
    </div>
  );
}
