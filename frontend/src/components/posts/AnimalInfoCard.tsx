'use client';

import React from 'react';
import { Bone, Shield, Clock3, User, Heart } from 'lucide-react';
import { PetPost } from '@/services/petPostService';

interface AnimalInfoCardProps {
  post: PetPost;
  speciesMap: Record<string, string>;
  genderMap: Record<string, string>;
  sizeMap: Record<string, string>;
}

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

export default function AnimalInfoCard({
  post,
  speciesMap,
  genderMap,
  sizeMap,
}: AnimalInfoCardProps) {
  const species = post.pet?.species ?? 'OTHER';
  const ageGroup = post.pet?.estimatedAgeMonths !== undefined
    ? post.pet.estimatedAgeMonths <= 3 ? 'Bebek' :
      post.pet.estimatedAgeMonths <= 12 ? 'Genç' :
      post.pet.estimatedAgeMonths <= 48 ? 'Yetişkin' : 'Yaşlı'
    : 'Bilinmiyor';

  return (
    <div className="space-y-8">
      {/* Quick Facts Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <PetFactItem icon={<PawPrintIcon />} label="Tür" value={speciesMap[species] || species} color="bg-orange-50/50" />
        <PetFactItem icon={<Bone className="w-4 h-4 text-amber-500" />} label="Irk" value={post.pet?.breed || 'Belirtilmedi'} color="bg-amber-50/50" />
        <PetFactItem icon={<User className="w-4 h-4 text-blue-500" />} label="Cinsiyet" value={genderMap[post.pet?.gender || ''] || 'Bilinmiyor'} color="bg-blue-50/50" />
        <PetFactItem icon={<Clock3 className="w-4 h-4 text-teal-500" />} label="Yaş Grubu" value={ageGroup} color="bg-teal-50/50" />
      </div>

      {/* Description Card */}
      <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-gray-200/40 ring-1 ring-gray-100">
        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
          <div className="w-1.5 h-8 bg-orange-500 rounded-full" /> İlan Detayları
        </h2>
        <div className="text-gray-600 leading-relaxed font-medium whitespace-pre-line text-lg">
          {post.description}
        </div>
      </div>

      {/* Health Summary */}
      {post.pet?.healthSummary && (
        <div className="bg-emerald-50 rounded-[2.5rem] p-10 ring-1 ring-emerald-100 relative overflow-hidden group">
          <Shield className="absolute -right-10 -top-10 w-40 h-40 text-emerald-100/50 -rotate-12 transition-transform group-hover:rotate-0" />
          <div className="relative">
            <h2 className="text-xl font-black text-emerald-900 mb-4 flex items-center gap-3">
              <div className="w-1.5 h-8 bg-emerald-500 rounded-full" /> Sağlık Bilgileri
            </h2>
            <p className="text-emerald-800/80 font-bold text-lg leading-relaxed">{post.pet.healthSummary}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple internal icon helper since lucide PawPrint is slightly large
function PawPrintIcon() {
  return (
    <svg className="w-4 h-4 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9a2 2 0 11-2-2 2 2 0 012 2zm3.82 2.72a2 2 0 11-3.32-2.22 2 2 0 013.32 2.22zM8.18 11.72a2 2 0 113.32-2.22 2 2 0 01-3.32 2.22zM12 15a3 3 0 11-3-3 3 3 0 013 3z" />
    </svg>
  );
}
