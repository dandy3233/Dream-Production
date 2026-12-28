import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import api from '../services/api';
import SectionTitle from '../components/common/SectionTitle';

const FALLBACK_SECTIONS = [
  {
    heading: '1. Acceptance of Terms',
    body: 'By accessing or using the Dream Production & Academy website and Student Portal, you agree to comply with these Terms of Service and all applicable local laws.',
  },
  {
    heading: '2. Academy Enrollment & Payments',
    body: 'Course registrations are subject to administrative review and tuition verification. Partial or full payment receipts submitted through the Student Portal must be accurate and verifiable before final approval or certificate issuance.',
  },
  {
    heading: '3. Intellectual Property',
    body: 'All articles, videos, photographs, brand logos, and educational materials published on this site belong to Dream Production & Academy unless otherwise stated, and may not be reproduced without permission.',
  },
];

export default function Terms() {
  const { data } = useFetch(() => api.get('/settings/legal').then((r) => r.data), []);
  const legal = data || {};
  const title = legal.termsTitle || 'Terms of Service';
  const updated = legal.termsUpdatedAt || String(new Date().getFullYear());
  const sections =
    Array.isArray(legal.termsSections) && legal.termsSections.length > 0
      ? legal.termsSections
      : FALLBACK_SECTIONS;
  const phone = legal.contactPhone || '+251 942 228 812';
  const email = legal.contactEmail || 'kayesadawit@gmail.com';
  const location = legal.contactLocation || 'Metu, Oromia, Ethiopia';

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <SectionTitle subtitle="Legal &amp; Compliance" title={title} />

      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-10 shadow-sm space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
        <p className="text-xs text-slate-400">Last updated: {updated}</p>

        {sections.map((sec, idx) => (
          <div key={idx}>
            {sec.heading && (
              <h2 className="font-heading text-lg font-bold text-navy mb-2">{sec.heading}</h2>
            )}
            <p className="whitespace-pre-line">{sec.body}</p>
          </div>
        ))}

        <div>
          <h2 className="font-heading text-lg font-bold text-navy mb-2">Contact</h2>
          <p className="mb-3">
            For questions regarding these terms ({location}), reach us via our{' '}
            <Link to="/contact" className="text-brandBlue hover:underline">
              Contact page
            </Link>
            :
          </p>
          <ul className="space-y-1.5 text-sm">
            {phone && (
              <li>
                <strong>Phone:</strong>{' '}
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-brandBlue hover:underline">
                  {phone}
                </a>
              </li>
            )}
            {email && (
              <li>
                <strong>Email:</strong>{' '}
                <a href={`mailto:${email}`} className="text-brandBlue hover:underline">
                  {email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
