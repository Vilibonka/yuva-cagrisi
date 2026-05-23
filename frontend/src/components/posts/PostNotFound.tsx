'use client';

import React from 'react';
import { PawPrint } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function PostNotFound() {
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-6xl my-12 animate-fadeInScale">
      <div className="glass-card rounded-[2rem] p-16 sm:p-20 text-center">
        <div className="mx-auto mb-6 w-20 h-20 rounded-3xl bg-gradient-to-br from-orange-100 to-amber-50 flex items-center justify-center shadow-lg">
          <PawPrint className="w-10 h-10 text-orange-400 animate-bounce" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
          İlan Bulunamadı
        </h2>
        <p className="mt-3 text-gray-500 font-medium italic max-w-md mx-auto">
          Aradığınız dostumuz başka bir yuvaya gitmiş olabilir.
        </p>
        <button
          onClick={() => router.push('/')}
          className="mt-8 px-8 py-3.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-2xl shadow-lg shadow-orange-200/50 hover:-translate-y-0.5 hover:shadow-xl transition-all active:scale-[0.98]"
        >
          Galeriye Dön
        </button>
      </div>
    </div>
  );
}
