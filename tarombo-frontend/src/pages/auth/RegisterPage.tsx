import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { TurnstileWidget } from '../../components/ui/TurnstileWidget';
import styles from './Auth.module.css';

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  
  const { register, isLoading, error } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError('Password dan konfirmasi password tidak cocok.');
      return;
    }

    if (password.length < 8) {
      setLocalError('Password harus memiliki minimal 8 karakter.');
      return;
    }

    if (!turnstileToken) {
      setLocalError('Mohon selesaikan verifikasi keamanan terlebih dahulu.');
      return;
    }

    try {
      await register({ name, email, password });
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
            <h1 className="text-gold fade-in-up">Bergabung Bersama Kami</h1>
            <p className="fade-in-up" style={{ animationDelay: '0.1s' }}>
              Mulai perjalanan Anda menelusuri sejarah keluarga dan silsilah marga Batak.
            </p>
          </div>
          <div className={styles.ornamentOverlay}></div>
        </div>

        {/* Right Side - Form */}
        <div className={styles.authFormContainer}>
          <div className={`glass-strong ${styles.authCard} fade-in-up`}>
            <div className={styles.authHeader}>
              <h2>Buat Akun</h2>
              <p>Daftar untuk mengakses fitur lengkap Tarombo Digital</p>
            </div>

            {(error || localError) && (
              <div className={styles.errorAlert}>
                {error || localError}
              </div>
            )}

            <form onSubmit={handleSubmit} className={styles.authForm}>
              <Input
                label="Nama Lengkap"
                type="text"
                placeholder="Masukkan nama lengkap Anda"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<UserIcon size={18} />}
                required
              />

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
                placeholder="Buat password (min 8 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock size={18} />}
                required
              />

              <Input
                label="Konfirmasi Password"
                type="password"
                placeholder="Ulangi password Anda"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                Daftar
              </Button>
            </form>

            <div className={styles.authFooter}>
              <p>
                Sudah punya akun?{' '}
                <Link to="/login" className="text-gold">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

