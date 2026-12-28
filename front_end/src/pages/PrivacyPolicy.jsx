import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import api from '../services/api';
import SectionTitle from '../components/common/SectionTitle';

const FALLBACK_SECTIONS = [
  {
    heading: '1. Information We Collect',
    body: 'Dream Production & Academy ("we", "our", "us") collects information you voluntarily provide when you register for a course, submit a contact inquiry, or use our Student Portal—such as your full name, email address, phone number, and enrollment details.',
  },
  {
    heading: '2. How We Use Your Information',
    body: 'We use your information to process academy registrations, verify tuition payments, issue graduation certificates, respond to inquiries, and improve our educational and media production services. We do not sell your personal information to third parties.',
  },
  {
    heading: '3. Cookies & Google AdSense Advertising',
    body: 'Our website may use cookies to enhance user experience and analyze site traffic. Third-party vendors, including Google, may use cookies (such as the DoubleClick cookie) to serve ads based on a user\'s prior visits to our website or other websites. Users may opt out of personalized advertising by visiting Google Ads Settings (https://www.google.com/settings/ads).',
  },
  {
    heading: '4. Data Security & Retention',
    body: 'We apply industry-standard security measures to protect student records, payment receipts, and account credentials against unauthorized access.',
  },
];

export default function PrivacyPolicy() {
  const { data } = useFetch(() => api.get('/settings/legal').then((r) => r.data), []);
  const legal = data || {};
  const title = legal.privacyTitle || 'Privacy Policy';
  const updated = legal.privacyUpdatedAt || String(new Date().getFullYear());
  const sections =
    Array.isArray(legal.privacySections) && legal.privacySections.length > 0
      ? legal.privacySections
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
          <h2 className="font-heading text-lg font-bold text-navy mb-2">Contact Us</h2>
          <p className="mb-3">
            If you have questions about this Privacy Policy, please contact us ({location}) or
            visit our{' '}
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
