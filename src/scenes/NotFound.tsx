import { navigate } from '../router';

export default function NotFound() {
  return (
    <main className="paper grid min-h-svh place-items-center px-6 text-center">
      <div>
        <p className="text-6xl font-bold text-gold">٤٠٤</p>
        <h1 className="mt-4 text-2xl font-semibold">لم نجد هذه الصفحة</h1>
        <button onClick={() => navigate('/')} className="focus-ring mt-8 rounded-full bg-green px-7 py-3 text-ivory">
          العودة إلى الخريطة
        </button>
      </div>
    </main>
  );
}
