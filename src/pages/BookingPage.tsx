import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { submitBookingRequest } from '../services/contentService';
import {
  BLUEPRINT_LIMITS,
  BOOKING_SERVICE_CATEGORIES,
  type BookingServiceCategory,
} from '../types/media';

export const BookingPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get('service') as BookingServiceCategory | null;

  const initialService: BookingServiceCategory =
    preselected && BOOKING_SERVICE_CATEGORIES.includes(preselected)
      ? preselected
      : 'Video Production';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [requestedService, setRequestedService] =
    useState<BookingServiceCategory>(initialService);
  const [serviceLocation, setServiceLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');

  const serviceLabels: Record<BookingServiceCategory, { sw: string; en: string }> = {
    'Video Production': { sw: 'Uzalishaji wa Video', en: 'Video Production' },
    Photography: { sw: 'Upigaji Picha', en: 'Photography' },
    'Live Streaming': { sw: 'Matangazo ya Moja kwa Moja', en: 'Live Streaming' },
    'Graphic Design': { sw: 'Ubunifu wa Picha', en: 'Graphic Design' },
    'Media Production': { sw: 'Uzalishaji wa Vipindi', en: 'Media Production' },
    Other: { sw: 'Nyingine', en: 'Other' },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanLocation = serviceLocation.trim();

    if (
      cleanName.length < 2 ||
      cleanPhone.length < 5 ||
      cleanLocation.length < 2 ||
      !preferredDate
    ) {
      setStatus('error');
      setErrorMessage(t.booking.errorRequired);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus('error');
      setErrorMessage(t.booking.errorInvalidEmail);
      return;
    }

    setStatus('submitting');
    try {
      const result = await submitBookingRequest({
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        requestedService,
        serviceLocation: cleanLocation,
        preferredDate,
        additionalDetails: additionalDetails.trim(),
      });
      setReferenceNumber(result.referenceNumber);
      setStatus('success');
      setFullName('');
      setPhone('');
      setEmail('');
      setServiceLocation('');
      setPreferredDate('');
      setAdditionalDetails('');
    } catch {
      setStatus('error');
      setErrorMessage(t.booking.errorSubmit);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b border-[#D9DEE8] pb-8">
        <p className="text-xs font-semibold tracking-widest text-[#C47D00]">
          NEEMA LIGHT MEDIA
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#09182D]">
          {t.booking.pageTitle}
        </h1>
        <p className="text-base sm:text-lg text-[#475569] max-w-2xl">
          {t.booking.pageSubtitle}
        </p>
      </header>

      {status === 'success' ? (
        <div className="bg-white border border-[#D9DEE8] rounded-lg p-8 sm:p-10 space-y-5">
          <div className="flex items-center gap-3 text-emerald-800">
            <CheckCircle2 className="w-7 h-7 shrink-0" />
            <h2 className="font-serif text-2xl font-semibold text-[#09182D]">
              {t.booking.successTitle}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
            {t.booking.successDesc}
          </p>
          <div className="bg-[#ECEFF4] border border-[#D9DEE8] rounded-md p-4 inline-block">
            <p className="text-xs text-[#475569] mb-1">{t.booking.referenceLabel}</p>
            <p className="font-mono text-lg font-semibold text-[#09182D] tabular-nums">
              {referenceNumber}
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setReferenceNumber('');
              }}
              className="px-5 py-2.5 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645]"
            >
              {t.booking.newRequestBtn}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#D9DEE8] rounded-lg p-6 sm:p-9 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label htmlFor="bk-name" className="block text-xs font-semibold text-[#09182D]">
                {t.booking.fullName} *
              </label>
              <input
                id="bk-name"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.fullNameMax}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bk-phone" className="block text-xs font-semibold text-[#09182D]">
                {t.booking.phone} *
              </label>
              <input
                id="bk-phone"
                type="tel"
                required
                maxLength={BLUEPRINT_LIMITS.phoneMax}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bk-email" className="block text-xs font-semibold text-[#09182D]">
                {t.booking.email} *
              </label>
              <input
                id="bk-email"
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
                htmlFor="bk-service"
                className="block text-xs font-semibold text-[#09182D]"
              >
                {t.booking.requestedService} *
              </label>
              <select
                id="bk-service"
                value={requestedService}
                onChange={(e) =>
                  setRequestedService(e.target.value as BookingServiceCategory)
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md bg-white focus:outline-none focus:border-[#09182D]"
              >
                {BOOKING_SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {lang === 'sw' ? serviceLabels[cat].sw : serviceLabels[cat].en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="bk-location"
                className="block text-xs font-semibold text-[#09182D]"
              >
                {t.booking.serviceLocation} *
              </label>
              <input
                id="bk-location"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.locationMax}
                value={serviceLocation}
                onChange={(e) => setServiceLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="bk-date" className="block text-xs font-semibold text-[#09182D]">
                {t.booking.preferredDate} *
              </label>
              <input
                id="bk-date"
                type="date"
                required
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="bk-details"
              className="block text-xs font-semibold text-[#09182D]"
            >
              {t.booking.additionalDetails}
            </label>
            <textarea
              id="bk-details"
              rows={4}
              maxLength={BLUEPRINT_LIMITS.detailsMax}
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D9DEE8] rounded-md focus:outline-none focus:border-[#09182D]"
            />
          </div>

          {status === 'error' && (
            <p className="text-sm text-red-700 font-medium" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={status === 'submitting'}
            className="px-6 py-3 bg-[#09182D] text-white text-sm font-semibold rounded-md hover:bg-[#102645] transition-colors disabled:opacity-60"
          >
            {status === 'submitting' ? t.booking.submitting : t.booking.submitBtn}
          </button>
        </form>
      )}
    </div>
  );
};
