import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LuMail as Mail,
  LuPhone as Phone,
  LuShield as Shield,
  LuUser as User,
  LuKeyRound as KeyRound,
  LuCircleCheck as CheckCircle2,
  LuFileText as FileText,
} from 'react-icons/lu';
import { useAuth } from '../../hooks/useAuth';
import { portalService } from '../../services/portalService';
import Button from '../../components/common/Button';
import Toast from '../../components/common/Toast';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const initials = (user?.fullName || 'DP')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await portalService.updateProfile(form);
      setUser(res.data);
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to update profile.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      setToast({ message: 'New password must be at least 6 characters.', type: 'error' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setToast({ message: 'New passwords do not match.', type: 'error' });
      return;
    }
    setPwLoading(true);
    try {
      await portalService.updatePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setToast({ message: 'Password updated successfully!', type: 'success' });
    } catch (err) {
      setToast({
        message: err.response?.data?.message || 'Failed to update password.',
        type: 'error',
      });
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy">Student Profile</h2>
        <p className="text-sm text-slateBrand mt-1">
          Manage your personal account details and portal preferences.
        </p>
      </div>

      {/* Profile Hero Banner */}
      <div className="bg-gradient-to-r from-navy via-[#002868] to-brandBlue rounded-2xl p-6 md:p-8 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-white/10 border-2 border-gold flex items-center justify-center text-2xl font-extrabold text-gold shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-xl md:text-2xl font-bold">{user?.fullName || 'Student'}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-gold text-navy text-xs font-bold uppercase tracking-wider">
                {user?.role || 'STUDENT'}
              </span>
            </div>
            <p className="text-sm text-white/80 mt-1 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gold" />
              {user?.email}
            </p>
            {user?.phone && (
              <p className="text-xs text-white/70 mt-1 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-gold" />
                {user.phone}
              </p>
            )}
          </div>
        </div>

        <Link
          to="/portal/registration"
          className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 px-4 py-2.5 rounded-xl text-sm font-medium transition self-start sm:self-center"
        >
          <FileText className="w-4 h-4 text-gold" />
          View My Registration
        </Link>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Account Info & Security */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-navy font-bold border-b border-slate-100 pb-3">
              <Shield className="w-4 h-4 text-gold" />
              <span>Account Overview</span>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs text-slateBrand uppercase tracking-wider">Email Address</div>
                <div className="font-medium text-navy mt-0.5 break-all">{user?.email}</div>
              </div>
              <div>
                <div className="text-xs text-slateBrand uppercase tracking-wider">Account Role</div>
                <div className="font-medium text-navy mt-0.5">{user?.role || 'STUDENT'}</div>
              </div>
              <div>
                <div className="text-xs text-slateBrand uppercase tracking-wider">Account Status</div>
                <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Active
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-navy font-bold border-b border-slate-100 pb-3">
              <KeyRound className="w-4 h-4 text-gold" />
              <span>Password &amp; Security</span>
            </div>
            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-navy mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
                  }
                  required
                  placeholder="Enter current password"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, newPassword: e.target.value }))
                  }
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-navy mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={pwForm.confirmPassword}
                  onChange={(e) =>
                    setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))
                  }
                  required
                  minLength={6}
                  placeholder="Re-enter new password"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>
              <Button type="submit" disabled={pwLoading} className="w-full">
                {pwLoading ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </div>
        </div>

        {/* Right: Edit Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-2 text-navy font-bold text-lg border-b border-slate-100 pb-4 mb-6">
            <User className="w-5 h-5 text-gold" />
            <span>Personal Details</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slateBrand absolute left-3.5 top-3" />
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    placeholder="Your full name"
                    className="w-full border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slateBrand absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+251 911 000 000"
                    className="w-full border border-slate-300 rounded-xl pl-10 pr-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brandBlue"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Email Address (Read-only)</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slateBrand absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full border border-slate-200 bg-slate-50 text-slateBrand rounded-xl pl-10 pr-3.5 py-2.5 text-sm cursor-not-allowed"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" variant="gold" disabled={loading}>
                {loading ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
