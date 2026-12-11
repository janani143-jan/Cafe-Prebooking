import { useState } from 'react';

export default function PaymentModal({ amount, paymentOption, onClose, onSuccess }) {
  const [gateway, setGateway] = useState('razorpay');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const handlePay = (e) => {
    e.preventDefault();
    if (!email.trim() && !phone.trim()) {
      setError('Please enter an email or phone number to receive your QR pass.');
      return;
    }
    setError('');
    setProcessing(true);

    setTimeout(() => {
      setProcessing(false);
      onSuccess({
        gateway: gateway === 'razorpay' ? 'Razorpay' : 'Stripe',
        txnId: (gateway === 'razorpay' ? 'pay_' : 'pi_') + Math.random().toString(36).slice(2, 10).toUpperCase(),
        amount,
        email: email.trim(),
        phone: phone.trim(),
      });
    }, 1000);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="payModalTitle">
        <div className="modal-head">
          <h3 id="payModalTitle">💳 Secure Checkout</h3>
          <button type="button" className="icon-btn" onClick={onClose} disabled={processing}>
            ✕
          </button>
        </div>

        <form onSubmit={handlePay} className="modal-body">
          <div className="cart-meta" style={{ marginBottom: 4 }}>
            <strong>Amount Due:</strong> ₹{amount}{' '}
            <span className="muted">
              ({paymentOption === 'deposit' ? 'Table Deposit' : 'Full Pre-Pay'})
            </span>
          </div>

          <div>
            <span className="prep-label">Select Payment Gateway</span>
            <div className="gateway-grid">
              <button
                type="button"
                className={`gateway-btn ${gateway === 'razorpay' ? 'active' : ''}`}
                onClick={() => setGateway('razorpay')}
              >
                <strong>Razorpay</strong>
                <small>UPI • Cards • NetBanking</small>
              </button>
              <button
                type="button"
                className={`gateway-btn ${gateway === 'stripe' ? 'active' : ''}`}
                onClick={() => setGateway('stripe')}
              >
                <strong>Stripe</strong>
                <small>Credit / Debit Card</small>
              </button>
            </div>
          </div>

          <label>
            Email for QR Pass
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Phone / WhatsApp for SMS Pass
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
            />
          </label>

          {error && <div className="error-text">{error}</div>}

          <div className="modal-foot" style={{ marginTop: 8 }}>
            <button type="button" className="btn ghost" onClick={onClose} disabled={processing}>
              Cancel
            </button>
            <button type="submit" className="btn primary" disabled={processing}>
              {processing ? 'Processing Payment...' : `Pay ₹${amount} via ${gateway === 'razorpay' ? 'Razorpay' : 'Stripe'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
