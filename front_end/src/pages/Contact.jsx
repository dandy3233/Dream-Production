import { useState } from 'react';
import {
  LuClapperboard as Clapperboard,
  LuSend as Send,
  LuLock as Lock,
  LuMapPin as MapPin,
  LuPhone as Phone,
  LuMail as Mail,
  LuClock as Clock,
  LuMessageSquare as MessageSquare,
  LuFileText as FileText,
} from 'react-icons/lu';

import {
  FaTelegramPlane,
  FaInstagram,
  FaFacebookF,
  FaTiktok,
  FaYoutube,
  FaLinkedinIn,
} from 'react-icons/fa';

import { contactService } from '../services/contactService';
import Toast from '../components/common/Toast';
import { useSocialLinks } from '../hooks/useSocialLinks';

const SUBJECT_OPTIONS = [
  'Commercial Film & Photo Production',
  'Cinematography & Photography Academy',
  'Studio & Gear Rental',
  'Event Coverage',
  'General Inquiry',
];

const SOCIAL_META = [
  { key: 'telegram', name: 'Telegram', Icon: FaTelegramPlane },
  { key: 'instagram', name: 'Instagram', Icon: FaInstagram },
  { key: 'facebook', name: 'Facebook', Icon: FaFacebookF },
  { key: 'tiktok', name: 'TikTok', Icon: FaTiktok },
  { key: 'youtube', name: 'YouTube', Icon: FaYoutube },
  { key: 'linkedin', name: 'LinkedIn', Icon: FaLinkedinIn },
];

export default function Contact() {
  const socials = useSocialLinks();

  const socialLinks = SOCIAL_META
    .map((s) => ({ ...s, url: socials[s.key] }))
    .filter((s) => Boolean(s.url));

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: SUBJECT_OPTIONS[0],
    message: '',
  });

  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);

    try {
      await contactService.send(form);

      setToast({
        message: "Message sent! We'll respond within 24 hours.",
        type: 'success',
      });

      setForm({
        name: '',
        email: '',
        phone: '',
        subject: SUBJECT_OPTIONS[0],
        message: '',
      });
    } catch (err) {
      setToast({
        message:
          err.response?.data?.message ||
          'Failed to send message. Please try again.',
        type: 'error',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-offwhite relative overflow-hidden">

      {/* Soft top-right ambient glow */}
      <div className="pointer-events-none absolute -top-20 right-0 w-[480px] h-[480px] rounded-full bg-brandBlue/10 blur-3xl" />

      {/* Top Hero Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">

          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-0.5 bg-gold rounded-full" />

              <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                01 / GET IN TOUCH
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-navy tracking-tight">
              Let’s Frame Your Next Story
            </h1>

            <p className="text-slateBrand text-sm sm:text-base mt-3 leading-relaxed">
              Whether you are commissioning a commercial film, booking studio
              time, or inquiring about our cinematography and photography
              academy, our producers are ready to collaborate.
            </p>
          </div>

          {/* Response Time Badge Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm px-5 py-4 flex items-center gap-3.5 shrink-0 self-start md:self-auto">

            <div className="w-10 h-10 rounded-xl bg-gold/15 flex items-center justify-center text-gold">
              <Clapperboard className="w-5 h-5" />
            </div>

            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slateBrand">
                Response Time
              </div>

              <div className="text-sm font-bold text-navy mt-0.5">
                Within 24 Hours
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Main 2-Column Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 relative z-10">

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

          {/* Left: Send Us a Message Card */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5"
          >

            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-navy">
                  Send Us a Message
                </h2>

                <p className="text-xs text-slateBrand mt-1">
                  Fill out the brief below and our team will route it to the
                  right department.
                </p>
              </div>

              <FileText className="w-6 h-6 text-slate-300 shrink-0" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Full Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Abebe Bikila"
                  className="w-full bg-[#EAF4FB] border border-sky-100 rounded-xl px-3.5 py-2.5 text-sm text-navy placeholder:text-slateBrand/60 focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="abebe@example.et"
                  className="w-full bg-[#EAF4FB] border border-sky-100 rounded-xl px-3.5 py-2.5 text-sm text-navy placeholder:text-slateBrand/60 focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+251 91 123 4567"
                  className="w-full bg-[#EAF4FB] border border-sky-100 rounded-xl px-3.5 py-2.5 text-sm text-navy placeholder:text-slateBrand/60 focus:outline-none focus:ring-2 focus:ring-brandBlue"
                />
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Subject
                </label>

                <select
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  className="w-full bg-[#EAF4FB] border border-sky-100 rounded-xl px-3.5 py-2.5 text-sm text-navy focus:outline-none focus:ring-2 focus:ring-brandBlue"
                >
                  {SUBJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Message */}
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Message
              </label>

              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Tell us about your project timeline, creative vision, or course questions..."
                className="w-full bg-[#EAF4FB] border border-sky-100 rounded-xl px-3.5 py-3 text-sm text-navy placeholder:text-slateBrand/60 focus:outline-none focus:ring-2 focus:ring-brandBlue resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center justify-center gap-2 bg-gold text-navy font-semibold px-6 py-3 rounded-xl shadow-sm hover:brightness-95 transition disabled:opacity-50"
              >
                <span>
                  {sending ? 'Sending...' : 'Send Message'}
                </span>

                <Send className="w-4 h-4" />
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs text-slateBrand">
                <Lock className="w-3.5 h-3.5 text-slateBrand" />
                Your inquiry is kept confidential.
              </span>

            </div>

          </form>

          {/* Right: Contact Information + Map */}
          <div className="lg:col-span-5 space-y-5">

            {/* Dark Navy Contact Information Card */}
            <div className="bg-navy text-white rounded-2xl p-6 sm:p-7 shadow-sm relative overflow-hidden">

              <div className="pointer-events-none absolute -right-4 -top-4 w-28 h-28 border-2 border-white/10 rounded-xl rotate-12" />

              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
                Contact Us
              </span>

              <h3 className="text-xl font-bold mt-1 mb-6">
                Metu, Oromia, Ethiopia
              </h3>

              <div className="space-y-4">

                {/* Location */}
                <div className="flex items-start gap-3.5">

                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-gold">
                      Location
                    </div>

                    <div className="text-sm text-white/90 mt-0.5">
                      Metu, Oromia, Ethiopia
                    </div>
                  </div>

                </div>

                {/* Phone Numbers */}
                <div className="flex items-start gap-3.5">

                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-gold">
                      Contact Us
                    </div>

                    <a
                      href="tel:+251915898799"
                      className="text-sm text-white/90 mt-1 block hover:text-gold transition"
                    >
                      +251 915 898 799
                    </a>

                    <a
                      href="tel:+251942228812"
                      className="text-sm text-white/90 mt-1 block hover:text-gold transition"
                    >
                      +251 942 228 812
                    </a>
                  </div>

                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">

                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-gold">
                      Email
                    </div>

                    <div className="text-sm text-white/90 mt-0.5">
                      info@dreamproduction.et
                    </div>

                    <div className="text-xs text-white/70">
                      academy@dreamproduction.et
                    </div>
                  </div>

                </div>

                {/* Working Hours */}
                <div className="flex items-start gap-3.5">

                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-gold/30 flex items-center justify-center text-gold shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>

                  <div>
                    <div className="text-xs font-semibold text-gold">
                      Working Hours
                    </div>

                    <div className="text-sm text-white/90 mt-0.5">
                      Mon – Fri: 8:30 AM – 6:00 PM
                    </div>

                    <div className="text-xs text-white/70">
                      Sat: 9:00 AM – 2:00 PM (Academy)
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Embedded Google Map Card */}
<div className="relative bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden h-56">

  <iframe
    title="Dream Production Metu Location"
    src="https://www.google.com/maps?q=7HXH%2B3XR%20Dream%20Production%2C%20Metu&output=embed"
    className="w-full h-full border-0"
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
    allowFullScreen
  />


</div>

          </div>

        </div>
      </section>

      {/* Connect With Us Band */}
      <section className="bg-navy text-white border-b border-white/10">

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">

          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
              Connect With Us
            </div>

            <h3 className="text-lg sm:text-xl font-bold mt-1">
              Follow Our Latest Reels &amp; Academy Updates
            </h3>
          </div>

          <div className="flex flex-wrap gap-2.5">

            {socialLinks.map(({ name, url, Icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-gold hover:text-navy border border-white/15 px-4 py-2 rounded-xl text-xs font-semibold transition"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{name}</span>
              </a>
            ))}

          </div>

        </div>
      </section>

      {/* Floating Telegram / Chat Button */}
      <a
        href="https://t.me/dreamproduction"
        target="_blank"
        rel="noreferrer"
        title="Chat with us on Telegram"
        className="fixed bottom-6 right-6 z-50 bg-gold text-navy w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:brightness-95 transition"
      >
        <MessageSquare className="w-5 h-5" />
      </a>

      {/* Toast Notifications */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

    </div>
  );
}