'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { userService } from '@/services/userService';
import { buildMediaUrl } from '@/api';
import api from '@/api';
import toast from 'react-hot-toast';
import {
  Shield, User, Mail, Clock, MessageSquare,
  ChevronRight, Heart, PawPrint, Ban, AlertTriangle,
  Loader2, Trash2, Check
} from 'lucide-react';
import PageBackground from '@/components/shared/PageBackground';

interface BlockedUser {
  id: string;
  blocked: {
    id: string;
    fullName: string;
    email: string;
    profileImageUrl?: string | null;
  };
  reason?: string | null;
  createdAt: string;
}

export default function ProfilePrivacy() {
  const { user, updateUser, isLoading } = useAuth();
  const router = useRouter();

  // Privacy states
  const [showLastSeen, setShowLastSeen] = useState(true);
  const [showReadReceipts, setShowReadReceipts] = useState(true);
  const [updatingPrivacy, setUpdatingPrivacy] = useState<string | null>(null);

  // Blocked users states
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [loadingBlocks, setLoadingBlocks] = useState(true);
  const [unblockingId, setUnblockingId] = useState<string | null>(null);

  // Sync privacy states from auth user context
  useEffect(() => {
    if (user) {
      setShowLastSeen(user.showLastSeen ?? true);
      setShowReadReceipts(user.showReadReceipts ?? true);
    }
  }, [user]);

  // Redirect admin users
  useEffect(() => {
    if (!isLoading && user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [user, isLoading, router]);

  // Fetch blocked users
  useEffect(() => {
    if (!user) return;

    const fetchBlocked = async () => {
      try {
        const { data } = await api.get<BlockedUser[]>('/user-blocks');
        setBlockedUsers(data);
      } catch (err) {
        console.error('Engelli kullanıcılar yüklenemedi:', err);
      } finally {
        setLoadingBlocks(false);
      }
    };

    fetchBlocked();
  }, [user]);

  // Toggle privacy switch helper
  const handleTogglePrivacy = async (name: 'showLastSeen' | 'showReadReceipts', currentValue: boolean) => {
    setUpdatingPrivacy(name);
    const newValue = !currentValue;
    try {
      const updated = await userService.updateProfile({ [name]: newValue });
      updateUser(updated);
      if (name === 'showLastSeen') setShowLastSeen(newValue);
      if (name === 'showReadReceipts') setShowReadReceipts(newValue);
      toast.success('Gizlilik ayarı başarıyla güncellendi.');
    } catch {
      toast.error('Ayarlar kaydedilirken bir hata oluştu.');
    } finally {
      setUpdatingPrivacy(null);
    }
  };

  // Unblock user helper
  const handleUnblock = async (targetUserId: string) => {
    setUnblockingId(targetUserId);
    try {
      await api.delete(`/user-blocks/${targetUserId}`);
      setBlockedUsers((prev) => prev.filter((b) => b.blocked.id !== targetUserId));
      toast.success('Kullanıcının engeli kaldırıldı.');
    } catch {
      toast.error('Engel kaldırılırken bir hata oluştu.');
    } finally {
      setUnblockingId(null);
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
            Gizlilik ve <span className="bg-gradient-to-r from-orange-500 to-rose-600 bg-clip-text text-transparent">Güvenlik</span>
          </h1>
          <p className="mt-1 text-xs font-medium text-gray-400">Gizlilik tercihlerinizi yönetin ve engellenen kullanıcıları kontrol edin.</p>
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
                    className="relative h-full w-full overflow-hidden rounded-full p-[2px] bg-gradient-to-tr from-orange-400 via-pink-500 to-rose-500 shadow-lg shadow-pink-500/10 flex items-center justify-center"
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
                          <User className="h-10 w-10 text-orange-300" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight leading-tight">{user?.fullName}</h2>
                  <p className="mt-1 flex items-center justify-center gap-1 text-xs font-bold text-gray-400/90">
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
                  { label: 'Gizlilik ve Güvenlik', href: '/profile/privacy', icon: Shield, active: true },
                  { label: 'Şikayetlerim', href: '/profile/reports', icon: AlertTriangle },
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

          {/* Right Column: Privacy Content */}
          <div className="lg:col-span-2 animate-slideUp flex lg:h-full lg:min-h-0" style={{ animationDelay: '0.1s' }}>
            <div className="w-full rounded-[2.5rem] border border-white/60 bg-white/85 backdrop-blur-xl p-6 sm:p-7 shadow-xl shadow-orange-500/5 relative overflow-hidden flex flex-col h-full lg:min-h-0 justify-between">
              <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

              <div className="relative z-10 flex flex-col h-full overflow-hidden lg:min-h-0 justify-start text-left">
                <div className="flex-1 lg:overflow-y-auto pr-0 lg:pr-3 space-y-6 custom-scrollbar lg:min-h-0">
                  {/* Privacy Toggles */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-gray-150/40 pb-2">
                      <div className="p-1 rounded-md bg-orange-50 text-orange-600">
                        <Shield className="h-4 w-4" />
                      </div>
                      <h3 className="text-xs font-black text-gray-800 tracking-tight uppercase">Hesap Gizliliği</h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:border-orange-200/40 hover:bg-orange-500/[0.02]">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 border border-slate-100 text-gray-400">
                            <Clock className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-gray-800 tracking-tight">Son Görülme</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-0.5">Çevrimiçi durumunuz.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePrivacy('showLastSeen', showLastSeen)}
                          disabled={updatingPrivacy === 'showLastSeen'}
                          className={`w-11 h-6 rounded-full p-[2px] transition-colors duration-300 outline-none cursor-pointer relative flex items-center shrink-0 ${
                            showLastSeen ? 'bg-orange-500' : 'bg-gray-200'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center transition-all duration-300 ${
                              showLastSeen ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          >
                            {showLastSeen && <Check className="h-3 w-3 text-orange-500 stroke-[3px]" />}
                          </div>
                        </button>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:border-orange-200/40 hover:bg-orange-500/[0.02]">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-50 border border-slate-100 text-gray-400">
                            <MessageSquare className="h-4.5 w-4.5" />
                          </div>
                          <div>
                            <p className="text-xs font-black text-gray-800 tracking-tight">Okundu Bilgisi</p>
                            <p className="text-[10px] font-bold text-gray-400 mt-0.5">Okundu onayları.</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePrivacy('showReadReceipts', showReadReceipts)}
                          disabled={updatingPrivacy === 'showReadReceipts'}
                          className={`w-11 h-6 rounded-full p-[2px] transition-colors duration-300 outline-none cursor-pointer relative flex items-center shrink-0 ${
                            showReadReceipts ? 'bg-orange-500' : 'bg-gray-200'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full bg-white shadow-md flex items-center justify-center transition-all duration-300 ${
                              showReadReceipts ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          >
                            {showReadReceipts && <Check className="h-3 w-3 text-orange-500 stroke-[3px]" />}
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Blocked Users Section */}
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2 border-b border-gray-150/40 pb-2">
                      <div className="p-1 rounded-md bg-orange-50 text-orange-600">
                        <Ban className="h-4 w-4" />
                      </div>
                      <h3 className="text-xs font-black text-gray-800 tracking-tight uppercase">Engellenen Kullanıcılar</h3>
                    </div>

                    {loadingBlocks ? (
                      <div className="flex items-center justify-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin text-orange-500" />
                      </div>
                    ) : blockedUsers.length === 0 ? (
                      <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-gray-100 bg-white/40 p-8 text-center animate-fadeIn shadow-sm">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
                          <Shield className="h-6 w-6 text-orange-400" />
                        </div>
                        <h4 className="text-xs font-black text-gray-700">Hiç kimseyi engellemediniz</h4>
                        <p className="mt-1 max-w-xs text-[10px] font-bold text-gray-400 leading-normal">
                          Engellediğiniz kullanıcılar sizinle iletişim kuramaz ve ilanlarınızı göremez.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-[300px] lg:overflow-y-auto pr-1 custom-scrollbar">
                        {blockedUsers.map((block) => (
                          <div
                            key={block.id}
                            className="flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-3.5 transition-all hover:bg-slate-50 shadow-sm"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-xl overflow-hidden border border-gray-100 shrink-0 bg-slate-50 flex items-center justify-center">
                                {block.blocked.profileImageUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={buildMediaUrl(block.blocked.profileImageUrl) || undefined}
                                    alt={block.blocked.fullName}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <User className="h-4.5 w-4.5 text-gray-300" />
                                )}
                              </div>
                              <div className="text-left">
                                <p className="text-xs font-black text-gray-800 leading-tight">{block.blocked.fullName}</p>
                                <p className="text-[9px] font-bold text-gray-400 mt-0.5">{block.blocked.email}</p>
                                {block.reason && (
                                  <p className="text-[8px] font-black text-orange-600/80 mt-1 bg-orange-500/[0.04] border border-orange-100/50 rounded px-1 py-0.5 inline-block">
                                    Neden: {block.reason}
                                  </p>
                                )}
                              </div>
                            </div>
                            <button
                              disabled={unblockingId === block.blocked.id}
                              onClick={() => handleUnblock(block.blocked.id)}
                              className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-50 px-3.5 py-2 text-[10px] font-black text-rose-600 transition duration-300 shadow-sm shrink-0 cursor-pointer disabled:opacity-50"
                            >
                              {unblockingId === block.blocked.id ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                              Engeli Kaldır
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
