import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../hooks/useAuth';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/trending', label: 'Trending' },
  { href: '/community', label: 'Community' },
  { href: '/skill-plan', label: 'Skill Plan' },
  { href: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const router = useRouter();
  const [scrolled, setScrolled]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropOpen, setDropOpen]   = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [router.pathname]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isActive = (href) => router.pathname === href;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'navbar-blur' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg grad-bg flex items-center justify-center text-white font-bold text-sm font-display">
              S
            </div>
            <span className="font-display font-bold text-xl tracking-tight">
              Skill<span className="grad-text">Forge</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`text-sm font-medium transition-colors duration-200 ${
                  isActive(href) ? 'text-white' : 'text-muted hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Auth / CTA */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropOpen(!dropOpen)}
                  className="flex items-center gap-3 glass rounded-xl px-4 py-2 transition-all hover:bg-surface2"
                >
                  <div className="w-8 h-8 rounded-lg grad-bg flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.slice(0, 2).toUpperCase() || 'U'}
                  </div>
                  <span className="text-sm font-medium">{user?.name?.split(' ')[0]}</span>
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className={`transition-transform ${dropOpen ? 'rotate-180' : ''}`}>
                    <path d="M1 1l5 5 5-5" stroke="#8892b0" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </button>

                <AnimatePresence>
                  {dropOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-48 glass rounded-xl py-2 shadow-glass"
                    >
                      <Link href="/dashboard" className="flex items-center gap-3 px-4 py-2 text-sm text-muted hover:text-white transition-colors">
                        📊 Dashboard
                      </Link>
                      <Link href="/skill-plan" className="flex items-center gap-3 px-4 py-2 text-sm text-muted hover:text-white transition-colors">
                        📚 Skill Plan
                      </Link>
                      <div className="my-1 border-t border-glass" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-muted hover:text-accent2 transition-colors w-full text-left"
                      >
                        🚪 Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-muted hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="grad-bg text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all hover:opacity-90 hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden glass p-2 rounded-xl"
            aria-label="Toggle menu"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`block h-0.5 bg-white transition-all ${mobileOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <span className={`block h-0.5 bg-white transition-all ${mobileOpen ? 'opacity-0' : ''}`} />
              <span className={`block h-0.5 bg-white transition-all ${mobileOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden"
            >
              <div className="pt-4 pb-2 flex flex-col gap-1">
                {NAV_LINKS.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      isActive(href) ? 'glass text-white' : 'text-muted hover:text-white'
                    }`}
                  >
                    {label}
                  </Link>
                ))}
                <div className="mt-2 pt-2 border-t border-glass flex flex-col gap-2">
                  {isAuthenticated ? (
                    <button onClick={handleLogout} className="text-left px-4 py-3 text-sm text-accent2">
                      Sign Out
                    </button>
                  ) : (
                    <>
                      <Link href="/login" className="px-4 py-3 text-sm text-muted">Sign In</Link>
                      <Link href="/register" className="grad-bg text-white text-sm font-semibold px-4 py-3 rounded-xl text-center">
                        Get Started Free
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}