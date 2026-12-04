import { useState } from 'react';
import Button from '../common/Button';

export default function VerifyForm({ onVerify, loading }) {
  const [certNo, setCertNo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (certNo.trim()) onVerify(certNo.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        value={certNo}
        onChange={(e) => setCertNo(e.target.value)}
        placeholder="Enter Certificate No. (e.g. DP-CERT-2026-001)"
        className="flex-1 border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-brandBlue"
      />
      <Button type="submit" disabled={loading}>
        {loading ? 'Verifying...' : 'Verify Certificate'}
      </Button>
    </form>
  );
}
