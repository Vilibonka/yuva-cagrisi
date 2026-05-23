'use client';

import React from 'react';
import { Phone, PawPrint, Loader2, Mail, Home, UserCheck, Shield } from 'lucide-react';
import RequestStatusBadge from '@/components/RequestStatusBadge';
import { AdoptionRequest, RequestStatus } from '@/services/adoptionService';
import { housingTypeMap } from '@/constants/petMaps';

interface OwnerRequestsPanelProps {
  requests: AdoptionRequest[];
  loading: boolean;
  postStatus: string;
  reviewingRequestId: string | number | null;
  onReview: (requestId: string | number, status: RequestStatus) => void;
}

export default function OwnerRequestsPanel({
  requests,
  loading,
  postStatus,
  reviewingRequestId,
  onReview,
}: OwnerRequestsPanelProps) {
  return (
    <div className="space-y-6 animate-slideUp">
      <div className="glass-card rounded-[2.5rem] p-7 sm:p-8 border border-white/60 shadow-xl shadow-orange-500/5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
              Gelen Başvurular
            </h3>
            <p className="mt-1 text-sm font-medium text-gray-400">
              Bu ilana gelen tüm sahiplenme talepleri.
            </p>
          </div>
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 text-white font-black text-lg shadow-lg shadow-orange-500/20">
            {requests.length}
          </div>
        </div>

        {/* Request list */}
        <div className="grid gap-6">
          {loading ? (
            <div className="flex items-center justify-center p-12 text-gray-400 font-bold">
              <Loader2 className="w-6 h-6 animate-spin mr-3 text-orange-500" /> Başvurular yükleniyor...
            </div>
          ) : requests.length === 0 ? (
            <div className="rounded-[2rem] border-2 border-dashed border-gray-100 p-14 text-center text-gray-400">
              <PawPrint className="w-12 h-12 mx-auto mb-4 opacity-20 text-orange-500 animate-pulse" />
              <p className="font-bold text-sm text-gray-400">Henüz başvuru gelmedi.</p>
              <p className="text-xs mt-1 text-gray-300">Başvurular geldiğinde burada görüntülenecektir.</p>
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="group overflow-hidden rounded-[2rem] border border-gray-100 bg-white/60 p-6 sm:p-7 transition-all duration-300 hover:bg-white hover:shadow-xl hover:shadow-orange-500/5 hover:-translate-y-0.5"
              >
                {/* Applicant info + status */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-5">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-orange-100/80 to-orange-200/50 text-orange-600 flex items-center justify-center font-black text-lg shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300">
                      {request.applicant?.fullName?.charAt(0)}
                    </div>
                    <div>
                      <div className="text-base sm:text-lg font-black text-gray-900 leading-tight">
                        {request.applicant?.fullName}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1.5">
                        <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5 hover:text-orange-500 transition-colors">
                          <Phone className="w-3.5 h-3.5" /> {request.applicant?.contactPhone}
                        </span>
                        <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5 hover:text-orange-500 transition-colors">
                          <Mail className="w-3.5 h-3.5" /> {request.applicant?.email}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <RequestStatusBadge status={request.status} />
                  </div>
                </div>

                {/* Request details */}
                <div className="mt-5 grid gap-5 lg:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">
                      Başvuru Mesajı
                    </p>
                    <p className="text-[14px] font-bold text-gray-700 leading-relaxed italic bg-gray-50/50 rounded-2xl p-4 border border-gray-100">
                      &ldquo;{request.message}&rdquo;
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <Home className="w-4 h-4 text-orange-500" />
                        <p className="text-[10px] font-black text-gray-400 uppercase">
                          Konut
                        </p>
                      </div>
                      <p className="text-sm font-black text-gray-800 tracking-tight">
                        {request.housingType
                          ? housingTypeMap[request.housingType] || request.housingType
                          : '-'}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <UserCheck className="w-4 h-4 text-orange-500" />
                        <p className="text-[10px] font-black text-gray-400 uppercase">
                          Deneyim
                        </p>
                      </div>
                      <p className="text-sm font-black text-gray-800 tracking-tight">
                        {request.experienceWithPets ? 'Var' : 'Yok'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                {request.status === 'PENDING' && postStatus === 'ACTIVE' && (
                  <div className="mt-6 flex gap-3.5">
                    <button
                      onClick={() => onReview(request.id, 'APPROVED')}
                      disabled={reviewingRequestId === request.id}
                      className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-3.5 rounded-2xl font-black text-sm transition-all duration-300 hover:from-emerald-600 hover:to-emerald-700 hover:-translate-y-0.5 active:scale-98 shadow-lg shadow-emerald-500/10 disabled:opacity-50"
                    >
                      {reviewingRequestId === request.id ? 'İşleniyor...' : 'Onayla'}
                    </button>
                    <button
                      onClick={() => onReview(request.id, 'REJECTED')}
                      disabled={reviewingRequestId === request.id}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-3.5 rounded-2xl font-black text-sm transition-all duration-300 hover:-translate-y-0.5 active:scale-98 disabled:opacity-50"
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
  );
}
