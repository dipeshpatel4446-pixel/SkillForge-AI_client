import Head from 'next/head';
import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const router = useRouter();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  if (isAuthenticated) { router.replace('/dashboard'); return null; }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill all fields'); return; }

    setLoading(true);
    try {
      const data = await login(email, password);
      if (data.success) {
        toast.success(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`);
        router.push(router.query.redirect || '/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head><title>Sign In — SkillForge</title></Head>

      <div className="min-h-screen flex items-center justify-center px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="font-display font-extrabold text-3xl mb-2">
              Skill<span className="grad-text">Forge</span>
            </div>
            <p className="text-muted text-sm">Welcome back, builder.</p>
          </div>

          <div className="glass rounded-3xl p-8">
            <h1 className="font-display text-2xl font-bold mb-6">Sign In</h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-field"
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pr-12"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white text-sm transition-colors"
                  >
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <Button fullWidth size="lg" loading={loading} type="submit" className="mt-2 font-display">
                Sign In
              </Button>
            </form>

            <p className="text-center text-sm text-muted mt-6">
              Don't have an account?{' '}
              <Link href="/register" className="text-accent hover:text-brand-300 font-semibold transition-colors">
                Sign up free
              </Link>
            </p>
          </div>

          <p className="text-center text-xs text-muted mt-6">
            By signing in you agree to our Terms of Service.
          </p>
        </motion.div>
      </div>
    </>
  );
}
