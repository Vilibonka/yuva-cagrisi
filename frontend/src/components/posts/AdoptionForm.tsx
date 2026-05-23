'use client';

import React from 'react';
import { Heart } from 'lucide-react';

interface AdoptionFormProps {
  formState: {
    message: string;
    housingType: string;
    hasOtherPets: boolean;
    hasChildren: boolean;
    experienceWithPets: string;
    whyAdopt: string;
    contactPhone: string;
  };
  onFormChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: React.FormEvent) => void;
  submitting: boolean;
  postStatus: string;
}

export default function AdoptionForm({
  formState,
  onFormChange,
  onSubmit,
  submitting,
  postStatus,
}: AdoptionFormProps) {
  const disabled = submitting || postStatus !== 'ACTIVE';

  return (
    <form
      onSubmit={onSubmit}
      className="glass-card rounded-[2.5rem] p-8 sm:p-10 border border-white/60 shadow-xl shadow-orange-500/5 relative overflow-hidden animate-slideUp"
    >
      {/* Decorative background blobs */}
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
      <div className="absolute -left-16 -bottom-16 w-48 h-48 bg-rose-50 rounded-full blur-3xl opacity-40 pointer-events-none" />

      <div className="relative z-10">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-orange-100/70 text-orange-600 text-[10px] font-black uppercase tracking-widest mb-4">
          <Heart className="w-3.5 h-3.5 fill-current" /> Yeni Bir Başlangıç
        </div>

        <h3 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mb-2">
          Sahiplenme Başvurusu
        </h3>
        <p className="text-gray-500 font-medium mb-8 sm:mb-10 max-w-lg">
          Lütfen kendinizi ve bu dostumuza sunacağınız yuvayı kısaca anlatın.
        </p>

        <div className="space-y-7">
          {/* Message */}
          <div className="space-y-2.5">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
              Mesajınız
            </label>
            <textarea
              required
              name="message"
              value={formState.message}
              onChange={onFormChange}
              rows={4}
              placeholder="Örn: Daha önce kedi baktım, geniş bir dairem var..."
              className="w-full bg-white/70 border border-gray-200/80 rounded-[1.5rem] p-5 text-gray-700 font-bold focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all outline-none resize-none shadow-sm"
            />
          </div>

          {/* Housing + Experience */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                Konut Tipi
              </label>
              <select
                name="housingType"
                value={formState.housingType}
                onChange={onFormChange}
                className="w-full bg-white/70 border border-gray-200/80 rounded-[1.5rem] px-5 py-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none appearance-none transition-all shadow-sm"
              >
                <option value="">Seçin</option>
                <option value="DETACHED">Müstakil / Bahçeli</option>
                <option value="APARTMENT">Apartman Dairesi</option>
              </select>
            </div>
            <div className="space-y-2.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
                Evcil Hayvan Deneyimi
              </label>
              <input
                name="experienceWithPets"
                value={formState.experienceWithPets}
                onChange={onFormChange}
                className="w-full bg-white/70 border border-gray-200/80 rounded-[1.5rem] px-5 py-4 text-sm font-bold text-gray-700 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all shadow-sm"
                placeholder="Var / Yok / Detay..."
              />
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex gap-4">
            <label className={`flex-1 flex items-center justify-center gap-3 p-5 rounded-[1.5rem] cursor-pointer border-2 transition-all duration-300 group ${
              formState.hasOtherPets
                ? 'bg-orange-500/[0.03] border-orange-500 shadow-md shadow-orange-500/5'
                : 'bg-white/60 border-transparent hover:bg-orange-50/50 hover:border-orange-200'
            }`}>
              <input
                type="checkbox"
                name="hasOtherPets"
                checked={formState.hasOtherPets}
                onChange={onFormChange}
                className="w-5 h-5 rounded-lg border-gray-300 text-orange-600 focus:ring-orange-500 transition-all duration-300"
              />
              <span className={`text-sm font-black transition-colors ${formState.hasOtherPets ? 'text-orange-700' : 'text-gray-700 group-hover:text-orange-700'}`}>
                Başka Hayvan
              </span>
            </label>
            <label className={`flex-1 flex items-center justify-center gap-3 p-5 rounded-[1.5rem] cursor-pointer border-2 transition-all duration-300 group ${
              formState.hasChildren
                ? 'bg-orange-500/[0.03] border-orange-500 shadow-md shadow-orange-500/5'
                : 'bg-white/60 border-transparent hover:bg-orange-50/50 hover:border-orange-200'
            }`}>
              <input
                type="checkbox"
                name="hasChildren"
                checked={formState.hasChildren}
                onChange={onFormChange}
                className="w-5 h-5 rounded-lg border-gray-300 text-orange-600 focus:ring-orange-500 transition-all duration-300"
              />
              <span className={`text-sm font-black transition-colors ${formState.hasChildren ? 'text-orange-700' : 'text-gray-700 group-hover:text-orange-700'}`}>
                Çocuklu Ev
              </span>
            </label>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={disabled}
            className="w-full bg-gradient-to-r from-orange-500 via-orange-600 to-rose-600 text-white py-6 rounded-[1.5rem] font-black text-lg shadow-xl shadow-orange-500/20 transition-all duration-300 hover:scale-[1.01] hover:-translate-y-0.5 active:scale-[0.99] disabled:opacity-50 disabled:translate-y-0 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Gönderiliyor...
              </span>
            ) : (
              'Başvuruyu Tamamla'
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
