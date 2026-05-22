'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  AlertTriangle, CheckCircle2, MapPin,
  Phone, XCircle, Calendar, Heart, Home, ChevronDown, FileText, AlertCircle, Users,
  ChevronLeft, Loader2, Clock3, Shield, PawPrint, Bone, User
} from 'lucide-react';
import api from '@/api';
import RequestStatusBadge from '@/components/RequestStatusBadge';
import RequestStatusTimeline from '@/components/RequestStatusTimeline';
import ReportModal from './ReportModal';
import { formatDate } from '@/lib/dates';
import { useAuth } from '@/context/AuthContext';
import { petPostService, PetPost } from '@/services/petPostService';
import { adoptionService, AdoptionRequest, RequestStatus } from '@/services/adoptionService';

// Extracted Components
import PostImageGallery from './posts/PostImageGallery';
import AnimalInfoCard from './posts/AnimalInfoCard';
import OwnerInfoCard from './posts/OwnerInfoCard';

interface PetFactItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  color?: string;
}

function PetFactItem({ icon, label, value, color }: PetFactItemProps) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-2xl border border-gray-100 ${color || 'bg-gray-50'}`}>
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-sm shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider truncate">{label}</p>
        <p className="text-xs font-black text-gray-800 truncate">{value || '-'}</p>
      </div>
    </div>
  );
}

interface RequestFactProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
}

function RequestFact({ icon, label, value }: RequestFactProps) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-white ring-1 ring-gray-100 transition-all hover:ring-orange-200 group">
      <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">{label}</p>
        <p className="text-sm font-black text-gray-800 truncate">{value || '-'}</p>
      </div>
    </div>
  );
}

interface SidebarSpecProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
}

function SidebarSpec({ icon, label, value }: SidebarSpecProps) {
  return (
    <div className="flex items-center justify-between py-4 group">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-gray-50 text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
          {icon}
        </div>
        <span className="text-sm font-bold text-gray-400">{label}</span>
      </div>
      <span className="text-sm font-black text-gray-800 tracking-tight">{value}</span>
    </div>
  );
}

const speciesMap: Record<string, string> = { DOG: '🐕 Köpek', CAT: '🐈 Kedi', BIRD: '🐦 Kuş', RABBIT: '🐇 Tavşan', OTHER: '🐾 Diğer' };
const genderMap: Record<string, string> = { MALE: 'Erkek', FEMALE: 'Dişi' };
const sizeMap: Record<string, string> = { SMALL: 'Küçük', MEDIUM: 'Orta', LARGE: 'Büyük' };
const housingTypeMap: Record<string, string> = { DETACHED: 'Müstakil', APARTMENT: 'Apartman', OTHER: 'Diğer' };
const statusLabel: Record<string, string> = { ACTIVE: 'Aktif', ADOPTED: 'Sahiplendirildi', CLOSED: 'Kapatıldı' };

export default function PostDetails() {
  const params = useParams();
  const router = useRouter();
  const postId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { user: currentUser } = useAuth();

  const [post, setPost] = useState<PetPost | null>(null);
  const [myRequest, setMyRequest] = useState<AdoptionRequest | null>(null);
  const [ownerRequests, setOwnerRequests] = useState<AdoptionRequest[]>([]);
  const [loadingPost, setLoadingPost] = useState(true);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [reviewingRequestId, setReviewingRequestId] = useState<string | number | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [formState, setFormState] = useState({
    message: '',
    housingType: '',
    hasOtherPets: false,
    hasChildren: false,
    experienceWithPets: '',
    whyAdopt: '',
    contactPhone: '',
  });

  useEffect(() => {
    if (!currentUser?.contactPhone) {
      return;
    }

    setFormState((previous) => (
      previous.contactPhone
        ? previous
        : { ...previous, contactPhone: currentUser.contactPhone || '' }
    ));
  }, [currentUser]);

  const fetchPost = useCallback(async () => {
    if (!postId) {
      return;
    }

    setLoadingPost(true);
    setPageError(null);

    try {
      const data = await petPostService.getPostById(postId);
      setPost(data);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setPageError(Array.isArray(message) ? message.join(', ') : message || 'İlan yüklenemedi.');
    } finally {
      setLoadingPost(false);
    }
  }, [postId]);

  const fetchOwnerRequests = useCallback(async () => {
    if (!postId) {
      return;
    }

    setLoadingRequests(true);
    setActionError(null);

    try {
      const data = await adoptionService.getPostRequests(postId);
      setOwnerRequests(data);
      setMyRequest(null);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvurular yüklenemedi.');
    } finally {
      setLoadingRequests(false);
    }
  }, [postId]);

  const fetchMyRequest = useCallback(async () => {
    if (!postId) {
      return;
    }

    setLoadingRequests(true);
    setActionError(null);

    try {
      const data = await adoptionService.getMyRequests({ postId });
      setMyRequest(data[0] || null);
      setOwnerRequests([]);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvuru bilgileriniz yüklenemedi.');
    } finally {
      setLoadingRequests(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  useEffect(() => {
    if (!post || !postId) {
      return;
    }

    if (!currentUser) {
      setMyRequest(null);
      setOwnerRequests([]);
      setLoadingRequests(false);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    if (currentUser.id === post.ownerUserId || currentUser.id === post.owner?.id) {
      fetchOwnerRequests();
      return;
    }

    fetchMyRequest();
  }, [currentUser, fetchMyRequest, fetchOwnerRequests, post, postId]);

  const handleFormChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = event.target;
    const name = target.name;
    const value = target.value;
    const checked = 'checked' in target ? (target as HTMLInputElement).checked : false;
    const type = target.type;
    setFormState((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleApply = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!currentUser) {
      router.push('/login');
      return;
    }

    if (post?.status !== 'ACTIVE') {
      setActionError('Bu ilan şu anda yeni başvuru kabul etmiyor.');
      return;
    }

    setSubmittingRequest(true);
    setActionError(null);

    try {
      const data = await adoptionService.sendRequest({
        postId: Number(postId),
        ...formState,
      });
      setMyRequest(data);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvuru gönderilemedi.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleReview = async (requestId: string | number, status: RequestStatus) => {
    const confirmationMessage = status === 'APPROVED'
      ? 'Bu başvuruyu onaylamak istediğinize emin misiniz?'
      : 'Bu başvuruyu reddetmek istediğinize emin misiniz?';

    if (!window.confirm(confirmationMessage)) {
      return;
    }

    setReviewingRequestId(requestId);
    setActionError(null);

    try {
      await adoptionService.updateRequestStatus(requestId, status);
      await Promise.all([fetchPost(), fetchOwnerRequests()]);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvuru durumu güncellenemedi.');
    } finally {
      setReviewingRequestId(null);
    }
  };

  const startChat = async () => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    setLoadingChat(true);
    try {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      const targetUserId = post?.ownerUserId || post?.owner?.id;
      const res = await api.post('/conversations', { targetUserId, postId: post?.id });
      router.push(`/messages?conversationId=${res.data.id}`);
    } catch (err: any) {
      const message = err.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Sohbet başlatılamadı.');
    } finally {
      setLoadingChat(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="mx-auto w-full max-w-5xl flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin" />
          <span className="text-gray-400 text-sm font-medium">İlan yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (pageError) {
    return <div className="mx-auto w-full max-w-5xl rounded-2xl border border-rose-200 bg-rose-50 p-8 text-sm text-rose-700">{pageError}</div>;
  }

  if (!post) {
    return (
      <div className="mx-auto w-full max-w-6xl rounded-3xl bg-white p-20 text-center shadow-xl ring-1 ring-gray-100 my-12">
        <PawPrint className="mx-auto mb-6 w-16 h-16 text-gray-200 animate-bounce" />
        <h2 className="text-2xl font-black text-gray-900">İlan Bulunamadı</h2>
        <p className="mt-2 text-gray-500 font-medium italic">Aradığınız dostumuz başka bir yuvaya gitmiş olabilir.</p>
        <button onClick={() => router.push('/')} className="mt-8 px-6 py-3 bg-orange-600 text-white font-bold rounded-2xl hover:bg-orange-700 transition-all">Galeriye Dön</button>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const isOwner = Boolean(currentUser && (currentUser.id === post.ownerUserId || currentUser.id === post.owner?.id));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      {/* Top Breadcrumb / Actions */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => router.back()} className="group flex items-center gap-2 text-sm font-bold text-gray-500 transition hover:text-orange-600">
          <div className="p-2 rounded-xl bg-white shadow-sm ring-1 ring-gray-100 group-hover:bg-orange-50 transition-colors">
            <ChevronLeft className="h-4 w-4" />
          </div>
          Geri Dön
        </button>
        {!isOwner && (
          <button
            onClick={() => { if (!currentUser) { router.push('/login'); return; } setIsReportOpen(true); }}
            className="flex items-center gap-1.5 text-xs font-black text-gray-400 hover:text-red-500 transition-colors"
          >
            <AlertTriangle className="h-3.5 w-3.5" /> İlanı Bildir
          </button>
        )}
      </div>

      {actionError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          {actionError}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Left Column: Gallery & Description */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl shadow-gray-200/40 ring-1 ring-gray-100 overflow-hidden">
            <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-6">{post.title}</h1>
            <PostImageGallery images={post.images} title={post.title} />
          </div>

          <AnimalInfoCard
            post={post}
            speciesMap={speciesMap}
            genderMap={genderMap}
            sizeMap={sizeMap}
          />
        </div>

        {/* Right Column: Sidebar Specs & Actions */}
        <div className="space-y-8">
          {/* Price/Status Highlight */}
          <div className="bg-gradient-to-br from-orange-500 to-rose-600 rounded-[2.5rem] p-8 text-white shadow-xl shadow-orange-200 overflow-hidden relative">
            <div className="relative z-10">
              <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-2">İlan Durumu</div>
              <div className="text-3xl font-black tracking-tight">{statusLabel[post.status] || post.status}</div>
              <div className="mt-4 flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-2xl px-4 py-2 w-fit">
                <div className={`w-2 h-2 rounded-full animate-pulse ${post.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-white'}`} />
                <span className="text-xs font-black uppercase tracking-wider">{post.pet?.species ? speciesMap[post.pet.species] || 'Hayvan' : 'Hayvan'}</span>
              </div>
            </div>
            <PawPrint className="absolute -right-8 -bottom-8 w-40 h-40 text-white/10 -rotate-12" />
          </div>

          {/* Specs Grid */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl shadow-gray-200/40 ring-1 ring-gray-100 space-y-6">
            <h3 className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Özellikler</h3>
            <div className="divide-y divide-gray-50">
              <SidebarSpec label="Konum" value={post.city} icon={<MapPin className="w-4 h-4" />} />
              <SidebarSpec label="Irk" value={post.pet?.breed || 'Belirtilmedi'} icon={<Bone className="w-4 h-4" />} />
              <SidebarSpec label="Cinsiyet" value={post.pet?.gender ? genderMap[post.pet.gender] || 'Belirtilmedi' : 'Belirtilmedi'} icon={<User className="w-4 h-4" />} />
              <SidebarSpec label="Boyut" value={post.pet?.size ? sizeMap[post.pet.size] || 'Belirtilmedi' : 'Belirtilmedi'} icon={<Shield className="w-4 h-4" />} />
              <SidebarSpec
                label="Yaş Grubu"
                value={
                  post.pet?.estimatedAgeMonths ? (
                    post.pet.estimatedAgeMonths <= 3 ? 'Bebek' :
                    post.pet.estimatedAgeMonths <= 12 ? 'Genç' :
                    post.pet.estimatedAgeMonths <= 48 ? 'Yetişkin' : 'Yaşlı'
                  ) : 'Bilinmiyor'
                }
                icon={<Clock3 className="w-4 h-4" />}
              />
              <SidebarSpec label="İlan Tarihi" value={formatDate(post.createdAt)} icon={<Calendar className="w-4 h-4" />} />
            </div>
          </div>

          {/* Owner Card */}
          <OwnerInfoCard
            post={post}
            currentUser={currentUser}
            loadingChat={loadingChat}
            startChat={startChat}
          />

          <div className="p-6 rounded-[2.5rem] bg-orange-50 border border-orange-100 text-center">
            <p className="text-xs font-bold text-orange-700 italic">"Bir yuva açarak bir hayat kurtarın. Onların size, sizin onlara ihtiyacı var."</p>
          </div>
        </div>
      </div>

      {/* Application / Requests Area (Scroll Target) */}
      <div id="application-section" className="mt-12">
        <div className="max-w-4xl mx-auto">
          {isOwner ? (
            <div className="space-y-8">
              <div className="bg-white rounded-[2.5rem] p-8 shadow-xl ring-1 ring-gray-100">
                <div className="flex items-center justify-between gap-4 mb-8">
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">Gelen Başvurular</h3>
                    <p className="mt-1 text-sm font-medium text-gray-400">Bu ilana gelen tüm sahiplenme talepleri.</p>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-600 text-white font-black shadow-lg shadow-orange-200">
                    {ownerRequests.length}
                  </div>
                </div>

                <div className="grid gap-6">
                  {loadingRequests ? (
                    <div className="flex items-center justify-center p-12 text-gray-400 font-bold">
                      <Loader2 className="w-6 h-6 animate-spin mr-3" /> Başvurular yükleniyor...
                    </div>
                  ) : ownerRequests.length === 0 ? (
                    <div className="rounded-[2rem] border-2 border-dashed border-gray-100 p-16 text-center text-gray-400">
                      <PawPrint className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p className="font-bold text-sm">Henüz başvuru gelmedi.</p>
                    </div>
                  ) : (
                    ownerRequests.map((request) => (
                      <div key={request.id} className="group overflow-hidden rounded-[2rem] border border-gray-100 bg-gray-50/50 p-8 transition-all hover:bg-white hover:shadow-2xl hover:shadow-orange-100/20">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between border-b border-gray-100 pb-6">
                          <div className="flex items-center gap-4">
                            <div className="h-12 w-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-black">
                              {request.applicant?.fullName?.charAt(0)}
                            </div>
                            <div>
                              <div className="text-lg font-black text-gray-900">{request.applicant?.fullName}</div>
                              <div className="flex gap-4 mt-1">
                                <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><Phone className="w-3 h-3" /> {request.applicant?.contactPhone}</span>
                                <span className="text-xs font-bold text-gray-400 flex items-center gap-1"><MessageSquareIcon className="w-3 h-3" /> {request.applicant?.email}</span>
                              </div>
                            </div>
                          </div>
                          <RequestStatusBadge status={request.status} />
                        </div>

                        <div className="mt-6 grid gap-6 lg:grid-cols-2">
                          <div className="space-y-2">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Başvuru Mesajı</p>
                            <p className="text-sm font-medium text-gray-700 leading-relaxed italic">"{request.message}"</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl bg-white border border-gray-100">
                              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Konut</p>
                              <p className="text-xs font-black text-gray-800">{request.housingType ? housingTypeMap[request.housingType] || request.housingType : '-'}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white border border-gray-100">
                              <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Deneyim</p>
                              <p className="text-xs font-black text-gray-800">{request.experienceWithPets ? 'Var' : 'Yok'}</p>
                            </div>
                          </div>
                        </div>

                        {request.status === 'PENDING' && post.status === 'ACTIVE' && (
                          <div className="mt-8 flex gap-4">
                            <button
                              onClick={() => handleReview(request.id, 'APPROVED')}
                              disabled={reviewingRequestId === request.id}
                              className="flex-1 bg-emerald-600 text-white py-3.5 rounded-2xl font-black text-sm transition-all hover:bg-emerald-700 hover:-translate-y-0.5 active:scale-95 shadow-lg shadow-emerald-100"
                            >
                              Onayla
                            </button>
                            <button
                              onClick={() => handleReview(request.id, 'REJECTED')}
                              disabled={reviewingRequestId === request.id}
                              className="flex-1 bg-gray-100 text-gray-600 py-3.5 rounded-2xl font-black text-sm transition-all hover:bg-gray-200 active:scale-95"
                            >
                              Reddet
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : myRequest ? (
            <div className="bg-white rounded-[2.5rem] p-10 shadow-xl ring-1 ring-gray-100 overflow-hidden relative">
              <div className="absolute top-0 right-0 p-8">
                <RequestStatusBadge status={myRequest.status} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">Başvurunuz</h3>
              <p className="text-sm font-medium text-gray-400 mb-8">Bu dostumuz için yaptığınız sahiplenme talebi.</p>

              <div className="space-y-8">
                <div className="p-6 rounded-3xl bg-gray-50 border border-gray-100 italic font-medium text-gray-600 leading-relaxed">
                  "{myRequest.message}"
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <RequestFact icon={<Home className="w-4 h-4" />} label="Konut" value={myRequest.housingType ? housingTypeMap[myRequest.housingType] || myRequest.housingType : '-'} />
                  <RequestFact icon={<PawPrint className="w-4 h-4" />} label="Diğer Hayvan" value={myRequest.hasOtherPets ? 'Var' : 'Yok'} />
                  <RequestFact icon={<Users className="w-4 h-4" />} label="Çocuk" value={myRequest.hasChildren ? 'Evet' : 'Hayır'} />
                </div>

                <div className="pt-6 border-t border-gray-100">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Süreç Takibi</p>
                  <RequestStatusTimeline history={myRequest.statusHistory} />
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleApply} className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-orange-100/40 ring-2 ring-orange-500/10 relative overflow-hidden">
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-50" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest mb-4">
                  <Heart className="w-3.5 h-3.5 fill-current" /> Yeni Bir Başlangıç
                </div>
                <h3 className="text-3xl font-black text-gray-900 tracking-tight mb-2">Sahiplenme Başvurusu</h3>
                <p className="text-gray-500 font-medium mb-10">Lütfen kendinizi ve bu dostumuza sunacağınız yuvayı kısaca anlatın.</p>

                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Mesajınız</label>
                    <textarea
                      required name="message" value={formState.message} onChange={handleFormChange} rows={4}
                      placeholder="Örn: Daha önce kedi baktım, geniş bir dairem var..."
                      className="w-full bg-gray-50 border-none rounded-3xl p-6 text-gray-700 font-medium focus:ring-4 focus:ring-orange-100 transition-all outline-none"
                    />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Konut Tipi</label>
                      <select name="housingType" value={formState.housingType} onChange={handleFormChange} className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-700 focus:ring-4 focus:ring-orange-100 outline-none appearance-none">
                        <option value="">Seçin</option>
                        <option value="DETACHED">Müstakil / Bahçeli</option>
                        <option value="APARTMENT">Apartman Dairesi</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Evcil Hayvan Deneyimi</label>
                      <input name="experienceWithPets" value={formState.experienceWithPets} onChange={handleFormChange} className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-black text-gray-700 focus:ring-4 focus:ring-orange-100 outline-none" placeholder="Var / Yok / Detay..." />
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <label className="flex-1 flex items-center justify-center gap-3 p-4 rounded-2xl bg-gray-50 cursor-pointer border-2 border-transparent transition-all hover:bg-orange-50 hover:border-orange-200 group">
                      <input type="checkbox" name="hasOtherPets" checked={formState.hasOtherPets} onChange={handleFormChange} className="w-5 h-5 rounded-lg border-gray-300 text-orange-600 focus:ring-orange-500" />
                      <span className="text-sm font-black text-gray-700 group-hover:text-orange-700">Başka Hayvan</span>
                    </label>
                    <label className="flex-1 flex items-center justify-center gap-3 p-4 rounded-2xl bg-gray-50 cursor-pointer border-2 border-transparent transition-all hover:bg-orange-50 hover:border-orange-200 group">
                      <input type="checkbox" name="hasChildren" checked={formState.hasChildren} onChange={handleFormChange} className="w-5 h-5 rounded-lg border-gray-300 text-orange-600 focus:ring-orange-500" />
                      <span className="text-sm font-black text-gray-700 group-hover:text-orange-700">Çocuklu Ev</span>
                    </label>
                  </div>

                  <button type="submit" disabled={submittingRequest || post.status !== 'ACTIVE'} className="w-full bg-orange-600 text-white py-5 rounded-3xl font-black text-lg shadow-xl shadow-orange-200 transition-all hover:bg-orange-700 hover:-translate-y-1 active:scale-95 disabled:opacity-50 disabled:translate-y-0">
                    {submittingRequest ? 'Gönderiliyor...' : 'Başvuruyu Tamamla'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      <ReportModal postId={post.id} isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />
    </div>
  );
}

// Internal SVG Helper to avoid raw HTML elements
function MessageSquareIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  );
}
