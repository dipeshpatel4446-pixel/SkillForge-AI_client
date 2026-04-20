import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-glass mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="font-display font-bold text-2xl tracking-tight mb-3">
              Skill<span className="grad-text">Forge</span>
            </div>
            <p className="text-muted text-sm leading-relaxed max-w-xs">
              Transform your skills into validated startup ideas, freelance opportunities, and side hustles — powered by AI and real market data.
            </p>
            <div className="flex gap-4 mt-5">
              {['Twitter', 'GitHub', 'LinkedIn'].map((s) => (
                <a key={s} href="#" className="text-xs text-muted hover:text-white transition-colors font-medium">{s}</a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">Platform</div>
            <div className="flex flex-col gap-2">
              {[['/', 'Home'], ['/trending', 'Trending Ideas'], ['/skill-plan', 'Skill Planner'], ['/dashboard', 'Dashboard']].map(([href, label]) => (
                <Link key={href} href={href} className="text-sm text-muted hover:text-white transition-colors">{label}</Link>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-muted mb-4">Account</div>
            <div className="flex flex-col gap-2">
              {[['/login', 'Sign In'], ['/register', 'Get Started Free']].map(([href, label]) => (
                <Link key={href} href={href} className="text-sm text-muted hover:text-white transition-colors">{label}</Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-glass flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted">© {new Date().getFullYear()} SkillForge. Built for founders, makers & hustlers.</p>
          <p className="text-xs text-muted">Powered by AI · Built with Next.js & Node.js</p>
        </div>
      </div>
    </footer>
  );
}