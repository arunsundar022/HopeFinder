import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Navbar from '../components/layout/Navbar';

const features = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
    title: 'TOPSIS-Powered Matching',
    desc: 'Multi-criteria decision analysis ranks trials by distance, phase, symptom match and recruitment status — weighted to your priorities.',
    color: 'bg-brand-50 text-brand-700',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
    title: 'Live Trial Database',
    desc: 'Pulls real-time data from ClinicalTrials.gov and Orphanet, covering thousands of rare-disease studies worldwide.',
    color: 'bg-teal-50 text-teal-700',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ),
    title: 'Smart Watchlist Alerts',
    desc: 'Subscribe to conditions and receive notifications when new trials open that exceed your custom match-score threshold.',
    color: 'bg-amber-50 text-amber-700',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: 'PDF Export',
    desc: 'Generate a personalised report of your top-matched trials to share with your clinical team or care coordinator.',
    color: 'bg-rose-50 text-rose-700',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    title: 'Patient Profile Wizard',
    desc: 'A guided 3-step setup captures your diagnosis, biometrics and personal priorities — no medical jargon required.',
    color: 'bg-purple-50 text-purple-700',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: 'Secure by Design',
    desc: 'JWT + rotating refresh tokens, Redis token store, bcrypt hashing and role-based access control keep your data private.',
    color: 'bg-slate-100 text-slate-700',
  },
];

const steps = [
  { n: '01', label: 'Create your profile', desc: 'Enter your rare-disease diagnosis, biometrics, and what matters most to you in a trial.' },
  { n: '02', label: 'Get your matches', desc: 'Our TOPSIS engine scores and ranks every eligible trial across dozens of criteria instantly.' },
  { n: '03', label: 'Explore & act', desc: 'Drill into trial details, save favourites, set alerts, and export a report for your doctor.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 font-body">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        {/* Background texture */}
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #2db8c8 0%, transparent 50%), radial-gradient(circle at 80% 20%, #0a5f6e 0%, transparent 40%)' }} />
        <div className="absolute inset-0"
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'40\' height=\'40\' viewBox=\'0 0 40 40\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M0 40L40 0H20L0 20M40 40V20L20 40\'/%3E%3C/g%3E%3C/svg%3E")' }} />

        <div className="relative container mx-auto max-w-6xl px-4 py-24 md:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 bg-brand-700/60 border border-brand-600/40 text-brand-200 text-xs font-semibold px-3 py-1.5 rounded-full mb-6 animate-fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              Rare Disease · Clinical Trial Matching
            </span>
            <h1 className="font-display text-5xl md:text-6xl font-bold leading-[1.1] text-white mb-6 animate-fade-up">
              Find the trials <br />
              <span className="text-brand-300">built for you.</span>
            </h1>
            <p className="text-lg text-brand-100/80 leading-relaxed max-w-xl mb-10 animate-fade-up animation-delay-100">
              HopeFinder uses algorithmic multi-criteria matching to connect rare-disease patients with the clinical trials they're most likely to qualify for — ranked by what matters most to them.
            </p>
            <div className="flex flex-wrap gap-4 animate-fade-up animation-delay-200">
              {user ? (
                <Link to="/dashboard">
                  <Button variant="amber" className="text-base px-7 py-3 shadow-lg">
                    Go to Dashboard →
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth">
                    <Button variant="amber" className="text-base px-7 py-3 shadow-lg">
                      Get started free
                    </Button>
                  </Link>
                  <Link to="/auth">
                    <Button variant="ghost" className="text-base px-7 py-3 text-brand-200 hover:bg-brand-800/50">
                      Sign in
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg animate-fade-up animation-delay-400">
            {[
              { val: '400k+', label: 'Trials indexed' },
              { val: '6', label: 'Microservices' },
              { val: 'TOPSIS', label: 'Ranking engine' },
            ].map(({ val, label }) => (
              <div key={label} className="text-center">
                <div className="font-display text-2xl font-bold text-white">{val}</div>
                <div className="text-xs text-brand-300 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white border-b border-slate-100">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-brand-900 mb-3">How it works</h2>
            <p className="text-slate-500 max-w-md mx-auto">Three steps from sign-up to your personalised trial shortlist.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map(({ n, label, desc }) => (
              <div key={n} className="relative flex flex-col items-start">
                <div className="font-display text-5xl font-bold text-brand-100 leading-none mb-4 select-none">{n}</div>
                <h3 className="font-display text-lg font-bold text-brand-900 mb-2">{label}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-20 bg-slate-50">
        <div className="container mx-auto max-w-6xl px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold text-brand-900 mb-3">Everything you need</h2>
            <p className="text-slate-500 max-w-md mx-auto">A full-stack platform built from the ground up for rare-disease patients and their care teams.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon, title, desc, color }) => (
              <div key={title} className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  {icon}
                </div>
                <h3 className="font-display font-bold text-brand-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="py-20 bg-brand-900">
        <div className="container mx-auto max-w-6xl px-4 text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to find your match?</h2>
          <p className="text-brand-200 mb-8 max-w-md mx-auto">Create a free account and get your personalised trial rankings in minutes.</p>
          {!user && (
            <Link to="/auth">
              <Button variant="amber" className="text-base px-8 py-3 shadow-lg">
                Create free account →
              </Button>
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-brand-950 text-brand-400 py-8">
        <div className="container mx-auto max-w-6xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <span className="font-display font-bold text-brand-200 text-base">HopeFinder</span>
          <span>Maynooth University · Internet Solutions Engineering · 2024</span>
        </div>
      </footer>
    </div>
  );
}

