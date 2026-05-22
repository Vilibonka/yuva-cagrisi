"use client";

import React from "react";
import Image from "next/image";

interface AuthLayoutProps {
  children: React.ReactNode;
  sideTitle: string;
  sideSubtitle: string;
  formWidthClass?: string; // e.g. "lg:w-[55%]"
  sideWidthClass?: string; // e.g. "lg:w-[45%]"
  maxCardWidthClass?: string; // e.g. "max-w-[1000px]"
}

export default function AuthLayout({
  children,
  sideTitle,
  sideSubtitle,
  formWidthClass = "lg:w-[55%]",
  sideWidthClass = "lg:w-[45%]",
  maxCardWidthClass = "max-w-[1000px]",
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-[calc(100vh-80px)] w-full items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50/50 to-rose-50" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-orange-200/30 to-amber-100/20 blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-rose-200/20 to-orange-100/20 blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
      </div>

      {/* Floating Paw Decorations */}
      <div className="absolute top-[10%] left-[8%] text-4xl opacity-10 animate-bounce" style={{ animationDuration: '3s' }}>🐾</div>
      <div className="absolute top-[25%] right-[12%] text-3xl opacity-10 animate-bounce" style={{ animationDuration: '4s', animationDelay: '1s' }}>🐾</div>
      <div className="absolute bottom-[15%] left-[15%] text-5xl opacity-[0.07] animate-bounce" style={{ animationDuration: '5s', animationDelay: '2s' }}>🐾</div>
      <div className="absolute bottom-[30%] right-[8%] text-3xl opacity-10 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '0.5s' }}>❤️</div>

      {/* Main Card */}
      <div className={`relative flex w-full ${maxCardWidthClass} overflow-hidden rounded-3xl bg-white/80 backdrop-blur-xl shadow-2xl shadow-orange-100/50 border border-white/60`}>
        
        {/* Left Panel - Illustration */}
        <div className={`hidden lg:flex ${sideWidthClass} flex-col items-center justify-center relative bg-gradient-to-br from-orange-500 via-orange-400 to-amber-400 p-10 overflow-hidden`}>
          {/* Decorative shapes */}
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-[-50px] right-[-50px] w-[200px] h-[200px] rounded-full bg-white/10" />
            <div className="absolute bottom-[-30px] left-[-30px] w-[160px] h-[160px] rounded-full bg-white/10" />
            <div className="absolute top-[40%] left-[-20px] w-[100px] h-[100px] rounded-full bg-white/5" />
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-56 h-56 mb-6 relative rounded-full bg-white/20 p-4 backdrop-blur-sm">
              <Image
                src="/auth-hero.png"
                alt="Sevimli hayvan dostlarımız"
                fill
                className="object-contain rounded-full"
                priority
              />
            </div>
            <h2 className="text-2xl font-black text-white mb-3 tracking-tight">
              {sideTitle}
            </h2>
            <p className="text-white/85 text-sm leading-relaxed max-w-[280px]">
              {sideSubtitle}
            </p>
            <div className="flex items-center gap-3 mt-6">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-sm">🐶</div>
                <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-sm">🐱</div>
                <div className="w-8 h-8 rounded-full bg-white/30 flex items-center justify-center text-sm">🐰</div>
              </div>
              <p className="text-white/70 text-xs font-medium">
                1000+ hayvan yuvasını buldu
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className={`${formWidthClass} flex flex-col justify-center px-8 py-10 sm:px-12 lg:px-14`}>
          {children}
        </div>
      </div>
    </div>
  );
}
