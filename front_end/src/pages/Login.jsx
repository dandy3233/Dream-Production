import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';
import Toast from '../components/common/Toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form);
      if (user.role === 'ADMIN' || user.role === 'STAFF') {
        window.location.href = 'http://localhost:5174';
      } else {
        navigate('/portal');
      }
    } catch (err) {
      setToast({ message: err.response?.data?.message || 'Invalid credentials', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-offwhite px-4">
      <div className="bg-white rounded-2xl border shadow-sm w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <img src="/Dlogo.png" alt="Dream Production" className="w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-3 object-contain" />
          <h1 className="text-xl font-bold text-navy">Student Login</h1>
          <p className="text-sm text-slateBrand mt-1">Sign in to access your portal</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {[{ name: 'email', label: 'Email', type: 'email' }, { name: 'password', label: 'Password', type: 'password' }].map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-navy mb-1">{label}</label>
              <input
                type={type}
                name={name}
                value={form[name]}
                onChange={handleChange}
                required
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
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
          Don't have an account?{' '}
          <Link to="/register" className="text-brandBlue font-medium hover:underline">Register here</Link>
        </p>

        <div className="mt-5 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slateBrand space-y-2">
          <div className="font-semibold text-navy">Demo Student Credentials</div>
          <div>Email: <span className="font-mono text-navy">student@dreamproduction.com</span></div>
          <div>Password: <span className="font-mono text-navy">Student@1234</span></div>
          <button
            type="button"
            onClick={() => setForm({ email: 'student@dreamproduction.com', password: 'Student@1234' })}
            className="text-brandBlue font-semibold hover:underline"
          >
            Fill Demo Credentials
          </button>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
