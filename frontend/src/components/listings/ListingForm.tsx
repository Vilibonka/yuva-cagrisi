"use client";

import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ImageUploadDropzone, ExistingImage } from "@/components/listings/ImageUploadDropzone";
import {
  Loader2,
  PawPrint,
  AlertCircle,
  MapPin,
  Camera,
  Stethoscope,
  Send,
  Syringe,
  Scissors,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import api from "@/api";
import { getApiErrorMessage } from "@/lib/errors";
import PageBackground from "@/components/shared/PageBackground";

// ─── Schema (shared between create & edit) ───────────────────────────────────

export const listingSchema = z.object({
  postType: z.enum(["FOUND_STRAY", "REHOME_OWNED_PET", "TEMP_HOME_NEEDED"], {
    message: "Lütfen bir ilan türü seçin.",
  }),
  title: z.string().min(5, "Lütfen en az 5 karakterden oluşan bir ilan başlığı girin.").max(80, "İlan başlığı en fazla 80 karakter olmalıdır."),
  name: z.string().optional(),
  species: z.enum(["Dog", "Cat", "Bird", "Rabbit", "Other"], {
    message: "Lütfen bir tür seçin.",
  }),
  breed: z.string().optional(),
  age: z.enum(["Baby", "Young", "Adult", "Senior"], {
    message: "Lütfen yaş durumunu seçin.",
  }),
  gender: z.enum(["Male", "Female", "Unknown"], {
    message: "Lütfen cinsiyet seçin.",
  }),
  isNeutered: z.boolean(),
  isVaccinated: z.boolean(),
  isUrgent: z.boolean(),
  size: z.enum(["SMALL", "MEDIUM", "LARGE"], {
    message: "Lütfen bir boyut seçin.",
  }),
  color: z.string().optional(),
  temperament: z.string().optional(),
  specialNeedsNote: z.string().optional(),
  vaccinationSummary: z.string().optional(),
  district: z.string().optional(),
  addressNote: z.string().optional(),
  city: z.string().min(1, "Lütfen bir şehir seçin."),
  story: z.string().min(50, "Hikaye/Açıklama en az 50 karakter olmalıdır."),
});

export type ListingFormValues = z.infer<typeof listingSchema>;

// ─── Shared helper: build FormData from validated values ─────────────────────

export function buildListingFormData(
  data: ListingFormValues,
  images: File[],
  keptImages?: string[]
): FormData {
  const formData = new FormData();

  const mappedSpecies = data.species.toUpperCase();
  const mappedGender = data.gender.toUpperCase();

  let estimatedAgeMonths = 0;
  if (data.age === "Baby") estimatedAgeMonths = 3;
  else if (data.age === "Young") estimatedAgeMonths = 12;
  else if (data.age === "Adult") estimatedAgeMonths = 48;
  else if (data.age === "Senior") estimatedAgeMonths = 96;

  const healthInfo: string[] = [];
  if (data.isVaccinated) healthInfo.push("Aşılı");
  if (data.isNeutered) healthInfo.push("Kısırlaştırılmış");
  if (data.isUrgent) healthInfo.push("ACİL DURUM / TIBBİ İHTİYAÇ!");
  const healthSummary = healthInfo.length > 0 ? healthInfo.join(", ") : "Belirtilmedi";

  const title = data.title;

  formData.append("species", mappedSpecies);
  formData.append("gender", mappedGender);
  formData.append("postType", data.postType);
  if (data.name) formData.append("name", data.name);
  formData.append("title", title);
  formData.append("description", data.story);
  formData.append("city", data.city);
  if (data.breed) formData.append("breed", data.breed);
  formData.append("estimatedAgeMonths", estimatedAgeMonths.toString());
  formData.append("healthSummary", healthSummary);
  formData.append("size", data.size);
  if (data.color) formData.append("color", data.color);
  if (data.temperament) formData.append("temperament", data.temperament);
  if (data.specialNeedsNote) formData.append("specialNeedsNote", data.specialNeedsNote);
  if (data.vaccinationSummary) formData.append("vaccinationSummary", data.vaccinationSummary);
  if (data.district) formData.append("district", data.district);
  if (data.addressNote) formData.append("addressNote", data.addressNote);
  formData.append("isVaccinated", data.isVaccinated.toString());
  formData.append("isNeutered", data.isNeutered.toString());
  formData.append("isUrgent", data.isUrgent.toString());

  if (keptImages !== undefined) {
    formData.append("keptImages", JSON.stringify(keptImages));
  }

  images.forEach((file) => formData.append("images", file));

  return formData;
}

// ─── City type ───────────────────────────────────────────────────────────────

interface City {
  id: number;
  name: string;
}

// ─── Step definitions ────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: "Temel Bilgiler", icon: PawPrint, color: "orange" },
  { id: 2, label: "Sağlık", icon: Stethoscope, color: "emerald" },
  { id: 3, label: "Konum & Hikaye", icon: MapPin, color: "blue" },
  { id: 4, label: "Fotoğraflar", icon: Camera, color: "violet" },
];

// ─── Props ───────────────────────────────────────────────────────────────────

interface ListingFormProps {
  /** "create" = POST a new listing; "edit" = PATCH an existing one */
  mode: "create" | "edit";
  /** Only used in edit mode — the existing listing ID */
  listingId?: string;
  /** Pre-populated form values (for edit mode) */
  defaultValues?: Partial<ListingFormValues>;
  /** Existing images to show in the dropzone (for edit mode) */
  initialImages?: ExistingImage[];
  /** Where to go after success */
  successRedirect?: string;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function ListingForm({
  mode,
  listingId,
  defaultValues,
  initialImages = [],
  successRedirect = "/posts",
}: ListingFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [keptImages, setKeptImages] = useState<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    api
      .get<City[]>("/cities")
      .then((res) => setCities(res.data))
      .catch(console.error)
      .finally(() => setCitiesLoading(false));
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      postType: "FOUND_STRAY",
      title: "",
      isNeutered: false,
      isVaccinated: false,
      isUrgent: false,
      size: "MEDIUM",
      ...defaultValues,
    },
  });

  // Re-populate form when defaultValues change (edit mode data arrives asynchronously)
  useEffect(() => {
    if (defaultValues) reset({ postType: "FOUND_STRAY", title: "", isNeutered: false, isVaccinated: false, isUrgent: false, size: "MEDIUM", ...defaultValues });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  const storyValue = watch("story", "");

  const onSubmit = async (data: ListingFormValues) => {
    const hasImages = images.length > 0 || keptImages.length > 0;
    if (!hasImages) {
      setImageError("Lütfen en az bir fotoğraf yükleyin.");
      return;
    }
    setImageError(null);
    setIsLoading(true);

    try {
      const formData = buildListingFormData(data, images, mode === "edit" ? keptImages : undefined);

      if (mode === "create") {
        await api.post("/pet-posts", formData, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("İlan başarıyla oluşturuldu! 🎉", toastStyle);
      } else {
        await api.patch(`/pet-posts/${listingId}`, formData, { headers: { "Content-Type": "multipart/form-data" } });
        toast.success("İlan başarıyla güncellendi! 🎉", toastStyle);
      }

      setIsSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setImages([]);
      setTimeout(() => router.push(successRedirect), 2000);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, mode === "create" ? "İlan oluşturulurken bir hata oluştu." : "İlan güncellenirken bir hata oluştu."));
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <Toaster position="top-right" />
      <PageBackground />

      <div className="relative mx-auto w-full max-w-3xl px-4 py-8">

        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2">
          <Link
            href="/my-listings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/80 backdrop-blur-sm border border-white/60 px-4 py-2 text-sm font-semibold text-gray-600 shadow-sm transition-all hover:bg-white hover:-translate-y-0.5 hover:shadow-md"
          >
            <ArrowLeft className="h-4 w-4" />
            {mode === "create" ? "İlanlara Dön" : "İlanlarıma Dön"}
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm font-medium text-gray-400">
            {mode === "create" ? "İlan Oluştur" : "İlanı Düzenle"}
          </span>
        </div>

        {/* Hero Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/60 bg-white/70 backdrop-blur-sm px-5 py-2 text-sm font-bold text-orange-600 shadow-sm mb-5">
            <PawPrint className="h-4 w-4" />
            {mode === "create" ? "İlan Oluştur" : "İlanı Düzenle"}
          </div>
          <h1 className="text-4xl font-black tracking-tight text-gray-900 sm:text-5xl">
            {mode === "create" ? (
              <>Bir Can İçin{" "}<span className="bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 bg-clip-text text-transparent">Yuva Arıyorum</span></>
            ) : (
              <>İlan{" "}<span className="bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 bg-clip-text text-transparent">Bilgilerini Güncelle</span></>
            )}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-gray-500 leading-relaxed">
            {mode === "create"
              ? "Sokakta bulduğunuz veya geçici olarak baktığınız bir hayvan için ilan oluşturun. Detaylı bilgi, sahiplenme şansını artırır."
              : "İlanınızla ilgili değişiklikleri buradan yapabilirsiniz."}
          </p>
        </div>

        {/* Step Progress Indicator */}
        <div className="mb-8 rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl shadow-xl shadow-orange-100/30 p-5">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const colorMap: Record<string, string> = {
                orange: "bg-orange-500 text-white shadow-orange-200/50",
                emerald: "bg-emerald-500 text-white shadow-emerald-200/50",
                blue: "bg-blue-500 text-white shadow-blue-200/50",
                violet: "bg-violet-500 text-white shadow-violet-200/50",
              };
              return (
                <React.Fragment key={step.id}>
                  <div className="flex flex-col items-center gap-1.5 flex-1">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg ${colorMap[step.color]}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="hidden sm:block text-[11px] font-semibold text-gray-500 text-center">{step.label}</span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className="h-0.5 flex-1 max-w-[60px] bg-gradient-to-r from-gray-200 to-gray-200 rounded-full" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Success State */}
        {isSuccess && (
          <div className="mb-6 rounded-3xl border border-emerald-200/60 bg-white/80 backdrop-blur-xl shadow-xl p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-black text-gray-900">
              {mode === "create" ? "İlan Başarıyla Oluşturuldu!" : "İlan Başarıyla Güncellendi!"}
            </h3>
            <p className="mt-2 text-sm text-gray-500">Yönlendiriliyorsunuz...</p>
            <div className="mt-4 h-1.5 w-full max-w-xs mx-auto rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full animate-pulse" style={{ width: "70%" }} />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* ── Section 1: Animal Basics ── */}
          <div className="rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-100/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg shadow-orange-200/50">
                <PawPrint className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-400">Adım 1</span>
                <h3 className="text-base font-black text-gray-900">Temel Bilgiler</h3>
                <p className="text-xs text-gray-400">Dostumuzun türü, yaşı ve cinsiyeti</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label htmlFor="postType" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  İlan Türü <span className="text-red-400">*</span>
                </label>
                <select id="postType" {...register("postType")} className={selectCls(!!errors.postType)}>
                  <option value="FOUND_STRAY">Sokakta Bulunan Can</option>
                  <option value="REHOME_OWNED_PET">Kendi Evcil Hayvanımı Sahiplendiriyorum</option>
                  <option value="TEMP_HOME_NEEDED">Geçici Yuva Arıyorum</option>
                </select>
                <FieldError message={errors.postType?.message} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="title" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  İlan Başlığı <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  {...register("title")}
                  className={inputCls(!!errors.title)}
                  placeholder="Örn. Pamuk için ömürlük, sevgi dolu sıcak bir yuva arıyoruz..."
                />
                <FieldError message={errors.title?.message} />
              </div>

              <div>
                <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  İsim <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="name" {...register("name")} className={inputCls()} placeholder="Örn. Pamuk, Zalo, Kömür..." />
              </div>

              <div>
                <label htmlFor="species" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Tür <span className="text-red-400">*</span>
                </label>
                <select id="species" {...register("species")} className={selectCls(!!errors.species)}>
                  <option value="">Seçiniz...</option>
                  <option value="Dog">🐕 Köpek</option>
                  <option value="Cat">🐈 Kedi</option>
                  <option value="Bird">🐦 Kuş</option>
                  <option value="Rabbit">🐇 Tavşan</option>
                  <option value="Other">🐾 Diğer</option>
                </select>
                <FieldError message={errors.species?.message} />
              </div>

              <div>
                <label htmlFor="breed" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Irk <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="breed" {...register("breed")} className={inputCls()} placeholder="Örn. Tekir, Golden Retriever..." />
              </div>

              <div>
                <label htmlFor="age" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Tahmini Yaş <span className="text-red-400">*</span>
                </label>
                <select id="age" {...register("age")} className={selectCls(!!errors.age)}>
                  <option value="">Seçiniz...</option>
                  <option value="Baby">🍼 Bebek (0-6 Ay)</option>
                  <option value="Young">🌱 Genç (6 Ay - 2 Yaş)</option>
                  <option value="Adult">🌿 Yetişkin (2-7 Yaş)</option>
                  <option value="Senior">🌾 Yaşlı (7+ Yaş)</option>
                </select>
                <FieldError message={errors.age?.message} />
              </div>

              <div>
                <label htmlFor="gender" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Cinsiyet <span className="text-red-400">*</span>
                </label>
                <select id="gender" {...register("gender")} className={selectCls(!!errors.gender)}>
                  <option value="">Seçiniz...</option>
                  <option value="Male">♂ Erkek</option>
                  <option value="Female">♀ Dişi</option>
                  <option value="Unknown">❓ Bilinmiyor</option>
                </select>
                <FieldError message={errors.gender?.message} />
              </div>

              <div>
                <label htmlFor="size" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Boyut <span className="text-red-400">*</span>
                </label>
                <select id="size" {...register("size")} className={selectCls(!!errors.size)}>
                  <option value="SMALL">Küçük (0-10 kg)</option>
                  <option value="MEDIUM">Orta (10-25 kg)</option>
                  <option value="LARGE">Büyük (25+ kg)</option>
                </select>
                <FieldError message={errors.size?.message} />
              </div>

              <div>
                <label htmlFor="color" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Renk <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="color" {...register("color")} className={inputCls()} placeholder="Örn. Siyah-Beyaz, Sarı..." />
              </div>

              <div>
                <label htmlFor="temperament" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Karakter/Huy <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="temperament" {...register("temperament")} className={inputCls()} placeholder="Örn. Uysal, Oyuncu, Ürkek..." />
              </div>
            </div>
          </div>

          {/* ── Section 2: Health & Care ── */}
          <div className="rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-100/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-200/50">
                <Stethoscope className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Adım 2</span>
                <h3 className="text-base font-black text-gray-900">Sağlık Durumu</h3>
                <p className="text-xs text-gray-400">Bakım ve sağlık bilgileri</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <label htmlFor="isVaccinated" className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-gray-50/50 p-4 transition-all hover:border-emerald-300 hover:bg-emerald-50/30 has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-50">
                <input id="isVaccinated" type="checkbox" {...register("isVaccinated")} className="h-5 w-5 rounded-md border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100">
                    <Syringe className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-800">Aşılı</span>
                    <p className="text-[11px] text-gray-400">Temel aşıları yapılmış</p>
                  </div>
                </div>
              </label>

              <label htmlFor="isNeutered" className="flex cursor-pointer items-center gap-4 rounded-xl border border-gray-200 bg-gray-50/50 p-4 transition-all hover:border-emerald-300 hover:bg-emerald-50/30 has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-50">
                <input id="isNeutered" type="checkbox" {...register("isNeutered")} className="h-5 w-5 rounded-md border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100">
                    <Scissors className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-800">Kısırlaştırılmış</span>
                    <p className="text-[11px] text-gray-400">Kısırlaştırma yapılmış</p>
                  </div>
                </div>
              </label>
            </div>

            <label htmlFor="isUrgent" className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-red-100 bg-gradient-to-r from-red-50 to-orange-50 p-4 transition-all hover:border-red-300 has-[:checked]:border-red-400 has-[:checked]:from-red-50 has-[:checked]:to-red-100">
              <input id="isUrgent" type="checkbox" {...register("isUrgent")} className="h-5 w-5 rounded-md border-red-300 text-red-600 focus:ring-red-500" />
              <div className="flex items-center gap-3 flex-1">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <span className="text-sm font-bold text-red-800">Acil Durum / Tıbbi İhtiyaç</span>
                  <p className="text-[11px] text-red-500">Acil yuvaya veya tıbbi desteğe ihtiyaç var. Bu ilanlar öne çıkarılır.</p>
                </div>
              </div>
              <span className="hidden sm:inline-flex rounded-full bg-red-100 px-2.5 py-1 text-[10px] font-bold text-red-700 uppercase tracking-wider">Acil</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5">
              <div>
                <label htmlFor="vaccinationSummary" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Aşı Durumu Özeti <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="vaccinationSummary" {...register("vaccinationSummary")} className={inputCls()} placeholder="Örn. Karma aşısı yapıldı, Kuduz eksik..." />
              </div>
              <div>
                <label htmlFor="specialNeedsNote" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Özel İhtiyaç/Hastalık Notu <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="specialNeedsNote" {...register("specialNeedsNote")} className={inputCls()} placeholder="Örn. Sağ gözü görmüyor, Düzenli ilaç kullanmalı..." />
              </div>
            </div>
          </div>

          {/* ── Section 3: Location & Story ── */}
          <div className="rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-100/30">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-200/50">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Adım 3</span>
                <h3 className="text-base font-black text-gray-900">Konum ve Hikaye</h3>
                <p className="text-xs text-gray-400">Hayvanın bulunduğu yer ve hikayesi</p>
              </div>
            </div>

            <div className="mb-5">
              <label htmlFor="city" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Şehir <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  {citiesLoading ? (
                    <svg className="w-4 h-4 text-orange-400 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    <MapPin className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                <select
                  id="city"
                  {...register("city")}
                  disabled={citiesLoading}
                  className={`block w-full appearance-none rounded-xl border bg-gray-50/50 pl-10 pr-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition-all focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 disabled:opacity-60 disabled:cursor-not-allowed ${errors.city ? "border-red-300 bg-red-50/30" : "border-gray-200 hover:border-gray-300"}`}
                >
                  <option value="">{citiesLoading ? "Şehirler yükleniyor..." : "Şehir Seçin"}</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>
              <FieldError message={errors.city?.message} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="district" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  İlçe <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="district" {...register("district")} className={inputCls()} placeholder="Örn. Kadıköy, Çankaya..." />
              </div>
              <div>
                <label htmlFor="addressNote" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Adres / Konum Notu <span className="text-gray-300">(opsiyonel)</span>
                </label>
                <input type="text" id="addressNote" {...register("addressNote")} className={inputCls()} placeholder="Örn. Moda sahili civarı, Metro durağı yanı..." />
              </div>
            </div>

            <div>
              <label htmlFor="story" className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Hikayesi / Açıklama <span className="text-red-400">*</span>
              </label>
              <textarea
                id="story"
                rows={5}
                {...register("story")}
                className={`block w-full rounded-xl border bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 resize-none hover:border-gray-300 ${errors.story ? "border-red-300 bg-red-50/30" : "border-gray-200"}`}
                placeholder="Onu nasıl buldunuz? Karakteri nasıl? Özel ihtiyaçları var mı? Detaylı bir açıklama sahiplenme şansını artırır..."
              />
              <div className="mt-2 flex items-center justify-between">
                {errors.story ? (
                  <p className="flex items-center gap-1 text-xs font-medium text-red-500">
                    <AlertCircle className="h-3 w-3" /> {errors.story.message}
                  </p>
                ) : (
                  <span className="text-[11px] text-gray-300">En az 50 karakter gerekli</span>
                )}
                <span className={`text-xs font-medium tabular-nums ${(storyValue?.length || 0) >= 50 ? "text-emerald-500" : "text-gray-400"}`}>
                  {storyValue?.length || 0} / 50
                </span>
              </div>
            </div>
          </div>

          {/* ── Section 4: Photos ── */}
          <div className="rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-6 shadow-xl shadow-orange-100/30">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 shadow-lg shadow-violet-200/50">
                <Camera className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-violet-400">Adım 4</span>
                <h3 className="text-base font-black text-gray-900">Fotoğraflar</h3>
                <p className="text-xs text-gray-400">Net ve aydınlık fotoğraflar yuva bulma sürecini hızlandırır</p>
              </div>
            </div>

            <ImageUploadDropzone
              onFilesChange={setImages}
              onKeptImagesChange={setKeptImages}
              maxFiles={5}
              initialImages={initialImages}
            />
            {imageError && (
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-red-500">
                <AlertCircle className="h-3 w-3" /> {imageError}
              </p>
            )}
          </div>

          {/* ── Actions ── */}
          <div className="rounded-3xl border border-white/60 bg-white/80 backdrop-blur-xl p-5 shadow-xl shadow-orange-100/30">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between sm:items-center">
              <button
                type="button"
                onClick={() => { reset(); setImages([]); }}
                className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:border-gray-300 hover:-translate-y-0.5"
              >
                Formu Temizle
              </button>
              <button
                type="submit"
                disabled={isLoading || isSuccess}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-8 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/25 transition-all hover:from-orange-600 hover:to-rose-600 hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Yükleniyor...</>
                ) : isSuccess ? (
                  <><CheckCircle2 className="h-4 w-4" /> {mode === "create" ? "Oluşturuldu!" : "Güncellendi!"}</>
                ) : (
                  <><Send className="h-4 w-4" /> {mode === "create" ? "İlanı Yayınla" : "Değişiklikleri Kaydet"}</>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="pb-8" />
      </div>
    </div>
  );
}

// ─── Style helpers ────────────────────────────────────────────────────────────

function inputCls(hasError = false) {
  return `block w-full rounded-xl border bg-gray-50/50 px-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition-all focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 ${hasError ? "border-red-300 bg-red-50/30" : "border-gray-200 hover:border-gray-300"}`;
}

function selectCls(hasError = false) {
  return `block w-full rounded-xl border bg-gray-50/50 px-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition-all focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100 ${hasError ? "border-red-300 bg-red-50/30" : "border-gray-200 hover:border-gray-300"}`;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-500">
      <AlertCircle className="h-3 w-3" /> {message}
    </p>
  );
}

const toastStyle = {
  duration: 3000,
  style: {
    borderRadius: "12px",
    background: "#065f46",
    color: "#fff",
    fontWeight: 600,
  },
};
