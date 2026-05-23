'use client';

import React from 'react';
import { MapPin, Bone, User, Shield, Clock3, Calendar } from 'lucide-react';
import { PetPost } from '@/services/petPostService';
import { genderMap, sizeMap, getAgeGroup } from '@/constants/petMaps';
import { formatDate } from '@/lib/dates';

interface PostSpecsCardProps {
  post: PetPost;
}

interface SpecRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | null | undefined;
}

function SpecRow({ icon, label, value }: SpecRowProps) {
  return (
    <div className="flex items-center justify-between py-3 sm:py-3.5 px-3 rounded-2xl group transition-all duration-300 hover:bg-orange-500/[0.03] border border-transparent hover:border-orange-500/5">
      <div className="flex items-center gap-3.5">
        <div className="p-2.5 rounded-xl bg-gray-50 text-gray-400 group-hover:bg-orange-50 group-hover:text-orange-500 shadow-inner group-hover:scale-105 transition-all duration-300">
          {icon}
        </div>
        <span className="text-sm font-bold text-gray-400 group-hover:text-gray-600 transition-colors">
          {label}
        </span>
      </div>
      <span className="text-sm font-black text-gray-800 tracking-tight group-hover:text-orange-950 transition-colors">
        {value || 'Belirtilmedi'}
      </span>
    </div>
  );
}

export default function PostSpecsCard({ post }: PostSpecsCardProps) {
  return (
    <div className="glass-card rounded-[2.5rem] p-7 sm:p-8 border border-white/60 shadow-xl shadow-orange-500/5 animate-slideUp" style={{ animationDelay: '0.1s' }}>
      <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] mb-4 pl-3">
        Özellikler
      </h3>
      <div className="space-y-1">
        <SpecRow
          label="Konum"
          value={post.city}
          icon={<MapPin className="w-4.5 h-4.5" />}
        />
        <SpecRow
          label="Irk"
          value={post.pet?.breed || 'Belirtilmedi'}
          icon={<Bone className="w-4.5 h-4.5" />}
        />
        <SpecRow
          label="Cinsiyet"
          value={post.pet?.gender ? genderMap[post.pet.gender] || 'Belirtilmedi' : 'Belirtilmedi'}
          icon={<User className="w-4.5 h-4.5" />}
        />
        <SpecRow
          label="Boyut"
          value={post.pet?.size ? sizeMap[post.pet.size] || 'Belirtilmedi' : 'Belirtilmedi'}
          icon={<Shield className="w-4.5 h-4.5" />}
        />
        <SpecRow
          label="Yaş Grubu"
          value={getAgeGroup(post.pet?.estimatedAgeMonths)}
          icon={<Clock3 className="w-4.5 h-4.5" />}
        />
        <SpecRow
          label="İlan Tarihi"
          value={formatDate(post.createdAt)}
          icon={<Calendar className="w-4.5 h-4.5" />}
        />
      </div>
    </div>
  );
}
