import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { submitContactMessage } from '../services/contentService';
import { BLUEPRINT_LIMITS } from '../types/media';

export const ContactPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSiteData();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      fullName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      subject.trim().length < 2 ||
      message.trim().length < 5
    ) {
      setStatus('error');
      setErrorMsg(t.contact.sendError);
      return;
    }

    setStatus('sending');
    try {
      await submitContactMessage({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setStatus('success');
      setFullName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setErrorMsg(t.contact.sendError);
    }
  };

  const socialChannels = [
    { name: 'YouTube', url: settings.youtubeUrl },
    { name: 'Facebook', url: settings.facebookUrl },
    { name: 'Instagram', url: settings.instagramUrl },
    { name: 'TikTok', url: settings.tiktokUrl },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.contact.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-2xl">
          {t.contact.pageSubtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Institutional Contact Channels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
              {t.contact.officialChannels}
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#C47D00] mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-[#09182D]">{t.contact.phoneLabel}</p>
                  <p className="text-[#475569]">
                    {settings.phone || `[${t.contact.pendingNotice}]`}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-4 h-4 text-[#C47D00] mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-[#09182D]">{t.contact.whatsappLabel}</p>
                  {settings.whatsapp ? (
                    <a
                      href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#09182D] underline hover:text-[#C47D00]"
                    >
                      {settings.whatsapp}
                    </a>
                  ) : (
                    <p className="text-[#475569]">[{t.contact.pendingNotice}]</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#C47D00] mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-[#09182D]">{t.contact.emailLabel}</p>
                  <p className="text-[#475569]">
                    {settings.email || `[${t.contact.pendingNotice}]`}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#C47D00] mt-1 shrink-0" />
                <div>
                  <p className="font-semibold text-[#09182D]">{t.contact.locationLabel}</p>
                  <p className="text-[#475569]">
                    {lang === 'sw' ? settings.locationSw : settings.locationEn}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D9DEE8]">
              <p className="text-xs font-semibold text-[#09182D] mb-2.5">
                {lang === 'sw' ? 'Mitandao ya Kijamii' : 'Official Social Channels'}
              </p>
              <div className="flex flex-wrap gap-2">
                {socialChannels.map((s) =>
                  s.url ? (
                    <a
                      key={s.name}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs font-medium bg-[#09182D] text-white rounded-md hover:bg-[#102645]"
                    >
                      {s.name}
                    </a>
                  ) : (
                    <span
                      key={s.name}
                      className="px-3 py-1.5 text-xs text-[#475569] bg-[#ECEFF4] rounded-md"
                    >
                      {s.name} ({lang === 'sw' ? 'Inasubiri' : 'Pending'})
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Message Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
              {t.contact.formTitle}
            </h2>

            {status === 'success' && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-md flex items-center gap-2.5 text-sm text-emerald-900">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{t.contact.sendSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="ct-name" className="block text-xs font-semibold text-[#09182D]">
                  {t.booking.fullName} *
                </label>
                <input
                  id="ct-name"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.fullNameMax}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="ct-phone" className="block text-xs font-semibold text-[#09182D]">
                  {t.booking.phone}
                </label>
                <input
                  id="ct-phone"
                  type="tel"
                  maxLength={BLUEPRINT_LIMITS.phoneMax}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="ct-email" className="block text-xs font-semibold text-[#09182D]">
                  {t.booking.email} *
                </label>
                <input
                  id="ct-email"
                  type="email"
                  required
                  maxLength={BLUEPRINT_LIMITS.emailMax}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ct-subject"
                  className="block text-xs font-semibold text-[#09182D]"
                >
                  {t.contact.subject} *
                </label>
                <input
                  id="ct-subject"
                  type="text"
                  required
                  maxLength={BLUEPRINT_LIMITS.subjectMax}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ct-msg" className="block text-xs font-semibold text-[#09182D]">
                {t.contact.message} *
              </label>
              <textarea
                id="ct-msg"
                rows={5}
                required
                maxLength={BLUEPRINT_LIMITS.messageMax}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
              />
            </div>

            {status === 'error' && (
              <p className="text-sm text-red-700 font-medium" role="alert">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={status === 'sending'}
              className="px-6 py-3 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645] transition-colors disabled:opacity-60"
            >
              {status === 'sending' ? t.contact.sending : t.contact.sendBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
