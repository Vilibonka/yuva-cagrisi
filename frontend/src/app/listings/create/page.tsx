"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import ListingForm from "@/components/listings/ListingForm";
import { Loader2, PawPrint } from "lucide-react";

export default function CreateListingPage() {
  const { user, isLoading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
          <p className="text-gray-500 font-medium">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
          <PawPrint className="h-10 w-10 text-orange-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Giriş Yapmanız Gerekiyor</h1>
        <p className="mt-2 text-gray-500">İlan oluşturabilmek için lütfen giriş yapın.</p>
        <Link
          href="/login?callbackUrl=/listings/create"
          className="mt-6 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-8 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-600 hover:to-rose-600"
        >
          Giriş Yap
        </Link>
      </div>
    );
  }

  return <ListingForm mode="create" successRedirect="/posts" />;
}
