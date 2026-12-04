import { useState } from 'react';
import { authService } from '../services/authService';
import Button from '../components/common/Button';
import Toast from '../components/common/Toast';
import BackButton from '../components/common/BackButton';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch {
      setToast({ message: 'Something went wrong. Please try again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-offwhite px-4">
      <div className="bg-white rounded-2xl border shadow-sm w-full max-w-sm p-8">
        <h1 className="text-xl font-bold text-navy mb-2">Reset Password</h1>
        {sent ? (
          <div className="text-sm text-emerald-700 bg-emerald-50 p-4 rounded-xl">
            If an account exists for <strong>{email}</strong>, a reset link has been sent. Check your email.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-navy mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}
        <div className="mt-5 text-center">
          <BackButton to="/login" label="Back to Login" />
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
