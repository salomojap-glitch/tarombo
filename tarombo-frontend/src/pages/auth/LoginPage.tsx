import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { TurnstileWidget } from '../../components/ui/TurnstileWidget';
import styles from './Auth.module.css';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const { login, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!turnstileToken) {
      setLocalError('Mohon selesaikan verifikasi keamanan terlebih dahulu.');
      return;
    }

    try {
      await login({ email, password });
      navigate('/dashboard');
    } catch (err) {
      // Error is handled by authStore
    }
  };

  return (
    <div className={`bg-animated ${styles.authContainer}`}>
      <div className={styles.authSplit}>
        {/* Left Side - Branding */}
        <div className={styles.authBrand}>
          <div className={styles.brandContent}>
            <div className={styles.brandIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="text-gold fade-in-up">Tarombo Digital</h1>
            <p className="fade-in-up" style={{ animationDelay: '0.1s' }}>
              Platform silsilah marga Batak modern. Temukan, kelola, dan visualisasikan pohon keluarga Anda dengan mudah.
            </p>
          </div>
          <div className={styles.ornamentOverlay}></div>
        </div>

        {/* Right Side - Form */}
        <div className={styles.authFormContainer}>
          <div className={`glass-strong ${styles.authCard} fade-in-up`}>
            <div className={styles.authHeader}>
              <h2>Selamat Datang</h2>
              <p>Masuk untuk melanjutkan ke Tarombo Digital</p>
            </div>

            {(error || localError) && (
              <div className={styles.errorAlert}>
                {error || localError}
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.authForm}>
              <Input
                label="Email"
                type="email"
                placeholder="Masukkan email Anda"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail size={18} />}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock size={18} />}
                required
              />

              <TurnstileWidget onVerify={(token) => setTurnstileToken(token)} />

              <Button 
                type="submit" 
                fullWidth 
                size="lg" 
                isLoading={isLoading}
                disabled={!turnstileToken}
              >
                Masuk
              </Button>
            </form>

            <div className={styles.authFooter}>
              <p>
                Belum punya akun?{' '}
                <Link to="/register" className="text-gold">
                  Daftar sekarang
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

