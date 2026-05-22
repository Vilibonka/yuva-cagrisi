"use client";

import React from "react";

export default function PageBackground() {
  return (
    <>
      {/* Animated Background Gradients */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50/40 to-rose-50" />
        <div 
          className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full bg-gradient-to-br from-orange-200/25 to-amber-100/15 blur-3xl animate-pulse" 
          style={{ animationDuration: "6s" }} 
        />
        <div 
          className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-rose-200/15 to-orange-100/15 blur-3xl animate-pulse" 
          style={{ animationDuration: "9s" }} 
        />
      </div>

      {/* Floating Decorative Elements */}
      <div className="fixed top-[15%] left-[3%] text-5xl opacity-[0.06] animate-bounce pointer-events-none" style={{ animationDuration: "4s" }}>
        🐾
      </div>
      <div className="fixed top-[40%] right-[2%] text-4xl opacity-[0.06] animate-bounce pointer-events-none" style={{ animationDuration: "5s", animationDelay: "1s" }}>
        🐾
      </div>
      <div className="fixed bottom-[20%] left-[2%] text-3xl opacity-[0.05] animate-bounce pointer-events-none" style={{ animationDuration: "3.5s", animationDelay: "2s" }}>
        ❤️
      </div>
    </>
  );
}
