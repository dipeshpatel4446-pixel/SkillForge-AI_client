import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  const noLayout = Component.noLayout;

  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
        {/* Fixed orb blobs */}
        <div className="orb" style={{ width: 500, height: 500, background: '#6c63ff', top: -150, right: -100, animationDelay: '0s' }} />
        <div className="orb" style={{ width: 400, height: 400, background: '#ff6584', bottom: 200, left: -150, animationDelay: '3s' }} />
        <div className="orb" style={{ width: 300, height: 300, background: '#43e8b0', top: '60%', left: '40%', animationDelay: '5s' }} />

        {!noLayout && <Navbar />}

        <main className="flex-1 relative z-10">
          <Component {...pageProps} />
        </main>

        {!noLayout && <Footer />}

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f1628',
              color: '#f0f2ff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              fontSize: 14,
              fontFamily: 'DM Sans, sans-serif',
            },
            success: {
              iconTheme: { primary: '#43e8b0', secondary: '#0f1628' },
            },
            error: {
              iconTheme: { primary: '#ff6584', secondary: '#0f1628' },
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}