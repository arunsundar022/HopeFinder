import Navbar from './Navbar';

export default function PageWrapper({ children, noPad = false }) {
  return (
    <div className="min-h-screen bg-slate-50 font-body">
      <Navbar />
      <main className={`container mx-auto max-w-6xl ${noPad ? '' : 'px-4 py-8'}`}>
        {children}
      </main>
    </div>
  );
}

