export default function Loader({ label = 'جارٍ التحميل' }: { label?: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ivory" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <div className="relative h-14 w-14">
          <span className="absolute inset-0 rounded-full border-2 border-gold/30" />
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-terra" />
        </div>
        <p className="text-sm tracking-wide text-brown/70">{label}…</p>
      </div>
    </div>
  );
}
