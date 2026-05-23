'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { buildMediaUrl } from '@/api';
import api from '@/api';
import {
  AlertTriangle, User, Mail, Shield, Heart, PawPrint,
  ChevronRight, Calendar, Loader2, XCircle, ExternalLink,
  AlertCircle, ArrowRight, CheckCircle2, EyeOff
} from 'lucide-react';
import PageBackground from '@/components/shared/PageBackground';

interface PostReport {
  id: string;
  reason: string;
  description?: string | null;
  status: 'OPEN' | 'REVIEWED' | 'DISMISSED' | 'REMOVED';
  createdAt: string;
  post: {
    id: string;
    title: string;
    city?: string | { name?: string | null } | null;
    status: string;
    images?: Array<{ imageUrl: string; isPrimary?: boolean }>;
  } | null;
}

export default function ProfileReports() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Reports states
  const [reports, setReports] = useState<PostReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState<string | null>(null);

  // Redirect admin users
  useEffect(() => {
    if (!isLoading && user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [user, isLoading, router]);

  // Fetch reports
  useEffect(() => {
    if (!user) return;

    const fetchReports = async () => {
      try {
        const { data } = await api.get<PostReport[]>('/reports/my');
        setReports(data);
      } catch (err) {
        console.error('Raporlar yüklenemedi:', err);
        setReportsError('Şikayet raporlarınız yüklenirken bir hata oluştu. Lütfen tekrar deneyin.');
      } finally {
        setLoadingReports(false);
      }
    };

    fetchReports();
  }, [user]);

  const getReportStatusBadge = (status: PostReport['status']) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-[10px] font-black text-amber-700 border border-amber-500/20 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            İnceleniyor
          </span>
        );
      case 'REVIEWED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 px-3 py-1 text-[10px] font-black text-sky-700 border border-sky-500/20 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            İncelendi
          </span>
        );
      case 'DISMISSED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-3 py-1 text-[10px] font-black text-slate-600 border border-slate-500/20 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-slate-400" />
            Reddedildi
          </span>
        );
      case 'REMOVED':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-black text-rose-700 border border-rose-500/20 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
            Kaldırıldı
          </span>
        );
    }
  };

  const translateReason = (reason: string) => {
    const mappings: Record<string, string> = {
      SPAM: 'Gereksiz / Spam İlan',
      ABUSE: 'Kötü Muamele / İstismar',
      MISLEADING: 'Yanıltıcı / Yanlış Bilgi',
      OTHER: 'Diğer Neden',
    };
    return mappings[reason] || reason;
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
            Şikayet <span className="bg-gradient-to-r from-orange-500 to-rose-600 bg-clip-text text-transparent">Raporlarım</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-gray-400">Şikayet ettiğiniz ilanların inceleme süreçlerini buradan izleyebilirsiniz.</p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 items-stretch flex-1 min-h-0 lg:overflow-hidden pb-4">
          {/* Left Column: Avatar, Stats & Sidebar Card */}
          <div className="lg:col-span-1 animate-slideUp flex lg:h-full lg:min-h-0">
            <div className="w-full overflow-hidden rounded-[2.5rem] border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-500/[0.03] text-center relative group flex flex-col justify-between h-full lg:min-h-0">
              {/* Decorative background glow */}
              <div className="absolute -right-10 -top-10 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl opacity-50 pointer-events-none" />

              <div className="space-y-4">
                <div className="relative mx-auto h-28 w-28">
                  <div
                    className="relative h-full w-full overflow-hidden rounded-full p-[2px] bg-gradient-to-tr from-orange-400 via-pink-500 to-rose-500 shadow-lg shadow-pink-500/10 flex items-center justify-center animate-pulse-slow"
                  >
                    <div className="h-full w-full rounded-full overflow-hidden border-2 border-white bg-white">
                      {user?.profileImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={buildMediaUrl(user.profileImageUrl) || undefined}
                          alt={user.fullName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange-100 to-amber-50">
                          <User className="h-10 w-10 text-orange-300 animate-bounce-slow" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight leading-tight">{user?.fullName}</h2>
                  <p className="mt-1 flex items-center justify-center gap-1 text-xs font-bold text-gray-400/90 hover:text-orange-500 transition-colors">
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

              {/* Combined Quick Links inside same card */}
              <div className="pt-5 border-t border-gray-100/80 mt-auto space-y-1 text-left">
                <h3 className="mb-2 text-[8px] font-black uppercase tracking-widest text-gray-400 pl-2">Hızlı Erişim</h3>
                {[
                  { label: 'Profil Bilgilerim', href: '/profile/settings', icon: User },
                  { label: 'İlanlarım', href: '/my-listings', icon: PawPrint },
                  { label: 'Başvurularım', href: '/my-requests', icon: Heart },
                  { label: 'Gizlilik ve Güvenlik', href: '/profile/privacy', icon: Shield },
                  { label: 'Şikayetlerim', href: '/profile/reports', icon: AlertTriangle, active: true },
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

          {/* Right Column: Reports Feed */}
          <div className="lg:col-span-2 animate-slideUp flex lg:h-full lg:min-h-0" style={{ animationDelay: '0.1s' }}>
            <div className="w-full rounded-[2.5rem] border border-white/60 bg-white/85 backdrop-blur-xl p-5 sm:p-6 shadow-xl shadow-orange-500/5 relative overflow-hidden flex flex-col h-full lg:min-h-0 justify-between">
              <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

              <div className="relative z-10 flex flex-col h-full overflow-hidden lg:min-h-0 justify-start text-left w-full">
                {/* Scrollable container for report cards */}
                <div className="flex-1 lg:overflow-y-auto pr-0 lg:pr-1 space-y-4 custom-scrollbar lg:min-h-0 w-full">
                  {loadingReports ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-3">
                      <Loader2 className="h-8 h-8 animate-spin text-orange-500" />
                      <p className="text-xs font-bold text-gray-400 animate-pulse">Raporlar yükleniyor...</p>
                    </div>
                  ) : reportsError ? (
                    <div className="flex flex-col items-center rounded-[2rem] border border-red-150 bg-red-50/50 backdrop-blur-md p-8 text-center animate-fadeIn shadow-sm">
                      <AlertCircle className="h-12 w-12 text-red-500 mb-3 animate-bounce" />
                      <h4 className="text-sm font-black text-red-800">Sistem Hatası</h4>
                      <p className="mt-1.5 text-xs font-bold text-red-600 leading-normal max-w-sm">{reportsError}</p>
                    </div>
                  ) : reports.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-[2rem] border-2 border-dashed border-gray-100 bg-white/40 p-12 text-center animate-fadeIn shadow-sm min-h-[350px]">
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-orange-100/55 to-rose-50 border border-orange-100 shadow-md">
                        <AlertTriangle className="h-7 w-7 text-orange-500 animate-pulse" />
                      </div>
                      <h4 className="text-base font-black text-gray-800">Aktif Şikayet Raporu Bulunmuyor</h4>
                      <p className="mt-2 max-w-xs text-xs font-bold text-gray-400 leading-relaxed">
                        Sistemimizin ve dostlarımızın güvenliği için şüpheli, uygunsuz veya yanıltıcı bulduğunuz ilanları şikayet ederek topluluğumuza destek olabilirsiniz.
                      </p>
                      <button
                        onClick={() => router.push('/posts')}
                        className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-5 py-2.5 text-xs font-black text-white shadow-md hover:-translate-y-0.5 transition duration-300 outline-none cursor-pointer"
                      >
                        İlanları Keşfet <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4 pr-1 pb-4">
                      {reports.map((report) => {
                        const primaryImage = report.post?.images?.find((img) => img.isPrimary) || report.post?.images?.[0];
                        const imageUrl = buildMediaUrl(primaryImage?.imageUrl);
                        const isResolved = ['REVIEWED', 'DISMISSED', 'REMOVED'].includes(report.status);

                        return (
                          <div
                            key={report.id}
                            className="rounded-[2rem] border border-white/75 bg-white/60 backdrop-blur-xl p-4 sm:p-5 shadow-md shadow-orange-500/[0.01] hover:shadow-xl hover:shadow-orange-500/[0.03] hover:-translate-y-0.5 transition duration-300 relative group flex flex-col md:flex-row gap-4 items-stretch border-l-4 border-l-orange-500"
                          >
                            {/* Left Image / Placeholder Box */}
                            <div className="w-full md:w-32 h-32 md:h-auto rounded-2xl overflow-hidden shrink-0 bg-slate-50 border border-gray-150/40 relative shadow-inner">
                              {report.post && imageUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={imageUrl}
                                  alt={report.post.title}
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              ) : (
                                <div className={`flex h-full w-full flex-col items-center justify-center gap-1 text-center bg-gradient-to-br ${report.post ? 'from-orange-100 to-rose-50 text-orange-400' : 'from-rose-100 to-rose-50 text-rose-500'}`}>
                                  {report.post ? (
                                    <PawPrint className="w-8 h-8 text-orange-400/80 animate-pulse" />
                                  ) : (
                                    <>
                                      <EyeOff className="w-7 h-7 text-rose-500/80" />
                                      <span className="text-[8px] font-black uppercase tracking-wider">Silinmiş</span>
                                    </>
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Center and Right content */}
                            <div className="flex-1 flex flex-col justify-between space-y-3">
                              {/* Top row */}
                              <div className="flex items-start justify-between gap-4">
                                <div className="text-left flex-1 min-w-0">
                                  {report.post ? (
                                    <button
                                      onClick={() => router.push(`/posts/${report.post?.id}`)}
                                      className="text-sm font-black text-gray-800 hover:text-orange-500 transition duration-300 flex items-center gap-1.5 leading-tight text-left cursor-pointer outline-none truncate w-full"
                                    >
                                      {report.post.title}
                                      <ExternalLink className="h-3.5 w-3.5 text-gray-400 group-hover:text-orange-500 shrink-0" />
                                    </button>
                                  ) : (
                                    <span className="text-sm font-black text-rose-600 flex items-center gap-1.5 leading-tight">
                                      <XCircle className="h-4.5 w-4.5 shrink-0 animate-pulse" />
                                      Bu İlan Yayından Kaldırıldı
                                    </span>
                                  )}
                                  <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold text-gray-400">
                                    {report.post?.city && (
                                      <span className="bg-slate-100 rounded-lg px-2 py-0.5 text-gray-500 font-bold border border-gray-200/40">
                                        {typeof report.post.city === 'object' ? report.post.city.name : report.post.city}
                                      </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-3 w-3 text-orange-400" />
                                      {new Date(report.createdAt).toLocaleDateString('tr-TR')}
                                    </span>
                                  </div>
                                </div>
                                <div className="shrink-0">
                                  {getReportStatusBadge(report.status)}
                                </div>
                              </div>

                              {/* Message details */}
                              <div className="space-y-2 text-left">
                                <div className="flex gap-2 items-center">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 shrink-0 w-20">Şikayet Nedeni:</span>
                                  <span className="inline-block rounded-xl bg-orange-500/10 px-2.5 py-0.5 text-[9px] font-black text-orange-700 border border-orange-200/30">
                                    {translateReason(report.reason)}
                                  </span>
                                </div>

                                <div className="flex gap-2 items-start">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-gray-400 shrink-0 w-20 mt-1.5">Açıklamanız:</span>
                                  <div className="flex-1 rounded-2xl bg-white/80 border border-gray-150/40 p-3 text-[10px] sm:text-xs font-semibold text-gray-600 leading-relaxed shadow-sm">
                                    {report.description || (
                                      <span className="text-gray-400 italic">Detaylı açıklama belirtilmemiş.</span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Stepper process line */}
                              <div className="pt-2">
                                <div className="flex items-center w-full max-w-md">
                                  {/* Step 1 */}
                                  <div className="flex items-center">
                                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow shadow-emerald-200">
                                      <CheckCircle2 className="h-3 w-3" />
                                    </div>
                                    <span className="ml-1.5 text-[9px] font-black text-emerald-600">Gönderildi</span>
                                  </div>

                                  {/* Line 1 */}
                                  <div className="flex-1 h-0.5 mx-2 bg-gradient-to-r from-emerald-500 to-amber-500" />

                                  {/* Step 2 */}
                                  <div className="flex items-center">
                                    <div className={`flex h-5 w-5 items-center justify-center rounded-full text-white shadow ${
                                      report.status === 'OPEN' 
                                        ? 'bg-amber-500 animate-pulse shadow-amber-200' 
                                        : isResolved 
                                          ? 'bg-emerald-500 shadow-emerald-200' 
                                          : 'bg-gray-200'
                                    }`}>
                                      {isResolved ? (
                                        <CheckCircle2 className="h-3 w-3" />
                                      ) : (
                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                      )}
                                    </div>
                                    <span className={`ml-1.5 text-[9px] font-black ${
                                      report.status === 'OPEN'
                                        ? 'text-amber-500'
                                        : isResolved
                                          ? 'text-emerald-600'
                                          : 'text-gray-400'
                                    }`}>İnceleniyor</span>
                                  </div>

                                  {/* Line 2 */}
                                  <div className={`flex-1 h-0.5 mx-2 ${
                                    isResolved 
                                      ? 'bg-gradient-to-r from-emerald-500 to-sky-500' 
                                      : 'bg-gray-100'
                                  }`} />

                                  {/* Step 3 */}
                                  <div className="flex items-center">
                                    <div className={`flex h-5 w-5 items-center justify-center rounded-full text-white shadow ${
                                      report.status === 'REVIEWED'
                                        ? 'bg-sky-500 shadow-sky-200'
                                        : report.status === 'REMOVED'
                                          ? 'bg-rose-500 shadow-rose-200'
                                          : report.status === 'DISMISSED'
                                            ? 'bg-slate-500 shadow-slate-200'
                                            : 'bg-gray-200'
                                    }`}>
                                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                    </div>
                                    <span className={`ml-1.5 text-[9px] font-black ${
                                      report.status === 'REVIEWED'
                                        ? 'text-sky-500'
                                        : report.status === 'REMOVED'
                                          ? 'text-rose-500'
                                          : report.status === 'DISMISSED'
                                            ? 'text-slate-500'
                                            : 'text-gray-400'
                                    }`}>
                                      {report.status === 'REMOVED' 
                                        ? 'İlan Kaldırıldı' 
                                        : report.status === 'DISMISSED' 
                                          ? 'Sonuçlandı' 
                                          : report.status === 'REVIEWED'
                                            ? 'İncelendi'
                                            : 'Tamamlandı'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
