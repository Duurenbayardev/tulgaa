// app/admin/edit/[id]/page.tsx
"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import Header from "@/components/Header";
import type { Tour } from "@/lib/types";
import { adminFetch, AdminAuthError, getStoredAdminCode } from "@/lib/admin-api";
import { compressImage, formatFileSize, type CompressedImage } from "@/lib/compress-image";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false, loading: () => <div className="h-40 bg-[#f7fbfd] border border-[#dbeaf5] rounded-xl animate-pulse" /> });

const MONTHS = [
    "Нэгдүгээр сар",
    "Хоёрдугаар сар",
    "Гуравдугаар сар",
    "Дөрөвдүгээр сар",
    "Тавдугаар сар",
    "Зургадугаар сар",
    "Долдугаар сар",
    "Наймдугаар сар",
    "Есдүгээр сар",
    "Аравдугаар сар",
    "Арваннэгдүгээр сар",
    "Арванхоёрдугаар сар",
];

const WEEKDAYS = ["Ням", "Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба"];

const DEFAULT_INCLUDED = [
    "Хөтөлбөрт орсон авто тээвэр",
    "Гэр ба болзоот зочид буудал",
    "Өдөр тутмын хоол хүнс",
    "Мэргэжлийн аяллын хөтөч",
    "Аяллын даатгал",
];

const DEFAULT_ADDITIONAL_INFO = [
    "Аялал эхлэх цаг: 08:00",
    "Унаа буудах байршил: Улаанбаатар хот, төв талбайн урд талын захиргааны байрны өмнө",
    "Тасалбарт багтахгүй: ОУ-ын онгоцны тийз, нэмэлт зардал г.м",
    "Автачаар: Тухтай гутал, дулаан хувцас, нарнаас хамгаалах тос, камер",
];

function createEmptyTour(): Tour {
    return {
        id: 0,
        destination: "",
        title: "",
        date: "",
        price: 0,
        priceDisplay: "",
        childPrice: 0,
        days: 8,
        daysDisplay: "",
        nights: 7,
        tag: null,
        type: "Дотоод аялал",
        subcategory: "",
        month: "",
        country: "Монгол",
        description: "",
        location: "",
        rating: 4.5,
        reviews: 12,
        images: [""],
        departureDates: [{ date: "", seats: 12, day: "" }],
        itinerary: [{ day: "ӨДӨР-1", title: "", content: "" }],
        included: [...DEFAULT_INCLUDED],
        additionalInfo: [...DEFAULT_ADDITIONAL_INFO],
    };
}

function pad(n: number): string {
    return String(n).padStart(2, "0");
}

function isoToDepartureLabel(iso: string): string {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    return `${d.getFullYear()} оны ${d.getMonth() + 1}-р сарын ${d.getDate()}`;
}

function isoToWeekday(iso: string): string {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    return WEEKDAYS[d.getDay()];
}

function isoToMonth(iso: string): string {
    const d = new Date(iso + "T00:00:00");
    if (isNaN(d.getTime())) return "";
    return MONTHS[d.getMonth()];
}

function departureToIso(label: string): string {
    const m = label.match(/(\d{4})\s*оны\s*(\d{1,2})[-–]?\s*р\s*сарын\s*(\d{1,2})/);
    if (m) {
        const [, y, mo, d] = m;
        return `${y}-${pad(Number(mo))}-${pad(Number(d))}`;
    }
    const iso = label.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return iso ? iso[0] : "";
}

function rangeToIsoParts(range: string): { from: string; to: string } {
    const m = range.match(/(\d{4})\.(\d{2})\.(\d{2})(?:\s*[–-]\s*(\d{2})\.(\d{2}))?/);
    if (!m) return { from: "", to: "" };
    const year = m[1];
    const from = `${year}-${m[2]}-${m[3]}`;
    const to = m[4] && m[5] ? `${year}-${m[4]}-${m[5]}` : "";
    return { from, to };
}

function isoPartsToRange(fromIso: string, toIso: string): string {
    if (!fromIso) return "";
    const f = new Date(fromIso + "T00:00:00");
    if (isNaN(f.getTime())) return "";
    const from = `${f.getFullYear()}.${pad(f.getMonth() + 1)}.${pad(f.getDate())}`;
    if (!toIso) return from;
    const t = new Date(toIso + "T00:00:00");
    if (isNaN(t.getTime())) return from;
    return `${from} – ${pad(t.getMonth() + 1)}.${pad(t.getDate())}`;
}

type DepartureRow = {
    iso: string;
    originalLabel: string;
    seats: number;
};

type RangeRow = {
    from: string;
    to: string;
};

export default function EditTourPage() {
    const params = useParams();
    const router = useRouter();
    const tourId = parseInt(params.id as string);
    const isNew = tourId === 0;

    const [tour, setTour] = useState<Tour | null>(() =>
        isNew ? createEmptyTour() : null
    );
    const [departures, setDepartures] = useState<DepartureRow[]>(() =>
        isNew ? [{ iso: "", originalLabel: "", seats: 12 }] : []
    );
    const [range, setRange] = useState<RangeRow>({ from: "", to: "" });
    const [loading, setLoading] = useState(!isNew);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [imageMeta, setImageMeta] = useState<(CompressedImage | null)[]>([]);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load tour data
    useEffect(() => {
        if (isNew) return;
        let cancelled = false;
        adminFetch<{ tour: Tour }>(`/api/admin/tours/${tourId}`)
            .then((res) => {
                if (cancelled) return;
                setTour(res.tour);
                setImageMeta(res.tour.images.map(() => null));
                setDepartures(
                    res.tour.departureDates.map((d) => ({
                        iso: departureToIso(d.date),
                        originalLabel: d.date,
                        seats: d.seats,
                    }))
                );
                setRange(rangeToIsoParts(res.tour.date));
            })
            .catch((err) => {
                if (!cancelled) {
                    if (err instanceof AdminAuthError) {
                        router.push("/admin");
                        return;
                    }
                    setLoadError(err instanceof Error ? err.message : "Ачаалахад алдаа гарлаа");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [tourId, isNew]);

    const updateField = <K extends keyof Tour>(field: K, value: Tour[K]) => {
        if (tour) {
            setTour({ ...tour, [field]: value });
        }
    };

    const updateDeparture = (index: number, patch: Partial<DepartureRow>) => {
        setDepartures((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    };

    const addDeparture = () => {
        setDepartures((rows) => [...rows, { iso: "", originalLabel: "", seats: 12 }]);
    };

    const removeDeparture = (index: number) => {
        setDepartures((rows) => (rows.length > 1 ? rows.filter((_, i) => i !== index) : rows));
    };

    const updateItinerary = (index: number, field: keyof Tour["itinerary"][0], value: string) => {
        if (tour) {
            const newItinerary = [...tour.itinerary];
            newItinerary[index] = { ...newItinerary[index], [field]: value };
            setTour({ ...tour, itinerary: newItinerary });
        }
    };

    const addItineraryDay = () => {
        if (tour) {
            setTour({
                ...tour,
                itinerary: [
                    ...tour.itinerary,
                    { day: `ӨДӨР-${tour.itinerary.length + 1}`, title: "", content: "" }
                ]
            });
        }
    };

    const removeItineraryDay = (index: number) => {
        if (tour && tour.itinerary.length > 1) {
            setTour({
                ...tour,
                itinerary: tour.itinerary.filter((_, i) => i !== index)
            });
        }
    };

    const updateIncluded = (index: number, value: string) => {
        if (tour) {
            const newIncluded = [...tour.included];
            newIncluded[index] = value;
            setTour({ ...tour, included: newIncluded });
        }
    };

    const removeIncluded = (index: number) => {
        if (tour && tour.included.length > 1) {
            setTour({
                ...tour,
                included: tour.included.filter((_, i) => i !== index)
            });
        }
    };

    const resetIncludedDefaults = () => {
        if (tour) {
            setTour({ ...tour, included: [...DEFAULT_INCLUDED] });
        }
    };

    const updateAdditionalInfo = (index: number, value: string) => {
        if (tour) {
            const newInfo = [...tour.additionalInfo];
            newInfo[index] = value;
            setTour({ ...tour, additionalInfo: newInfo });
        }
    };

    const addAdditionalInfo = () => {
        if (tour) {
            setTour({ ...tour, additionalInfo: [...tour.additionalInfo, ""] });
        }
    };

    const removeAdditionalInfo = (index: number) => {
        if (tour && tour.additionalInfo.length > 1) {
            setTour({
                ...tour,
                additionalInfo: tour.additionalInfo.filter((_, i) => i !== index)
            });
        }
    };

    const resetAdditionalInfoDefaults = () => {
        if (tour) {
            setTour({ ...tour, additionalInfo: [...DEFAULT_ADDITIONAL_INFO] });
        }
    };

    const processFiles = useCallback(async (files: FileList | File[]) => {
        if (!tour) return;
        const imageFiles = Array.from(files).filter((f) => f.type.startsWith("image/"));
        if (imageFiles.length === 0) return;

        setUploading(true);

        const startIdx = tour.images.length;
        const newImages = [...tour.images, ...imageFiles.map(() => "")];
        const newMeta = [...imageMeta, ...imageFiles.map(() => null as CompressedImage | null)];
        updateField("images", newImages);
        setImageMeta(newMeta);

        for (let i = 0; i < imageFiles.length; i++) {
            const file = imageFiles[i];
            try {
                const compressed = await compressImage(file);
                const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
                const uploadFile = new File([compressed.blob], `tour.${ext}`, { type: "image/jpeg" });

                const code = getStoredAdminCode();
                const formData = new FormData();
                formData.append("file", uploadFile);

                const res = await fetch("/api/admin/upload", {
                    method: "POST",
                    headers: code ? { "x-admin-code": code } : {},
                    body: formData,
                });

                if (!res.ok) {
                    const err = await res.json().catch(() => null);
                    throw new Error(err?.error || `Upload failed (${res.status})`);
                }

                const { url } = await res.json();
                const idx = startIdx + i;
                setTour((prev) => {
                    if (!prev) return prev;
                    const imgs = [...prev.images];
                    imgs[idx] = url;
                    return { ...prev, images: imgs };
                });
                setImageMeta((prev) => {
                    const m = [...prev];
                    m[idx] = compressed;
                    return m;
                });
            } catch (err) {
                alert(`Зураг ачаалахад алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
                const idx = startIdx + i;
                setTour((prev) => {
                    if (!prev) return prev;
                    return { ...prev, images: prev.images.filter((_, j) => j !== idx) };
                });
                setImageMeta((prev) => prev.filter((_, j) => j !== idx));
            }
        }

        setUploading(false);
    }, [tour, imageMeta, updateField]);

    const validate = (): Record<string, string> => {
        const errs: Record<string, string> = {};
        if (!tour) return errs;
        if (!tour.title.trim()) errs.title = "Аяллын нэр заавал шаардлагатай";
        if (!tour.destination.trim()) errs.destination = "Газрын нэр заавал шаардлагатай";
        if (!tour.country.trim()) errs.country = "Улс заавал шаардлагатай";
        if (!range.from) errs.month = "Эхлэх огноог сонгоно уу";
        if (!(tour.price > 0)) errs.price = "Үнэ 0-иас их байх ёстой";
        if (!(tour.days >= 1)) errs.days = "Хоног 1-ээс багагүй байх ёстой";
        const imgs = tour.images.filter((img) => img.trim() !== "");
        if (imgs.length === 0) errs.images = "Дор хаяж 1 зураг оруулна уу";
        if (departures.length === 0 || departures.every((d) => !d.iso && !d.originalLabel)) {
            errs.departures = "Дор хаяж 1 явах огноо оруулна уу";
        }
        return errs;
    };

    const handleSave = async () => {
        if (!tour) return;

        const errs = validate();
        setErrors(errs);
        if (Object.keys(errs).length > 0) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }

        setSaving(true);
        try {
            const toSave: Tour = {
                ...tour,
                month: isoToMonth(range.from) || tour.month,
                priceDisplay:
                    tour.price.toLocaleString() + "₮",
                childPrice:
                    tour.childPrice > 0
                        ? tour.childPrice
                        : tour.price,
                daysDisplay: `${tour.days} өдөр`,
                nights: Math.max(tour.days - 1, 0),
                date: isoPartsToRange(range.from, range.to),
                images: tour.images.filter((img) => img.trim() !== ""),
                included: tour.included.filter((item) => item.trim() !== ""),
                additionalInfo: tour.additionalInfo.filter((info) => info.trim() !== ""),
                departureDates: departures
                    .filter((d) => d.iso || d.originalLabel)
                    .map((d) => ({
                        date: d.iso ? isoToDepartureLabel(d.iso) : d.originalLabel,
                        day: d.iso ? isoToWeekday(d.iso) : "",
                        seats: d.seats,
                    })),
                itinerary: tour.itinerary.filter((day) => day.title.trim() !== ""),
            };

            await (isNew
                ? adminFetch<{ tour: Tour }>("/api/admin/tours", {
                    method: "POST",
                    body: JSON.stringify(toSave),
                })
                : adminFetch<{ tour: Tour }>(`/api/admin/tours/${tourId}`, {
                    method: "PUT",
                    body: JSON.stringify(toSave),
                }));

            router.push("/admin");
        } catch (err) {
            if (err instanceof AdminAuthError) {
                router.push("/admin");
                return;
            }
            alert(`Хадгалахад алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f2f8fc]">
                <Header currentPage="admin" />
                <div className="pt-20 flex items-center justify-center h-64">
                    <div className="w-10 h-10 border-4 border-[#dbeaf5] border-t-[#014f86] rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    if (loadError || !tour) {
        return (
            <div className="min-h-screen bg-[#f2f8fc]">
                <Header currentPage="admin" />
                <div className="pt-20 max-w-7xl mx-auto px-4 py-8">
                    <div className="bg-red-50 rounded-2xl border border-red-200 p-12 text-center">
                        <h2 className="text-xl font-medium text-red-700">{loadError ?? "Аялал олдсонгүй"}</h2>
                        <Link href="/admin" className="mt-4 inline-block text-[#2a6f97] hover:underline">
                            Буцах
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const errorCount = Object.keys(errors).length;
    const baseInput = (hasError?: string) =>
        `w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] ${hasError ? "border-red-400 bg-red-50/40" : "border-[#dbeaf5]"}`;

    const sectionHeader = (num: number, title: string, subtitle?: string) => (
        <div className="flex items-start gap-3 mb-5 pb-3 border-b border-[#e3f1fa]">
            <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#014f86] text-white text-xs font-bold flex items-center justify-center mt-0.5">
                {num}
            </span>
            <div>
                <h2 className="text-sm font-semibold text-[#014f86]">{title}</h2>
                {subtitle && <p className="text-xs text-[#2a6f97] mt-0.5">{subtitle}</p>}
            </div>
        </div>
    );

    const errText = (msg?: string) =>
        msg ? <p className="text-xs text-red-600 mt-1">{msg}</p> : null;

    return (
        <div className="min-h-screen bg-[#f2f8fc] font-sans antialiased">
            <Header currentPage="admin" />

            <main className="pt-20 pb-16">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                        <div>
                            <Link href="/admin" className="text-sm text-[#2c7da0] hover:text-[#014f86] transition-colors flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Админ панел руу буцах
                            </Link>
                            <h1 className="text-2xl font-medium text-[#014f86] mt-2">
                                {isNew ? "Шинэ аялал нэмэх" : `Аялал засах #${tourId}`}
                            </h1>
                            {!isNew && (
                                <p className="text-xs text-[#2a6f97] mt-1">{tour.title || "Нэр өгөгдөөгүй"}</p>
                            )}
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin"
                                className="px-5 py-2.5 border border-[#dbeaf5] bg-white text-[#014f86] font-medium rounded-xl hover:bg-[#f2f8fc] transition-colors"
                            >
                                Болих
                            </Link>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-6 py-2.5 bg-[#014f86] text-white font-bold rounded-xl hover:bg-[#2a6f97] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                            >
                                {saving ? "Хадгалж байна..." : "Хадгалах"}
                            </button>
                        </div>
                    </div>

                    {/* Validation summary */}
                    {errorCount > 0 && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4">
                            <p className="text-sm font-medium text-red-700">
                                {errorCount} алдаа илэрлээ — доор улаанаар тэмдэглэсэн талбаруудыг засна уу.
                            </p>
                        </div>
                    )}

                    {/* Form */}
                    <div className="space-y-6">
                        {/* 1. Basic Info */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(1, "Үндсэн мэдээлэл", "Аяллын нэр, байршил, тайлбар")}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Аяллын нэр *</label>
                                    <input
                                        type="text"
                                        value={tour.title}
                                        onChange={(e) => updateField("title", e.target.value)}
                                        className={baseInput(errors.title)}
                                        placeholder="Жишээ: Тэрэлжийн ууланд өдрүүд"
                                    />
                                    {errText(errors.title)}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Газрын нэр (карт дээр гарах) *</label>
                                    <input
                                        type="text"
                                        value={tour.destination}
                                        onChange={(e) => updateField("destination", e.target.value)}
                                        className={baseInput(errors.destination)}
                                        placeholder="Жишээ: Тэрэлж, Хэнтий"
                                    />
                                    {errText(errors.destination)}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Улс *</label>
                                    <input
                                        type="text"
                                        value={tour.country}
                                        onChange={(e) => updateField("country", e.target.value)}
                                        className={baseInput(errors.country)}
                                    />
                                    {errText(errors.country)}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Хот / Бүс</label>
                                    <input
                                        type="text"
                                        value={tour.location}
                                        onChange={(e) => updateField("location", e.target.value)}
                                        className={baseInput()}
                                        placeholder="Жишээ: Улаанбаатар"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-[#014f86] mb-1">Тайлбар</label>
                                <textarea
                                    value={tour.description}
                                    onChange={(e) => updateField("description", e.target.value)}
                                    rows={3}
                                    className={`${baseInput()} resize-none`}
                                    placeholder="Аяллын товч тайлбар — нүүр хуудасны карт дээр харагдана"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Төрөл</label>
                                    <select
                                        value={tour.type}
                                        onChange={(e) => {
                                            updateField("type", e.target.value);
                                            if (e.target.value !== "Дотоод аялал") {
                                                updateField("subcategory", "");
                                            }
                                        }}
                                        className={baseInput()}
                                    >
                                        <option value="Дотоод аялал">Дотоод аялал</option>
                                        <option value="Гадаад аялал">Гадаад аялал</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Дэд төрөл</label>
                                    <select
                                        value={tour.subcategory || ""}
                                        onChange={(e) => updateField("subcategory", e.target.value)}
                                        className={baseInput()}
                                        disabled={tour.type !== "Дотоод аялал"}
                                    >
                                        <option value="">— Сонгох —</option>
                                        <option value="Үнэгүй аялал">Үнэгүй аялал</option>
                                        <option value="Морин аялал">Морин аялал</option>
                                        <option value="Мото аялал">Мото аялал</option>
                                        <option value="Хүүхдийн аялал">Хүүхдийн аялал</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Үнэлгээ (5-аас)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min={1}
                                        max={5}
                                        value={tour.rating}
                                        onChange={(e) => updateField("rating", parseFloat(e.target.value) || 0)}
                                        className={baseInput()}
                                    />
                                    <p className="text-xs text-[#2a6f97] mt-1">Шинэ аялалд 4.5 санал болгодог</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Сэтгэгдлийн тоо</label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={tour.reviews}
                                        onChange={(e) => updateField("reviews", parseInt(e.target.value) || 0)}
                                        className={baseInput()}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* 2. Price & Duration */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(2, "Үнэ, хугацаа, огноо", "Харуулах текстүүд автоматаар үүснэ")}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Нэг хүний үнэ (₮) *</label>
                                    <input
                                        type="number"
                                        min={0}
                                        step={10000}
                                        value={tour.price}
                                        onChange={(e) => updateField("price", parseInt(e.target.value) || 0)}
                                        className={baseInput(errors.price)}
                                        placeholder="6500000"
                                    />
                                    {errText(errors.price)}
                                    <p className="text-xs text-[#2a6f97] mt-1">
                                        Карт дээр: <span className="text-[#2a6f97] font-medium">{tour.price > 0 ? tour.price.toLocaleString() + "₮" : "—"}</span> · Том хүний үнэ
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Хүүхдийн үнэ (₮)</label>
                                    <input
                                        type="number"
                                        min={0}
                                        step={10000}
                                        value={tour.childPrice || ""}
                                        onChange={(e) => updateField("childPrice", parseInt(e.target.value) || 0)}
                                        className={baseInput()}
                                        placeholder="Хоосон бол 85% автоматаар"
                                    />
                                    <p className="text-xs text-[#2a6f97] mt-1">
                                        Харуулах: <span className="text-[#2a6f97] font-medium">{(tour.childPrice || tour.price) > 0 ? (tour.childPrice || tour.price).toLocaleString() + "₮" : "—"}</span>
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Хоног *</label>
                                    <input
                                        type="number"
                                        min={1}
                                        value={tour.days}
                                        onChange={(e) => updateField("days", parseInt(e.target.value) || 0)}
                                        className={baseInput(errors.days)}
                                    />
                                    {errText(errors.days)}
                                    <p className="text-xs text-[#2a6f97] mt-1">
                                        Карт дээр: <span className="text-[#2a6f97] font-medium">{tour.days > 0 ? `${tour.days} өдөр` : "—"}</span> · Шөнө: {Math.max(tour.days - 1, 0)} (автоматаар)
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Эхлэх огноо (карт) *</label>
                                    <input
                                        type="date"
                                        value={range.from}
                                        onChange={(e) => setRange({ ...range, from: e.target.value })}
                                        className={baseInput(errors.month)}
                                    />
                                    {errText(errors.month)}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1">Дуусах огноо (карт)</label>
                                    <input
                                        type="date"
                                        value={range.to}
                                        onChange={(e) => setRange({ ...range, to: e.target.value })}
                                        className={baseInput()}
                                    />
                                    <p className="text-xs text-[#2a6f97] mt-1">
                                        Харуулах: <span className="text-[#2a6f97] font-medium">{isoPartsToRange(range.from, range.to) || "—"}</span>
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#014f86] mb-1">Tag (тусгай шошго)</label>
                                <input
                                    type="text"
                                    value={tour.tag || ""}
                                    onChange={(e) => updateField("tag", e.target.value || null)}
                                    className={baseInput()}
                                    placeholder="Жишээ: Premium · Хит · Шинэ — эсвэл хоосон"
                                />
                            </div>
                        </div>

                        {/* 3. Images */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(3, "Зургууд", "Зураг сонгоод шахагдана (JPEG ~80%). Эхний зураг нүүр зураг болно.")}

                            {/* Drop zone */}
                            <div
                                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); processFiles(e.dataTransfer.files); }}
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                                    uploading
                                        ? "border-[#a8d4f0] bg-[#f0f8ff]"
                                        : "border-[#dbeaf5] bg-[#f7fbfd] hover:border-[#2a6f97] hover:bg-[#f0f8ff]"
                                }`}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    className="hidden"
                                    onChange={(e) => {
                                        if (e.target.files) processFiles(e.target.files);
                                        e.target.value = "";
                                    }}
                                />
                                <div className="text-3xl mb-2">{uploading ? "⏳" : "📷"}</div>
                                <p className="text-sm font-medium text-[#014f86]">
                                    {uploading ? "Шахаж байна..." : "Зураг сонгох эсвэл чирж тавина уу"}
                                </p>
                                <p className="text-xs text-[#2a6f97] mt-1">
                                    JPEG, PNG, WebP · Хамгийн ихдээ 5MB
                                </p>
                            </div>

                            {/* Image list */}
                            {tour.images.length > 0 && (
                                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {tour.images.map((img, index) => {
                                        const meta = imageMeta[index];
                                        return (
                                            <div
                                                key={index}
                                                className="flex items-start gap-3 p-3 border border-[#dbeaf5] rounded-xl bg-[#f7fbfd]"
                                            >
                                                <div className="flex-shrink-0 w-20 h-14 rounded-lg border border-[#dbeaf5] bg-white overflow-hidden">
                                                    {img.trim() !== "" && (
                                                        <div
                                                            className="w-full h-full bg-cover bg-center"
                                                            style={{ backgroundImage: `url(${img})` }}
                                                        />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    {meta ? (
                                                        <>
                                                            <p className="text-xs font-medium text-[#014f86] truncate">
                                                                {formatFileSize(meta.originalSize)} → {formatFileSize(meta.compressedSize)}
                                                            </p>
                                                            <p className="text-[10px] text-[#2a6f97]">
                                                                {Math.round((1 - meta.compressedSize / meta.originalSize) * 100)}% хэмнэлт · {meta.width}×{meta.height}
                                                            </p>
                                                        </>
                                                    ) : img.trim() !== "" ? (
                                                        <p className="text-xs text-[#2a6f97] truncate">{img}</p>
                                                    ) : (
                                                        <p className="text-xs text-gray-400 italic">Хоосон</p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => {
                                                        const newImages = tour.images.filter((_, i) => i !== index);
                                                        updateField("images", newImages.length > 0 ? newImages : [""]);
                                                        setImageMeta((prev) => prev.filter((_, i) => i !== index));
                                                    }}
                                                    className="flex-shrink-0 text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                                    title="Зураг устгах"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                            {errors.images && <p className="text-xs text-red-600 mt-2">{errors.images}</p>}
                        </div>

                        {/* 4. Departures */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(4, "Явах огноо ба суудал", "Огноо сонгоход гарчиг ба гараг автоматаар бичигдэнэ")}
                            {departures.map((dep, index) => (
                                <div key={index} className="mb-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_120px_auto] gap-2 items-start p-3 border border-[#dbeaf5] rounded-xl bg-[#f7fbfd]">
                                        <div>
                                            <label className="block text-xs font-medium text-[#2c7da0] mb-1">Огноо #{index + 1}</label>
                                            {dep.iso ? (
                                                <input
                                                    type="date"
                                                    value={dep.iso}
                                                    onChange={(e) => updateDeparture(index, { iso: e.target.value })}
                                                    className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]"
                                                />
                                            ) : (
                                                <input
                                                    type="date"
                                                    value=""
                                                    onChange={(e) => updateDeparture(index, { iso: e.target.value })}
                                                    className={`w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] ${dep.originalLabel ? "border-amber-300" : "border-[#dbeaf5]"}`}
                                                    placeholder={dep.originalLabel}
                                                    title={`Хуучин утга: ${dep.originalLabel} — шинэ огноо сонгоно уу`}
                                                />
                                            )}
                                            <p className="text-xs text-[#2a6f97] mt-1">
                                                {dep.iso
                                                    ? `${isoToDepartureLabel(dep.iso)} · ${isoToWeekday(dep.iso)}`
                                                    : dep.originalLabel
                                                        ? "Хуучин утга хадгалагдана — шинээр огноо сонговол шинэчлэгдэнэ"
                                                        : "Огноо сонгоно уу"}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[#2c7da0] mb-1">Суудал</label>
                                            <input
                                                type="number"
                                                min={0}
                                                value={dep.seats}
                                                onChange={(e) => updateDeparture(index, { seats: parseInt(e.target.value) || 0 })}
                                                className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]"
                                            />
                                        </div>
                                        <button
                                            onClick={() => removeDeparture(index)}
                                            className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2 mt-6"
                                            title="Огноо устгах"
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {errors.departures && errText(errors.departures)}
                            <button
                                onClick={addDeparture}
                                className="text-sm text-[#2a6f97] hover:text-[#014f86] font-medium mt-1"
                            >
                                + Огноо нэмэх
                            </button>
                            <p className="text-xs text-[#2a6f97] mt-2">
                                Захиалга хүлээн авах тусам суудалын тоо автоматжаар хасагдана.
                            </p>
                        </div>

                        {/* 5. Itinerary */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(5, "Аяллын хөтөлбөр", "Өдөр бүрийн хуваарийг rich text-ээр бичнэ үү")}
                            {tour.itinerary.map((day, dayIndex) => (
                                <div key={dayIndex} className="border border-[#dbeaf5] rounded-xl p-4 mb-4 bg-[#f7fbfd]">
                                    <div className="flex items-center justify-between mb-3 gap-3">
                                        <div className="flex-1 flex items-center gap-3">
                                            <input
                                                type="text"
                                                value={day.day}
                                                onChange={(e) => updateItinerary(dayIndex, "day", e.target.value)}
                                                className="px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] w-32 flex-shrink-0"
                                                placeholder="ӨДӨР-1"
                                            />
                                            <input
                                                type="text"
                                                value={day.title}
                                                onChange={(e) => updateItinerary(dayIndex, "title", e.target.value)}
                                                className="flex-1 px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]"
                                                placeholder="Өдрийн гарчиг — жишээ: Ирж очих, Тэрэлж"
                                            />
                                        </div>
                                        <button
                                            onClick={() => removeItineraryDay(dayIndex)}
                                            className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                            title="Өдөр устгах"
                                        >
                                            ×
                                        </button>
                                    </div>
                                    <ReactQuill
                                        value={day.content || ""}
                                        onChange={(value: string) => updateItinerary(dayIndex, "content", value)}
                                        placeholder="Энд өдрийн дэлгэрэнгүй хуваарийг бичнэ үү..."
                                        modules={{
                                            toolbar: [
                                                [{ 'header': [1, 2, 3, false] }],
                                                ['bold', 'italic', 'underline', 'strike'],
                                                [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                                                ['clean']
                                            ]
                                        }}
                                        theme="snow"
                                        className="bg-white text-[#014f86] [&_.ql-editor]:text-sm [&_.ql-editor]:min-h-[120px]"
                                    />
                                </div>
                            ))}
                            <button
                                onClick={addItineraryDay}
                                className="text-sm text-[#2a6f97] hover:text-[#014f86] font-medium"
                            >
                                + Өдөр нэмэх
                            </button>
                        </div>

                        {/* 6. Included */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(6, "Багтсан зүйлс", "Шинэ аялалд стандарт жагсаалт автоматаар сууна")}
                            {tour.included.map((item, index) => (
                                <div key={index} className="flex items-center gap-2 mb-2">
                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-[#e3f1fa] text-[#2a6f97] text-xs flex items-center justify-center">✓</span>
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) => updateIncluded(index, e.target.value)}
                                        className="flex-1 px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]"
                                        placeholder="Багтсан зүйл"
                                    />
                                    <button
                                        onClick={() => removeIncluded(index)}
                                        className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                        title="Устгах"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                            <div className="flex items-center gap-4 mt-2">
                                <button
                                    onClick={() => updateField("included", [...tour.included, ""])}
                                    className="text-sm text-[#2a6f97] hover:text-[#014f86] font-medium"
                                >
                                    + Нэмэх
                                </button>
                                <button
                                    onClick={resetIncludedDefaults}
                                    className="text-xs text-[#2c7da0] hover:text-[#2a6f97] underline"
                                >
                                    Стандарт жагсаалт руу буцаах
                                </button>
                            </div>
                        </div>

                        {/* 7. Additional Info */}
                        <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 shadow-sm">
                            {sectionHeader(7, "Нэмэлт мэдээлэл", "Эхлэх цаг, буудлах байршил гэх мэт")}
                            {tour.additionalInfo.map((info, index) => (
                                <div key={index} className="flex items-center gap-2 mb-2">
                                    <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-[#468faf]" />
                                    <input
                                        type="text"
                                        value={info}
                                        onChange={(e) => updateAdditionalInfo(index, e.target.value)}
                                        className="flex-1 px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]"
                                        placeholder="Нэмэлт мэдээлэл"
                                    />
                                    <button
                                        onClick={() => removeAdditionalInfo(index)}
                                        className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                        title="Устгах"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                            <button
                                onClick={resetAdditionalInfoDefaults}
                                className="text-xs text-[#2c7da0] hover:text-[#2a6f97] underline mt-2"
                            >
                                Стандарт жагсаалт руу буцаах
                            </button>
                            <div className="mt-3">
                                <button
                                    onClick={addAdditionalInfo}
                                    className="text-sm text-[#2a6f97] hover:text-[#014f86] font-medium"
                                >
                                    + Нэмэх
                                </button>
                            </div>
                        </div>

                        {/* Bottom Actions */}
                        <div className="sticky bottom-4 flex gap-3 justify-end pt-4">
                            <Link
                                href="/admin"
                                className="px-6 py-2.5 border border-[#dbeaf5] bg-white text-[#014f86] font-medium rounded-xl hover:bg-[#f2f8fc] transition-colors shadow-sm"
                            >
                                Болих
                            </Link>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-8 py-2.5 bg-[#014f86] text-white font-bold rounded-xl hover:bg-[#2a6f97] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                            >
                                {saving ? "Хадгалж байна..." : isNew ? "Аялал үүсгэх" : "Өөрчлөлт хадгалах"}
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="border-t border-[#dbeaf5] py-8 px-6 bg-white">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#2c7da0] tracking-wide">
                    <p>© 2026 Тулга Тур — admin panel</p>
                    <div className="flex items-center gap-6">
                        <a href="/" className="hover:text-[#014f86] transition-colors">Нүүр хуудас</a>
                        <a href="/tours" className="hover:text-[#014f86] transition-colors">Аялал</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
