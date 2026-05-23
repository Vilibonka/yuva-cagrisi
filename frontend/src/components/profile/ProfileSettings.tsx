'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { userService } from '@/services/userService';
import { useCities } from '@/hooks/useCities';
import { getApiErrorMessage } from '@/lib/errors';
import { buildMediaUrl } from '@/api';
import toast from 'react-hot-toast';
import {
  Camera, User, Mail, Phone, MapPin,
  Info, CheckCircle2, AlertCircle, Loader2,
  ChevronRight, Heart, PawPrint, Shield
} from 'lucide-react';
import PageBackground from '@/components/shared/PageBackground';

export default function ProfileSettings() {
  const { user, updateUser, isLoading } = useAuth();
  const router = useRouter();
  const { cities, loading: loadingCities } = useCities();

  // Profile Form States
  const [formData, setFormData] = useState({
    fullName: '',
    contactPhone: '',
    city: '',
    biography: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync profile details
  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        contactPhone: user.contactPhone || '',
        city: user.city || '',
        biography: user.biography || '',
      });
    }
  }, [user]);

  // Admin check
  useEffect(() => {
    if (!isLoading && user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [user, isLoading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const uploadData = new FormData();
    uploadData.append('avatar', file);

    try {
      const data = await userService.updateAvatar(uploadData);
      updateUser(data);
      toast.success('Profil fotoğrafınız başarıyla güncellendi!');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Profil fotoğrafı yüklenemedi.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (formData.contactPhone && !/^05\d{9}$/.test(formData.contactPhone)) {
      setError('Telefon numarası 05 ile başlamalı ve 11 haneli olmalıdır (Örn: 05XXXXXXXXX)');
      setLoading(false);
      return;
    }

    try {
      const data = await userService.updateProfile(formData);
      updateUser(data);
      setSuccess(true);
      toast.success('Profil bilgileriniz başarıyla kaydedildi!');
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Profil güncellenemedi.'));
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || (user?.role === 'ADMIN')) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    );
  }

  return (
    <div className="relative w-full lg:h-[calc(100vh-160px)] flex flex-col justify-start items-center overflow-hidden py-0">
      {/* Dynamic styles to hide footer on this page and format the custom scrollbar */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media (min-width: 1024px) {
          footer {
            display: none !important;
          }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(249, 115, 22, 0.2);
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(249, 115, 22, 0.4);
        }
      `}} />

      {/* Background Decor */}
      <PageBackground />

      <div className="relative z-10 w-full max-w-6xl px-4 flex flex-col h-full space-y-3 lg:space-y-4 min-h-0">
        {/* Header Section */}
        <div className="text-center sm:text-left animate-fadeIn shrink-0">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900 leading-none">
            Profil <span className="bg-gradient-to-r from-orange-500 to-rose-600 bg-clip-text text-transparent">Bilgilerim</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-gray-400">
            Kişisel bilgilerinizi yönetin ve profilinizi özelleştirin.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 items-stretch flex-1 min-h-0 lg:overflow-hidden pb-4">
          {/* Left Column: Avatar, Stats & Quick Links Sidebar Card */}
          <div className="lg:col-span-1 animate-slideUp flex lg:h-full lg:min-h-0">
            <div className="w-full overflow-hidden rounded-[2.5rem] border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-500/[0.03] text-center relative group flex flex-col justify-between h-full lg:min-h-0">
              {/* Decorative background glow */}
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl opacity-50 pointer-events-none" />

              <div className="space-y-4">
                <div className="relative mx-auto h-28 w-28">
                  <div
                    onClick={handleAvatarClick}
                    className="group/avatar relative h-full w-full cursor-pointer overflow-hidden rounded-full p-[2px] bg-gradient-to-tr from-orange-400 via-pink-500 to-rose-500 shadow-lg shadow-pink-500/10 transition-all duration-500 hover:scale-105 active:scale-95 flex items-center justify-center"
                  >
                    <div className="h-full w-full rounded-full overflow-hidden border-2 border-white bg-white">
                      {user?.profileImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={buildMediaUrl(user.profileImageUrl) || undefined}
                          alt={user.fullName}
                          className="h-full w-full object-cover transition-all duration-500 group-hover/avatar:scale-105 group-hover/avatar:opacity-85"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50">
                          <User className="h-10 w-10 text-orange-300" />
                        </div>
                      )}
                    </div>

                    <div className="absolute inset-0 rounded-full flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-300 group-hover/avatar:opacity-100">
                      {uploading ? (
                        <Loader2 className="h-6 w-6 animate-spin text-white" />
                      ) : (
                        <Camera className="h-6 w-6 text-white scale-90 group-hover/avatar:scale-100 transition-transform duration-300" />
                      )}
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </div>

                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight leading-tight">{user?.fullName}</h2>
                  <p className="mt-1 flex items-center justify-center gap-1 text-xs font-bold text-gray-400/90 hover:text-orange-500 transition-colors duration-300">
                    <Mail className="h-3.5 w-3.5 text-orange-400 shrink-0" /> {user?.email}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-gradient-to-br from-orange-50/70 to-orange-100/20 border border-orange-100/30 p-3 shadow-sm">
                    <div className="mb-0.5 text-[8px] font-black uppercase tracking-widest text-orange-600/70">Rol</div>
                    <div className="text-xs font-black text-orange-700">Kullanıcı</div>
                  </div>
                  <div className="rounded-2xl bg-gradient-to-br from-gray-50/80 to-gray-100/30 border border-gray-100/50 p-3 shadow-sm">
                    <div className="mb-0.5 text-[8px] font-black uppercase tracking-widest text-gray-500/70">Üyelik</div>
                    <div className="text-xs font-black text-gray-700">
                      {user?.createdAt ? new Date(user.createdAt).getFullYear() : '2026'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Quick Links instead of unified tabs */}
              <div className="pt-5 border-t border-gray-100/80 mt-auto space-y-1 text-left">
                <h3 className="mb-2 text-[8px] font-black uppercase tracking-widest text-gray-400 pl-2">Hızlı Erişim</h3>
                {[
                  { label: 'Profil Bilgilerim', href: '/profile/settings', icon: User, active: true },
                  { label: 'İlanlarım', href: '/my-listings', icon: PawPrint },
                  { label: 'Başvurularım', href: '/my-requests', icon: Heart },
                  { label: 'Gizlilik ve Güvenlik', href: '/profile/privacy', icon: Shield },
                ].map((link) => (
                  <button
                    key={link.label}
                    onClick={() => router.push(link.href)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-black border transition-all duration-300 outline-none cursor-pointer ${
                      link.active
                        ? 'border-orange-100 bg-orange-500/[0.04] text-orange-600 shadow-sm'
                        : 'border-transparent text-gray-500 hover:border-orange-200/40 hover:bg-orange-500/[0.02] hover:text-orange-600 group'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <link.icon className={`h-4 w-4 transition-colors ${
                        link.active ? 'text-orange-500' : 'text-gray-400 group-hover:text-orange-500'
                      }`} />
                      <span>{link.label}</span>
                    </div>
                    <ChevronRight className={`h-3.5 w-3.5 transition duration-300 ${
                      link.active ? 'opacity-100 text-orange-500' : 'opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                    }`} />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Profile Info Form */}
          <div className="lg:col-span-2 animate-slideUp flex lg:h-full lg:min-h-0" style={{ animationDelay: '0.1s' }}>
            <div className="w-full rounded-[2.5rem] border border-white/60 bg-white/85 backdrop-blur-xl p-6 sm:p-7 shadow-xl shadow-orange-500/5 relative overflow-hidden flex flex-col h-full lg:min-h-0 justify-between">
              <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

              <form onSubmit={handleSubmit} className="relative z-10 flex flex-col h-full justify-between overflow-hidden lg:min-h-0">
                {/* Scrollable area for inputs */}
                <div className="flex-1 lg:overflow-y-auto pr-0 lg:pr-3 space-y-5 mb-4 custom-scrollbar lg:min-h-0">
                  {error && (
                    <div className="flex items-center gap-3 rounded-xl border border-red-150 bg-red-50/70 backdrop-blur-md p-3 text-xs font-bold text-red-700 animate-fadeIn">
                      <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                      {error}
                    </div>
                  )}
                  {success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-150 bg-emerald-50/70 backdrop-blur-md p-3 text-xs font-bold text-emerald-700 animate-fadeIn">
                      <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
                      Profiliniz başarıyla güncellendi!
                    </div>
                  )}

                  {/* Temel Bilgiler */}
                  <div className="space-y-4 text-left">
                    <div className="flex items-center gap-2 border-b border-gray-150/40 pb-2">
                      <div className="p-1 rounded-md bg-orange-50 text-orange-600">
                        <User className="h-4 w-4" />
                      </div>
                      <h3 className="text-sm font-black text-gray-800 tracking-tight uppercase">Genel Bilgiler</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="ml-1 text-[9px] font-black uppercase tracking-widest text-gray-400">Ad Soyad</label>
                        <div className="relative group/input">
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-gray-400 group-focus-within/input:bg-orange-50 group-focus-within/input:border-orange-100 group-focus-within/input:text-orange-500 transition-all duration-300 shadow-sm">
                            <User className="h-3.5 w-3.5" />
                          </div>
                          <input
                            name="fullName"
                            type="text"
                            required
                            className="block w-full rounded-xl border border-gray-200/80 bg-white/50 py-3 pl-12 pr-3 text-xs font-bold text-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 shadow-sm"
                            value={formData.fullName}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="ml-1 text-[9px] font-black uppercase tracking-widest text-gray-400">İletişim Telefonu</label>
                        <div className="relative group/input">
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-gray-400 group-focus-within/input:bg-orange-50 group-focus-within/input:border-orange-100 group-focus-within/input:text-orange-500 transition-all duration-300 shadow-sm">
                            <Phone className="h-3.5 w-3.5" />
                          </div>
                          <input
                            name="contactPhone"
                            type="tel"
                            maxLength={11}
                            placeholder="05xx xxx xx xx"
                            className="block w-full rounded-xl border border-gray-200/80 bg-white/50 py-3 pl-12 pr-3 text-xs font-bold text-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 shadow-sm"
                            value={formData.contactPhone}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 sm:col-span-2">
                        <label className="ml-1 text-[9px] font-black uppercase tracking-widest text-gray-400">Şehir</label>
                        <div className="relative group/input">
                          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-gray-400 group-focus-within/input:bg-orange-50 group-focus-within/input:border-orange-100 group-focus-within/input:text-orange-500 transition-all duration-300 shadow-sm">
                            <MapPin className="h-3.5 w-3.5" />
                          </div>
                          <select
                            name="city"
                            disabled={loadingCities}
                            className="block w-full appearance-none rounded-xl border border-gray-200/80 bg-white/50 py-3 pl-12 pr-10 text-xs font-bold text-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 shadow-sm cursor-pointer"
                            value={formData.city}
                            onChange={handleChange}
                          >
                            <option value="">{loadingCities ? 'Şehirler Yükleniyor...' : 'Şehir Seçin'}</option>
                            {cities.map(c => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="ml-1 text-[9px] font-black uppercase tracking-widest text-gray-400">Biyografi</label>
                      <div className="relative group/input">
                        <div className="absolute left-3.5 top-3.5 h-7 w-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-gray-400 group-focus-within/input:bg-orange-50 group-focus-within/input:border-orange-100 group-focus-within/input:text-orange-500 transition-all duration-300 shadow-sm">
                          <Info className="h-3.5 w-3.5" />
                        </div>
                        <textarea
                          name="biography"
                          rows={4}
                          placeholder="Kendinizden bahsedin..."
                          className="block w-full rounded-xl border border-gray-200/80 bg-white/50 py-3 pl-12 pr-3 text-xs font-bold text-gray-800 transition-all focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-orange-500/10 shadow-sm resize-none"
                          value={formData.biography}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Save Button fixed at bottom of card */}
                <div className="pt-2 shrink-0 border-t border-gray-100">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 via-orange-600 to-rose-600 py-3.5 text-sm font-black text-white shadow-lg shadow-orange-500/10 transition-all duration-300 hover:scale-[1.01] hover:-translate-y-0.5 active:scale-[0.99] disabled:opacity-70 disabled:pointer-events-none"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                        Güncelleniyor...
                      </>
                    ) : (
                      'Değişiklikleri Kaydet'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
