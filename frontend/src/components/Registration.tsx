'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/api';
import { getApiErrorMessage } from '@/lib/errors';
import Link from 'next/link';
import AuthLayout from '@/components/shared/AuthLayout';

const Registration = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    contactPhone: '',
    city: '',
    biography: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const [cities, setCities] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    api.get('/cities').then(res => setCities(res.data)).catch(console.error);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (formData.contactPhone && !/^05\d{9}$/.test(formData.contactPhone)) {
      setError('Telefon numarası 05 ile başlamalı ve 11 haneli olmalıdır (Örn: 05XXXXXXXXX)');
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.post('/auth/register', formData);
      login({
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Kayıt yapılamadı. Bilgilerinizi kontrol edin.'));
    } finally {
      setLoading(false);
    }
  };

  const canGoStep2 = formData.fullName && formData.email && formData.password;

  const inputClass =
    'block w-full rounded-xl border border-gray-200 bg-gray-50/50 pl-12 pr-4 py-3.5 text-gray-900 placeholder-gray-400 text-sm transition-all duration-200 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100 hover:border-gray-300';

  return (
    <AuthLayout
      sideTitle="Ailemize Katılın"
      sideSubtitle="Hesap oluşturarak binlerce sokak hayvanına yuva bulma yolculuğuna başlayın."
      formWidthClass="lg:w-[60%]"
      sideWidthClass="lg:w-[40%]"
      maxCardWidthClass="max-w-[1080px]"
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4 lg:hidden">
          <span className="text-2xl">🐾</span>
          <span className="text-lg font-black text-orange-600 tracking-tight">BİR YUVA BİR DOST</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Hesap Oluşturun 🎉</h1>
        <p className="mt-2 text-gray-500 text-sm">Birkaç adımda kayıt olun ve hemen başlayın</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-3 mb-7">
        <button type="button" onClick={() => setStep(1)} className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${step === 1 ? 'bg-orange-500 text-white shadow-lg shadow-orange-200/50' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">1</span> Hesap Bilgileri
        </button>
        <div className="w-6 h-px bg-gray-200" />
        <button type="button" onClick={() => canGoStep2 && setStep(2)} className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${step === 2 ? 'bg-orange-500 text-white shadow-lg shadow-orange-200/50' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'} ${!canGoStep2 ? 'opacity-50 cursor-not-allowed' : ''}`}>
          <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">2</span> Kişisel Bilgiler
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl bg-red-50 border border-red-100 p-4 text-sm text-red-600 mb-5">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
          </div>
          <span className="font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="space-y-2">
              <label htmlFor="reg-fullName" className="block text-sm font-semibold text-gray-700">Ad Soyad *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <input id="reg-fullName" name="fullName" type="text" required className={inputClass} placeholder="Adınız Soyadınız" value={formData.fullName} onChange={handleChange} />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="reg-email" className="block text-sm font-semibold text-gray-700">E-posta *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <input id="reg-email" name="email" type="email" required className={inputClass} placeholder="ornek@email.com" value={formData.email} onChange={handleChange} />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="reg-password" className="block text-sm font-semibold text-gray-700">Şifre *</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                </div>
                <input id="reg-password" name="password" type={showPassword ? 'text' : 'password'} required className={`${inputClass} !pr-12`} placeholder="En az 6 karakter" value={formData.password} onChange={handleChange} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors">
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                  )}
                </button>
              </div>
            </div>

            <button type="button" disabled={!canGoStep2} onClick={() => setStep(2)} className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-orange-200/50 transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0">
              Devam Et
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-5 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label htmlFor="reg-phone" className="block text-sm font-semibold text-gray-700">Telefon</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  </div>
                  <input id="reg-phone" name="contactPhone" type="text" maxLength={11} className={inputClass} placeholder="05xx xxx xx xx" value={formData.contactPhone} onChange={handleChange} />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="reg-city" className="block text-sm font-semibold text-gray-700">Şehir</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <select id="reg-city" name="city" className={`${inputClass} appearance-none bg-white`} value={formData.city} onChange={handleChange}>
                    <option value="">Şehir Seçin</option>
                    {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="reg-bio" className="block text-sm font-semibold text-gray-700">Hakkınızda</label>
              <textarea id="reg-bio" name="biography" rows={3} className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3.5 text-gray-900 placeholder-gray-400 text-sm transition-all duration-200 focus:border-orange-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-100 hover:border-gray-300 resize-none" placeholder="Kendinizden kısaca bahsedin..." value={formData.biography} onChange={handleChange} />
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={() => setStep(1)} className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 px-6 py-4 text-sm font-bold text-gray-600 transition-all duration-200 hover:border-gray-300 hover:bg-gray-50">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Geri
              </button>
              <button type="submit" disabled={loading} className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-orange-200/50 transition-all duration-300 hover:from-orange-600 hover:to-orange-700 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0">
                {loading ? (
                  <><svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> Kayıt yapılıyor...</>
                ) : (
                  <>Kayıt Ol 🎉</>
                )}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Divider */}
      <div className="relative my-7">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
        <div className="relative flex justify-center text-xs"><span className="bg-white px-4 text-gray-400 font-medium">veya</span></div>
      </div>

      {/* Login Link */}
      <p className="text-center text-sm text-gray-500 font-medium">
        Zaten hesabınız var mı?{' '}
        <Link href="/login" className="font-bold text-orange-500 hover:text-orange-600 transition-colors underline decoration-orange-200 underline-offset-2 hover:decoration-orange-400">
          Giriş Yap
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Registration;
