import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-8">
        <div className="text-center mb-6">
          <img src="/Dlogo.png" alt="Dream Production" className="w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-3 object-contain" />
          <h1 className="text-xl font-bold text-navy">Admin & Staff Login</h1>
          <p className="text-sm text-slateBrand mt-1">Dream Production Management Panel</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {[{ name: 'email', label: 'Email', type: 'email' }, { name: 'password', label: 'Password', type: 'password' }].map(({ name, label, type }) => (
            <div key={name}>
              <label className="block text-sm font-medium text-navy mb-1">{label}</label>
              <input type={type} name={name} value={form[name]} onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))} required
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue" />
            </div>
          ))}
          {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}
          <button type="submit" disabled={loading}
            className="w-full bg-navy text-white py-2.5 rounded-lg font-medium hover:bg-brandBlue transition disabled:opacity-50">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="mt-6 p-4 bg-slate-50 rounded-xl text-xs text-slateBrand">
          <strong>Demo credentials:</strong><br />
          Admin: admin@dreamproduction.com / Admin@1234<br />
          Staff: staff@dreamproduction.com / Staff@1234
        </div>
      </div>
    </div>
  );
}
