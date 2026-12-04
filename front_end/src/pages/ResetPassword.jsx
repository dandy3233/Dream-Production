import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import Button from '../components/common/Button';
import Toast from '../components/common/Toast';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ token: params.get('token') || '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setToast({ message: 'Passwords do not match', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await authService.resetPassword({ token: form.token, password: form.password });
      navigate('/login', { state: { message: 'Password reset successfully. Please log in.' } });
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Reset failed. Link may have expired.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-offwhite px-4">
      <div className="bg-white rounded-2xl border shadow-sm w-full max-w-sm p-8">
        <h1 className="text-xl font-bold text-navy mb-4">Create New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {['password', 'confirm'].map((name) => (
            <div key={name}>
              <label className="block text-sm font-medium text-navy mb-1">
                {name === 'password' ? 'New Password' : 'Confirm Password'}
              </label>
              <input
                type="password"
                value={form[name]}
                onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
                required
                minLength={6}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          ))}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Reset Password'}
          </Button>
        </form>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
