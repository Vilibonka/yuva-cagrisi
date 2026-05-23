'use client';

import React from 'react';
import { Bone, Shield, Clock3, User, Sparkles } from 'lucide-react';
import { PetPost } from '@/services/petPostService';
import { speciesMap, genderMap, getAgeGroup } from '@/constants/petMaps';

interface AnimalInfoCardProps {
  post: PetPost;
}

interface PetFactItemProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
  bgClass?: string;
  iconBg?: string;
  borderClass?: string;
}

function PetFactItem({ icon, label, value, bgClass, iconBg, borderClass }: PetFactItemProps) {
  return (
    <div className={`flex items-center gap-4 p-5 rounded-[2rem] border backdrop-blur-md transition-all duration-500 hover:scale-[1.04] hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-orange-500/5 group ${bgClass || 'bg-white/50'} ${borderClass || 'border-white/60'}`}>
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-inner shrink-0 group-hover:scale-115 transition-transform duration-500 ${iconBg || 'bg-white'}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black text-gray-400/90 uppercase tracking-widest truncate">{label}</p>
        <p className="text-base font-black text-gray-800 tracking-tight mt-0.5 truncate">{value || '-'}</p>
      </div>
    </div>
  );
}

export default function AnimalInfoCard({ post }: AnimalInfoCardProps) {
  const species = post.pet?.species ?? 'OTHER';
  const ageGroup = getAgeGroup(post.pet?.estimatedAgeMonths);

  return (
    <div className="space-y-8 animate-slideUp">
      {/* Quick Facts Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
        <PetFactItem 
          icon={<PawPrintIcon />} 
          label="Tür" 
          value={speciesMap[species] || species} 
          bgClass="bg-gradient-to-br from-orange-50/70 to-orange-100/20" 
          iconBg="bg-white/95 text-orange-500"
          borderClass="border-orange-100/50"
        />
        <PetFactItem 
          icon={<Bone className="w-5 h-5 text-amber-500" />} 
          label="Irk" 
          value={post.pet?.breed || 'Belirtilmedi'} 
          bgClass="bg-gradient-to-br from-amber-50/70 to-amber-100/20" 
          iconBg="bg-white/95 text-amber-500"
          borderClass="border-amber-100/50"
        />
        <PetFactItem 
          icon={<User className="w-5 h-5 text-blue-500" />} 
          label="Cinsiyet" 
          value={genderMap[post.pet?.gender || ''] || 'Bilinmiyor'} 
          bgClass="bg-gradient-to-br from-blue-50/70 to-blue-100/20" 
          iconBg="bg-white/95 text-blue-500"
          borderClass="border-blue-100/50"
        />
        <PetFactItem 
          icon={<Clock3 className="w-5 h-5 text-teal-500" />} 
          label="Yaş Grubu" 
          value={ageGroup} 
          bgClass="bg-gradient-to-br from-teal-50/70 to-teal-100/20" 
          iconBg="bg-white/95 text-teal-500"
          borderClass="border-teal-100/50"
        />
      </div>

      {/* Description Card */}
      <div className="glass-card rounded-[2.5rem] p-8 sm:p-10 border border-white/60 shadow-xl shadow-orange-500/5 animate-slideUp" style={{ animationDelay: '0.15s' }}>
        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
          <div className="w-1.5 h-7 bg-gradient-to-b from-orange-500 to-rose-500 rounded-full" />
          <span>İlan Detayları</span>
        </h2>
        <div className="text-gray-600 leading-relaxed font-medium whitespace-pre-line text-[15px] sm:text-[17px]">
          {post.description}
        </div>
      </div>

      {/* Health Summary */}
      {post.pet?.healthSummary && (
        <div className="bg-gradient-to-br from-emerald-500/10 via-emerald-600/5 to-teal-600/5 backdrop-blur-md rounded-[2.5rem] p-8 sm:p-10 border border-emerald-500/20 relative overflow-hidden group shadow-lg shadow-emerald-500/5 animate-slideUp" style={{ animationDelay: '0.25s' }}>
          {/* Glowing Green Decorative Watermark */}
          <Shield className="absolute -right-8 -top-8 w-44 h-44 text-emerald-500/10 -rotate-12 transition-transform group-hover:rotate-0 duration-700 ease-out pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-xl font-black text-emerald-950 mb-4 flex items-center gap-3">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <span>Sağlık Bilgileri</span>
            </h2>
            <p className="text-emerald-900/80 font-bold text-[15px] sm:text-[17px] leading-relaxed">
              {post.pet.healthSummary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Simple internal icon helper since lucide PawPrint is slightly large
function PawPrintIcon() {
  return (
    <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9a2 2 0 11-2-2 2 2 0 012 2zm3.82 2.72a2 2 0 11-3.32-2.22 2 2 0 013.32 2.22zM8.18 11.72a2 2 0 113.32-2.22 2 2 0 01-3.32 2.22zM12 15a3 3 0 11-3-3 3 3 0 013 3z" />
    </svg>
  );
}
