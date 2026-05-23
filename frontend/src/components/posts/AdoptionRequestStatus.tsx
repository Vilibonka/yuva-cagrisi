'use client';

import React from 'react';
import { Home, PawPrint, Users, Calendar } from 'lucide-react';
import RequestStatusBadge from '@/components/RequestStatusBadge';
import RequestStatusTimeline from '@/components/RequestStatusTimeline';
import { AdoptionRequest } from '@/services/adoptionService';
import { housingTypeMap } from '@/constants/petMaps';

interface AdoptionRequestStatusProps {
  request: AdoptionRequest;
}

interface RequestFactProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
}

function RequestFact({ icon, label, value }: RequestFactProps) {
  return (
    <div className="flex items-center gap-4.5 p-5 rounded-[1.5rem] bg-white/70 border border-white/60 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:bg-white group">
      <div className="h-11 w-11 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest truncate">
          {label}
        </p>
        <p className="text-[15px] font-black text-gray-800 tracking-tight mt-0.5 truncate">{value || '-'}</p>
      </div>
    </div>
  );
}

export default function AdoptionRequestStatus({ request }: AdoptionRequestStatusProps) {
  return (
    <div className="glass-card rounded-[2.5rem] p-8 sm:p-10 border border-white/60 shadow-xl shadow-orange-500/5 overflow-hidden relative animate-slideUp">
      {/* Status badge - top right */}
      <div className="absolute top-6 right-6 sm:top-8 sm:right-8">
        <RequestStatusBadge status={request.status} />
      </div>

      <h3 className="text-2xl font-black text-gray-900 mb-2">Başvurunuz</h3>
      <p className="text-sm font-medium text-gray-400 mb-8">
        Bu dostumuz için yaptığınız sahiplenme talebi.
      </p>

      <div className="space-y-7">
        {/* Message */}
        <div className="p-6 rounded-[1.5rem] bg-orange-50/20 border border-orange-100/40 italic font-medium text-gray-700 leading-relaxed text-[15px] shadow-inner">
          &ldquo;{request.message}&rdquo;
        </div>

        {/* Facts grid */}
        <div className="grid gap-4 sm:grid-cols-3">
          <RequestFact
            icon={<Home className="w-5 h-5" />}
            label="Konut"
            value={request.housingType ? housingTypeMap[request.housingType] || request.housingType : '-'}
          />
          <RequestFact
            icon={<PawPrint className="w-5 h-5" />}
            label="Diğer Hayvan"
            value={request.hasOtherPets ? 'Var' : 'Yok'}
          />
          <RequestFact
            icon={<Users className="w-5 h-5" />}
            label="Çocuk"
            value={request.hasChildren ? 'Evet' : 'Hayır'}
          />
        </div>

        {/* Timeline */}
        <div className="pt-6 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-1.5 rounded-lg bg-orange-50 text-orange-600">
              <Calendar className="w-4 h-4" />
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Süreç Takibi
            </p>
          </div>
          <RequestStatusTimeline history={request.statusHistory} />
        </div>
      </div>
    </div>
  );
}
