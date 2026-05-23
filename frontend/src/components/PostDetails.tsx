'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/api';
import ReportModal from './ReportModal';
import { useAuth } from '@/context/AuthContext';
import { petPostService, PetPost } from '@/services/petPostService';
import { adoptionService, AdoptionRequest, RequestStatus } from '@/services/adoptionService';

// Modular Sub-components
import PostDetailHero from './posts/PostDetailHero';
import PostStatusCard from './posts/PostStatusCard';
import PostSpecsCard from './posts/PostSpecsCard';
import AnimalInfoCard from './posts/AnimalInfoCard';
import OwnerInfoCard from './posts/OwnerInfoCard';
import AdoptionForm from './posts/AdoptionForm';
import AdoptionRequestStatus from './posts/AdoptionRequestStatus';
import OwnerRequestsPanel from './posts/OwnerRequestsPanel';
import PostDetailSkeleton from './posts/PostDetailSkeleton';
import PostNotFound from './posts/PostNotFound';
import PageBackground from '@/components/shared/PageBackground';

interface ExtendedPetPost extends PetPost {
  ownerUserId?: string;
}

export default function PostDetails() {
  const params = useParams();
  const router = useRouter();
  const postId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { user: currentUser } = useAuth();

  // State
  const [post, setPost] = useState<ExtendedPetPost | null>(null);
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

  // Populate phone from currentUser
  useEffect(() => {
    if (currentUser?.contactPhone) {
      setFormState((prev) => (
        prev.contactPhone ? prev : { ...prev, contactPhone: currentUser.contactPhone || '' }
      ));
    }
  }, [currentUser]);

  // Data Fetching
  const fetchPost = useCallback(async () => {
    if (!postId) return;
    setLoadingPost(true);
    setPageError(null);
    try {
      let viewerId = '';
      if (typeof window !== 'undefined') {
        const loggedInUserId = currentUser?.id;
        if (loggedInUserId) {
          viewerId = loggedInUserId;
        } else {
          let vId = localStorage.getItem('yuva_cagrisi_viewer_id');
          if (!vId) {
            vId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2) + Date.now().toString(36);
            localStorage.setItem('yuva_cagrisi_viewer_id', vId);
          }
          viewerId = vId;
        }
      }
      const data = await petPostService.getPostById(postId, viewerId);
      setPost(data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
      setPageError(Array.isArray(message) ? message.join(', ') : message || 'İlan yüklenemedi.');
    } finally {
      setLoadingPost(false);
    }
  }, [postId, currentUser?.id]);

  const fetchOwnerRequests = useCallback(async () => {
    if (!postId) return;
    setLoadingRequests(true);
    setActionError(null);
    try {
      const data = await adoptionService.getPostRequests(postId);
      setOwnerRequests(data);
      setMyRequest(null);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvurular yüklenemedi.');
    } finally {
      setLoadingRequests(false);
    }
  }, [postId]);

  const fetchMyRequest = useCallback(async () => {
    if (!postId) return;
    setLoadingRequests(true);
    setActionError(null);
    try {
      const data = await adoptionService.getMyRequests({ postId });
      setMyRequest(data[0] || null);
      setOwnerRequests([]);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvuru bilgileriniz yüklenemedi.');
    } finally {
      setLoadingRequests(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  useEffect(() => {
    if (!post || !postId) return;

    if (!currentUser) {
      setMyRequest(null);
      setOwnerRequests([]);
      setLoadingRequests(false);
      return;
    }

    const isPostOwner = currentUser.id === post.ownerUserId || currentUser.id === post.owner?.id;

    if (isPostOwner) {
      fetchOwnerRequests();
    } else {
      fetchMyRequest();
    }
  }, [currentUser, fetchMyRequest, fetchOwnerRequests, post, postId]);

  // Handlers
  const handleFormChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = event.target;
    const name = target.name;
    const value = target.value;
    const checked = 'checked' in target ? (target as HTMLInputElement).checked : false;
    const type = target.type;
    setFormState((prev) => ({
      ...prev,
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
        postId: postId,
        ...formState,
      });
      setMyRequest(data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Başvuru gönderilemedi.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleReview = async (requestId: string | number, status: RequestStatus) => {
    const confirmationMessage = status === 'APPROVED'
      ? 'Bu başvuruyu onaylamak istediğinize emin misiniz?'
      : 'Bu başvuruyu reddetmek istediğinize emin misiniz?';

    if (!window.confirm(confirmationMessage)) return;

    setReviewingRequestId(requestId);
    setActionError(null);

    try {
      await adoptionService.updateRequestStatus(requestId, status);
      await Promise.all([fetchPost(), fetchOwnerRequests()]);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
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
      const targetUserId = post?.ownerUserId || post?.owner?.id;
      const res = await api.post('/conversations', { targetUserId, postId: post?.id });
      router.push(`/messages?conversationId=${res.data.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string | string[] } } };
      const message = error.response?.data?.message;
      setActionError(Array.isArray(message) ? message.join(', ') : message || 'Sohbet başlatılamadı.');
    } finally {
      setLoadingChat(false);
    }
  };

  // Conditional Rendering
  if (loadingPost) {
    return <PostDetailSkeleton />;
  }

  if (pageError) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12">
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 backdrop-blur-md p-8 text-sm font-semibold text-rose-700 shadow-lg shadow-rose-500/5 animate-fadeIn">
          ⚠️ {pageError}
        </div>
      </div>
    );
  }

  if (!post) {
    return <PostNotFound />;
  }

  const isOwner = Boolean(currentUser && (currentUser.id === post.ownerUserId || currentUser.id === post.owner?.id));

  return (
    <div className="relative min-h-screen py-8 sm:py-12 overflow-hidden">
      {/* Dynamic Background Gradients */}
      <PageBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {actionError && (
          <div className="rounded-2xl border border-red-200 bg-red-50/80 backdrop-blur-md p-5 text-sm font-semibold text-red-700 shadow-lg shadow-red-500/5 animate-fadeIn">
            {actionError}
          </div>
        )}

        <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1fr_380px]">
          {/* Left Column: Gallery, Specs Grid, and Description */}
          <div className="space-y-6 sm:space-y-8">
            <PostDetailHero
              post={post}
              isOwner={isOwner}
              currentUser={currentUser}
              onReport={() => setIsReportOpen(true)}
            />

            <AnimalInfoCard post={post} />
          </div>

          {/* Right Column: Status Card, Specific Info, Owner Details */}
          <div className="space-y-6 sm:space-y-8">
            <PostStatusCard post={post} />

            <PostSpecsCard post={post} />

            <OwnerInfoCard
              post={post}
              currentUser={currentUser}
              loadingChat={loadingChat}
              startChat={startChat}
            />

            {/* Motivational Quote Card */}
            <div className="relative glass-card rounded-[2.5rem] p-8 text-center overflow-hidden border border-white/60 shadow-xl shadow-orange-500/5 animate-slideUp group" style={{ animationDelay: '0.25s' }}>
              <div className="absolute top-2 left-6 text-6xl text-orange-500/10 font-serif select-none pointer-events-none group-hover:scale-110 transition-transform duration-700">“</div>
              <p className="text-sm sm:text-base font-black text-orange-600/90 italic leading-relaxed relative z-10 px-4">
                Bir yuva açarak bir hayat kurtarın. Onların size, sizin onlara ihtiyacı var.
              </p>
              <div className="absolute bottom-0 right-6 text-6xl text-orange-500/10 font-serif select-none pointer-events-none group-hover:scale-110 transition-transform duration-700">”</div>
            </div>
          </div>
        </div>

        {/* Application / Incoming Requests Area (Scroll Target) */}
        <div id="application-section" className="pt-4 w-full">
          {isOwner ? (
            <OwnerRequestsPanel
              requests={ownerRequests}
              loading={loadingRequests}
              postStatus={post.status}
              reviewingRequestId={reviewingRequestId}
              onReview={handleReview}
            />
          ) : myRequest ? (
            <AdoptionRequestStatus request={myRequest} />
          ) : (
            <AdoptionForm
              formState={formState}
              onFormChange={handleFormChange}
              onSubmit={handleApply}
              submitting={submittingRequest}
              postStatus={post.status}
            />
          )}
        </div>
      </div>

      <ReportModal postId={post.id} isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} />
    </div>
  );
}


