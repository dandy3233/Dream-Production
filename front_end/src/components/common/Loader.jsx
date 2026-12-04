export default function Loader({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <div className="w-9 h-9 border-4 border-navy/20 border-t-gold rounded-full animate-spin" />
      <p className="text-sm text-slateBrand">{text}</p>
    </div>
  );
}
