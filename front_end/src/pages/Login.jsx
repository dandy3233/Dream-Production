import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LuShieldAlert as ShieldAlert, LuCircleAlert as CircleAlert } from 'react-icons/lu';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null); // { message, isSuspended }
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const notice = sessionStorage.getItem('dp_auth_notice');
    if (notice) {
      sessionStorage.removeItem('dp_auth_notice');
      setAuthError({ message: notice, isSuspended: /suspended/i.test(notice) });
    }
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    try {
      const user = await login(form);
      if (user.role === 'ADMIN' || user.role === 'STAFF') {
        window.location.href = 'http://localhost:5174';
      } else {
        navigate('/portal');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      const isSuspended = err.response?.status === 403 || /suspended/i.test(msg);
      setAuthError({ message: msg, isSuspended });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-offwhite px-4 py-10">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm w-full max-w-md p-8">
        <div className="text-center mb-6">
          <img
            src="/Dlogo.png"
            alt="Dream Production"
            className="w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-3 object-contain"
          />
          <h1 className="text-xl font-bold text-navy">Student Login</h1>
          <p className="text-sm text-slateBrand mt-1">Sign in to access your portal</p>
        </div>

        {authError && (
          <div
            role="alert"
            className={`mb-5 rounded-xl border p-4 flex items-start gap-3 ${
              authError.isSuspended
                ? 'bg-red-50/90 border-red-200 text-red-900'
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
              {authError.isSuspended && (
                <Link
                  to="/contact"
                  className="inline-block mt-2 font-semibold text-red-700 hover:underline"
                >
                  Contact Administration →
                </Link>
              )}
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
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
              />
            </div>
          ))}
          <div className="text-right">
            <Link to="/forgot-password" className="text-xs text-brandBlue hover:underline">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="text-center text-sm text-slateBrand mt-6">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-brandBlue font-medium hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
