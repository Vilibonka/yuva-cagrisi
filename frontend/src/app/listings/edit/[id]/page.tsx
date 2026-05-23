"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, PawPrint } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "@/api";
import { useAuth } from "@/context/AuthContext";
import ListingForm, { ListingFormValues } from "@/components/listings/ListingForm";
import { ExistingImage } from "@/components/listings/ImageUploadDropzone";

interface PostImageResponse {
  id: string;
  imageUrl: string;
}

interface EditPostResponse {
  postType: ListingFormValues["postType"];
  title?: string;
  description?: string;
  city?: string;
  district?: string | null;
  addressNote?: string | null;
  isUrgent?: boolean;
  images?: PostImageResponse[];
  pet: {
    name?: string | null;
    species?: string | null;
    breed?: string | null;
    gender?: string | null;
    estimatedAgeMonths?: number | null;
    size?: ListingFormValues["size"] | null;
    color?: string | null;
    healthSummary?: string | null;
    vaccinationSummary?: string | null;
    isNeutered?: boolean | null;
    temperament?: string | null;
    specialNeedsNote?: string | null;
  };
}

export default function EditListingPage({ params }: { params: { id: string } }) {
  const { user, isLoading: authLoading } = useAuth();
  const [isFetching, setIsFetching] = useState(true);
  const [defaultValues, setDefaultValues] = useState<Partial<ListingFormValues> | undefined>(undefined);
  const [initialImages, setInitialImages] = useState<ExistingImage[]>([]);
  const router = useRouter();

  // Load Post Data
  useEffect(() => {
    if (!user && !authLoading) return; // Wait for auth check

    const loadData = async () => {
      try {
        const postRes = await api.get<EditPostResponse>(`/pet-posts/${params.id}`);
        const postData = postRes.data;
        const pet = postData.pet;

        // Map Age
        let mappedAge: ListingFormValues["age"] = "Adult";
        if (pet.estimatedAgeMonths != null) {
          if (pet.estimatedAgeMonths <= 6) mappedAge = "Baby";
          else if (pet.estimatedAgeMonths <= 24) mappedAge = "Young";
          else if (pet.estimatedAgeMonths <= 84) mappedAge = "Adult";
          else mappedAge = "Senior";
        }

        // Map Species
        let mappedSpecies: "Dog" | "Cat" | "Bird" | "Rabbit" | "Other" = "Other";
        if (pet.species === "DOG") mappedSpecies = "Dog";
        else if (pet.species === "CAT") mappedSpecies = "Cat";
        else if (pet.species === "BIRD") mappedSpecies = "Bird";
        else if (pet.species === "RABBIT") mappedSpecies = "Rabbit";

        // Map Gender
        let mappedGender: "Male" | "Female" | "Unknown" = "Unknown";
        if (pet.gender === "MALE") mappedGender = "Male";
        else if (pet.gender === "FEMALE") mappedGender = "Female";

        const isVaccinated = pet.healthSummary?.includes("Aşılı") || false;

        if (postData.images && postData.images.length > 0) {
          const imgs = postData.images.map((img) => ({
            id: img.id,
            url: img.imageUrl,
          }));
          setInitialImages(imgs);
        }

        setDefaultValues({
          postType: postData.postType,
          title: postData.title || "",
          name: pet.name || undefined,
          species: mappedSpecies,
          breed: pet.breed || undefined,
          age: mappedAge,
          gender: mappedGender,
          isNeutered: pet.isNeutered || false,
          isVaccinated: isVaccinated,
          isUrgent: postData.isUrgent || false,
          size: pet.size || "MEDIUM",
          color: pet.color || undefined,
          temperament: pet.temperament || undefined,
          specialNeedsNote: pet.specialNeedsNote || undefined,
          vaccinationSummary: pet.vaccinationSummary || undefined,
          district: postData.district || undefined,
          addressNote: postData.addressNote || undefined,
          city: postData.city,
          story: postData.description || "",
        });
      } catch (err) {
        console.error(err);
        toast.error("İlan bilgileri alınamadı.");
        router.push("/my-listings");
      } finally {
        setIsFetching(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [params.id, user, authLoading, router]);

  if (authLoading || (user && isFetching)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
          <p className="text-gray-500 font-medium">İlan bilgileri yükleniyor...</p>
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
        <p className="mt-2 text-gray-500">İlanı düzenleyebilmek için lütfen giriş yapın.</p>
        <Link
          href={`/login?callbackUrl=/listings/edit/${params.id}`}
          className="mt-6 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-8 py-3 font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:from-orange-600 hover:to-rose-600"
        >
          Giriş Yap
        </Link>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      <ListingForm
        mode="edit"
        listingId={params.id}
        defaultValues={defaultValues}
        initialImages={initialImages}
        successRedirect="/my-listings"
      />
    </>
  );
}
