import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LuShieldAlert as ShieldAlert, LuCircleAlert as CircleAlert } from 'react-icons/lu';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    const notice = sessionStorage.getItem('dp_admin_auth_notice');
    if (notice) {
      sessionStorage.removeItem('dp_admin_auth_notice');
      setAuthError({ message: notice, isSuspended: /suspended/i.test(notice) });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed';
      const isSuspended = err.response?.status === 403 || /suspended/i.test(msg);
      setAuthError({ message: msg, isSuspended });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-6">
          <img
            src="/Dlogo.png"
            alt="Dream Production"
            className="w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-3 object-contain"
          />
          <h1 className="text-xl font-bold text-navy">Admin &amp; Staff Login</h1>
          <p className="text-sm text-slateBrand mt-1">Dream Production Management Panel</p>
        </div>

        {authError && (
          <div
            role="alert"
            className={`mb-5 rounded-xl border p-4 flex items-start gap-3 ${
              authError.isSuspended
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                authError.isSuspended ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
              }`}
            >
              {authError.isSuspended ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <CircleAlert className="w-5 h-5" />
              )}
            </div>
            <div className="text-xs leading-relaxed">
              <div className="font-bold text-sm mb-0.5">
                {authError.isSuspended ? 'Account Suspended' : 'Sign In Failed'}
              </div>
              <p>{authError.message}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {[
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: 'Password', type: 'password' },
          ].map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-navy mb-1">{label}</label>
              <input
                type={type}
                name={name}
                value={form[name]}
                onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
                required
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-navy text-white py-2.5 rounded-xl font-medium hover:bg-brandBlue transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
