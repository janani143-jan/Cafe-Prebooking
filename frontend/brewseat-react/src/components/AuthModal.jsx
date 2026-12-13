import { useState } from 'react';
import { loginUser, registerUser, staffLogin } from '../api';

export default function AuthModal({ initialTab = 'customer', onClose, onCustomerSuccess, onStaffSuccess }) {
  const [tab, setTab] = useState(initialTab); // 'customer' | 'staff'
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCustomerSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = isRegister
        ? await registerUser({ name, email, password })
        : await loginUser({ email, password });
      onCustomerSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStaffSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await staffLogin(pin);
      onStaffSuccess(data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{tab === 'staff' ? '🔐 Staff & Kitchen Access' : '☕ Customer Account'}</h3>
          <button className="btn btn-ghost" onClick={onClose}>✕</button>
        </div>

        <div className="tab-row" style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button
            type="button"
            className={`btn ${tab === 'customer' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => { setTab('customer'); setError(''); }}
          >
            Customer Login
          </button>
          <button
            type="button"
            className={`btn ${tab === 'staff' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => { setTab('staff'); setError(''); }}
          >
            Staff PIN
          </button>
        </div>

        {error && (
          <div style={{ color: '#dc2626', background: '#fef2f2', padding: '8px 12px', borderRadius: '8px', marginBottom: '12px', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}

        {tab === 'customer' ? (
          <form onSubmit={handleCustomerSubmit} style={{ display: 'grid', gap: '12px' }}>
            {isRegister && (
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Janani"
                />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 4 characters"
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => { setIsRegister(!isRegister); setError(''); }}
            >
              {isRegister ? 'Already have an account? Sign In' : 'New here? Create an account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleStaffSubmit} style={{ display: 'grid', gap: '12px' }}>
            <p style={{ fontSize: '0.9rem', color: '#6b7280', margin: 0 }}>
              Enter Staff PIN to unlock the Staff &amp; Kitchen dashboard (default demo PIN: <strong>1234</strong>).
            </p>
            <label className="field">
              <span>Staff PIN</span>
              <input
                type="password"
                required
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN"
              />
            </label>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Unlock Staff Dashboard'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
