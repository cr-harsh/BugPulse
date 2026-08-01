import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const QUOTES = [
  'Every exception has a root cause.',
  'Debug smarter, not harder.',
  'Observability powered by AI.',
  'Ship confidently, every deploy.',
];

/* ---- Tiny sparkline for dashboard preview cards ---- */
const Spark = ({ points, color }) => {
  const w = 120;
  const h = 26;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const range = max - min || 1;
  const step = w / (points.length - 1);
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = h - ((p - min) / range) * (h - 4) - 2;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg className="bp-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const PREVIEW_CARDS = [
  { label: 'Error Rate', value: '0.42', unit: '%', badge: 'ok', badgeText: 'Healthy', color: '#34d399', points: [8, 6, 9, 5, 7, 4, 3, 4] },
  { label: 'AI Analysis', value: '128', unit: 'insights', badge: 'info', badgeText: 'Active', color: '#58a6ff', points: [3, 5, 4, 7, 6, 9, 8, 11] },
  { label: 'Request Volume', value: '48.2k', unit: '/min', badge: 'hot', badgeText: 'Peak', color: '#fb923c', points: [5, 7, 6, 9, 12, 10, 14, 13] },
  { label: 'Response Time', value: '182', unit: 'ms', badge: 'ok', badgeText: 'Fast', color: '#34d399', points: [9, 8, 7, 8, 6, 7, 5, 6] },
  { label: 'Alerts', value: '2', unit: 'open', badge: 'warn', badgeText: 'Review', color: '#f5b942', points: [1, 1, 2, 1, 3, 2, 2, 2] },
  { label: 'Deploy Status', value: 'v2.14', unit: 'live', badge: 'ok', badgeText: 'Stable', color: '#34d399', points: [4, 5, 5, 6, 6, 7, 7, 8] },
];

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m2 7 10 6 10-6" />
  </svg>
);

const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c6.5 0 10 7 10 7a13.2 13.2 0 0 1-2.16 2.88" />
    <path d="M6.6 6.6A13.1 13.1 0 0 0 2 12s3.5 7 10 7a9.1 9.1 0 0 0 5.4-1.6" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m2 2 20 20" />
  </svg>
);

const AlertIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v4" />
    <path d="M12 16h.01" />
  </svg>
);

const BoltIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13 2 4.5 13.5H11l-1 8.5 8.5-11.5H12z" />
  </svg>
);

const LoginPage = () => {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % QUOTES.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const validate = () => {
    const newErrors = {};

    if (!form.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!form.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setApiError('');

    try {
      await login(form.email, form.password);
    } catch (error) {
      setApiError(
        error.response?.data?.message || 'Login failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      className="bp-login"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      {/* ---------- LEFT: Brand experience ---------- */}
      <aside className="bp-brand">
        <div className="bp-grid" aria-hidden="true" />
        <div className="bp-glow" aria-hidden="true" />
        <motion.div
          className="bp-blob bp-blob-1"
          aria-hidden="true"
          animate={{ x: [0, 30, -10, 0], y: [0, -25, 10, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="bp-blob bp-blob-2"
          aria-hidden="true"
          animate={{ x: [0, -25, 15, 0], y: [0, 20, -15, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />

        <motion.div
          className="bp-logo"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <span className="bp-logo-mark">
            <BoltIcon />
          </span>
          <span className="bp-logo-name">BugPulse</span>
        </motion.div>

        <motion.div
          className="bp-brand-inner"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <h1 className="bp-headline">Find bugs before your users do.</h1>
          <p className="bp-desc">
            BugPulse captures every exception, traces it to the root cause, and
            uses AI to tell you exactly what broke &mdash; across all your
            JavaScript apps, in real time.
          </p>

          <div className="bp-quote">
            <span className="bp-quote-bar" />
            <AnimatePresence mode="wait">
              <motion.span
                key={quoteIndex}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5 }}
              >
                {QUOTES[quoteIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
        </motion.div>

        <div className="bp-cards">
          {PREVIEW_CARDS.map((card, i) => (
            <motion.div
              key={card.label}
              className="bp-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: [24, 0, -6, 0] }}
              transition={{
                opacity: { duration: 0.5, delay: 0.35 + i * 0.08 },
                y: {
                  duration: 6 + i,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.35 + i * 0.08,
                },
              }}
            >
              <div className="bp-card-top">
                <span className="bp-card-label">{card.label}</span>
                <span className={`bp-badge ${card.badge}`}>{card.badgeText}</span>
              </div>
              <div className="bp-card-value">
                {card.value}
                <small>{card.unit}</small>
              </div>
              <Spark points={card.points} color={card.color} />
            </motion.div>
          ))}
        </div>
      </aside>

      {/* ---------- RIGHT: Login card ---------- */}
      <main className="bp-right">
        <motion.div
          className="bp-card-form"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
        >
          <span className="bp-eyebrow">
            <span className="bp-eyebrow-dot" />
            Welcome back
          </span>
          <h2>Sign in to BugPulse</h2>
          <p className="bp-card-sub">
            Monitor errors in real time across your JavaScript apps.
          </p>

          {apiError && (
            <div className="bp-alert" role="alert">
              <AlertIcon />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="bp-field">
              <label htmlFor="email">Email</label>
              <div className={`bp-input-wrap${errors.email ? ' has-error' : ''}`}>
                <span className="bp-input-icon">
                  <MailIcon />
                </span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={errors.email ? 'true' : 'false'}
                />
              </div>
              {errors.email && (
                <span className="bp-field-error">
                  <AlertIcon />
                  {errors.email}
                </span>
              )}
            </div>

            <div className="bp-field">
              <label htmlFor="password">Password</label>
              <div className={`bp-input-wrap${errors.password ? ' has-error' : ''}`}>
                <span className="bp-input-icon">
                  <LockIcon />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="has-toggle"
                  aria-invalid={errors.password ? 'true' : 'false'}
                />
                <button
                  type="button"
                  className="bp-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {errors.password && (
                <span className="bp-field-error">
                  <AlertIcon />
                  {errors.password}
                </span>
              )}
            </div>

            <div className="bp-row">
              <label className="bp-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <button type="button" className="bp-forgot">
                Forgot password?
              </button>
            </div>

            <motion.button
              type="submit"
              className="bp-submit"
              disabled={submitting}
              whileHover={submitting ? {} : { scale: 1.02, boxShadow: '0 14px 38px rgba(249, 115, 22, 0.5)' }}
              whileTap={submitting ? {} : { scale: 0.98 }}
            >
              {submitting ? (
                <>
                  <span className="bp-spinner" />
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </motion.button>
          </form>

          <div className="bp-divider">Secure sign in</div>

          <p className="bp-footer">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </motion.div>
      </main>
    </motion.div>
  );
};

export default LoginPage;
