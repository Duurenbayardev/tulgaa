// app/admin/edit/[id]/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { allTours } from "../../../data/tours";
import type { Tour } from "../../../data/tours";

export default function EditTourPage() {
    const params = useParams();
    const router = useRouter();
    const tourId = parseInt(params.id as string);
    const isNew = tourId === 0;

    const [tour, setTour] = useState<Tour | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Load tour data
    useEffect(() => {
        if (isNew) {
            const emptyTour: Tour = {
                id: 0,
                destination: "",
                title: "",
                date: "",
                price: 0,
                priceDisplay: "",
                days: 0,
                daysDisplay: "",
                nights: 0,
                tag: null,
                type: "Дотоод аялал",
                bgGradient: "from-[#e8f4e8] to-[#c8dcc8]",
                month: "",
                country: "",
                description: "",
                location: "",
                rating: 4.5,
                reviews: 0,
                images: [""],
                departureDates: [{ date: "", seats: 0, day: "" }],
                itinerary: [{ day: "ӨДӨР-1", title: "", items: [{ time: "", desc: "", detail: "" }] }],
                included: [""],
                additionalInfo: [""],
            };
            setTour(emptyTour);
            setLoading(false);
        } else {
            const found = allTours.find(t => t.id === tourId);
            if (found) {
                setTour(JSON.parse(JSON.stringify(found)));
            }
            setLoading(false);
        }
    }, [tourId, isNew]);

    const updateField = <K extends keyof Tour>(field: K, value: Tour[K]) => {
        if (tour) {
            setTour({ ...tour, [field]: value });
        }
    };

    const updateDepartureDate = (index: number, field: keyof Tour["departureDates"][0], value: string | number) => {
        if (tour) {
            const newDates = [...tour.departureDates];
            newDates[index] = { ...newDates[index], [field]: value };
            setTour({ ...tour, departureDates: newDates });
        }
    };

    const addDepartureDate = () => {
        if (tour) {
            setTour({
                ...tour,
                departureDates: [...tour.departureDates, { date: "", seats: 0, day: "" }]
            });
        }
    };

    const removeDepartureDate = (index: number) => {
        if (tour && tour.departureDates.length > 1) {
            setTour({
                ...tour,
                departureDates: tour.departureDates.filter((_, i) => i !== index)
            });
        }
    };

    const updateItinerary = (index: number, field: keyof Tour["itinerary"][0], value: string) => {
        if (tour) {
            const newItinerary = [...tour.itinerary];
            newItinerary[index] = { ...newItinerary[index], [field]: value };
            setTour({ ...tour, itinerary: newItinerary });
        }
    };

    const updateItineraryItem = (dayIndex: number, itemIndex: number, field: keyof Tour["itinerary"][0]["items"][0], value: string) => {
        if (tour) {
            const newItinerary = [...tour.itinerary];
            const newItems = [...newItinerary[dayIndex].items];
            newItems[itemIndex] = { ...newItems[itemIndex], [field]: value };
            newItinerary[dayIndex] = { ...newItinerary[dayIndex], items: newItems };
            setTour({ ...tour, itinerary: newItinerary });
        }
    };

    const addItineraryDay = () => {
        if (tour) {
            setTour({
                ...tour,
                itinerary: [
                    ...tour.itinerary,
                    { day: `ӨДӨР-${tour.itinerary.length + 1}`, title: "", items: [{ time: "", desc: "", detail: "" }] }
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

    const addItineraryItem = (dayIndex: number) => {
        if (tour) {
            const newItinerary = [...tour.itinerary];
            newItinerary[dayIndex].items.push({ time: "", desc: "", detail: "" });
            setTour({ ...tour, itinerary: newItinerary });
        }
    };

    const removeItineraryItem = (dayIndex: number, itemIndex: number) => {
        if (tour && tour.itinerary[dayIndex].items.length > 1) {
            const newItinerary = [...tour.itinerary];
            newItinerary[dayIndex].items = newItinerary[dayIndex].items.filter((_, i) => i !== itemIndex);
            setTour({ ...tour, itinerary: newItinerary });
        }
    };

    const updateIncluded = (index: number, value: string) => {
        if (tour) {
            const newIncluded = [...tour.included];
            newIncluded[index] = value;
            setTour({ ...tour, included: newIncluded });
        }
    };

    const addIncluded = () => {
        if (tour) {
            setTour({ ...tour, included: [...tour.included, ""] });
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

    const handleSave = () => {
        if (!tour) return;
        setSaving(true);

        const toSave = { ...tour };
        if (!toSave.priceDisplay && toSave.price) {
            toSave.priceDisplay = toSave.price.toLocaleString() + "₮";
        }
        if (!toSave.daysDisplay && toSave.days) {
            toSave.daysDisplay = toSave.days + " өдөр";
        }

        console.log("Saving tour:", toSave);

        setTimeout(() => {
            setSaving(false);
            router.push("/admin");
        }, 500);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#f5f8f5]">
                <Header currentPage="admin" />
                <div className="pt-20 flex items-center justify-center h-64">
                    <div className="text-[#5a6a5a]">Уншиж байна...</div>
                </div>
            </div>
        );
    }

    if (!tour) {
        return (
            <div className="min-h-screen bg-[#f5f8f5]">
                <Header currentPage="admin" />
                <div className="pt-20 max-w-7xl mx-auto px-4 py-8">
                    <div className="bg-white rounded-2xl border border-[#e8eee8] p-12 text-center">
                        <h2 className="text-xl font-medium text-[#1a2e1a]">Аялал олдсонгүй</h2>
                        <Link href="/admin" className="mt-4 inline-block text-[#2a5a2a] hover:underline">
                            Буцах
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            <Header currentPage="admin" />

            <main className="pt-20">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <Link href="/admin" className="text-sm text-[#5a6a5a] hover:text-[#1a3a1a] transition-colors flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                                Буцах
                            </Link>
                            <h1 className="text-2xl font-medium text-[#1a2e1a] mt-2">
                                {isNew ? "Шинэ аялал нэмэх" : "Аялал засах"}
                            </h1>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin"
                                className="px-5 py-2.5 border border-[#e8eee8] text-[#1a2e1a] font-medium rounded-xl hover:bg-[#f5f8f5] transition-colors"
                            >
                                Болих
                            </Link>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-6 py-2.5 bg-[#1a3a1a] text-white font-bold rounded-xl hover:bg-[#2a4a2a] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {saving ? "Хадгалж байна..." : "Хадгалах"}
                            </button>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="space-y-6">
                        {/* Basic Info */}
                        <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 shadow-sm">
                            <h2 className="text-sm font-medium text-[#1a2e1a] mb-4">Үндсэн мэдээлэл</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Гарчиг</label>
                                    <input
                                        type="text"
                                        value={tour.title}
                                        onChange={(e) => updateField("title", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Аяллын нэр"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Газрын нэр</label>
                                    <input
                                        type="text"
                                        value={tour.destination}
                                        onChange={(e) => updateField("destination", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Байршил"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Улс</label>
                                    <input
                                        type="text"
                                        value={tour.country}
                                        onChange={(e) => updateField("country", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Хот/Бүс</label>
                                    <input
                                        type="text"
                                        value={tour.location}
                                        onChange={(e) => updateField("location", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Сар</label>
                                    <input
                                        type="text"
                                        value={tour.month}
                                        onChange={(e) => updateField("month", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Жишээ: Есдүгээр сар"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Үнэ (тоогоор)</label>
                                    <input
                                        type="number"
                                        value={tour.price}
                                        onChange={(e) => updateField("price", parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Үнэ (харуулах)</label>
                                    <input
                                        type="text"
                                        value={tour.priceDisplay}
                                        onChange={(e) => updateField("priceDisplay", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="6,590,000₮"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Хоног</label>
                                    <input
                                        type="number"
                                        value={tour.days}
                                        onChange={(e) => updateField("days", parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Хоног (харуулах)</label>
                                    <input
                                        type="text"
                                        value={tour.daysDisplay}
                                        onChange={(e) => updateField("daysDisplay", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="8 өдөр"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Шөнө</label>
                                    <input
                                        type="number"
                                        value={tour.nights}
                                        onChange={(e) => updateField("nights", parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Төрөл</label>
                                    <select
                                        value={tour.type}
                                        onChange={(e) => updateField("type", e.target.value)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    >
                                        <option value="Дотоод аялал">Дотоод аялал</option>
                                        <option value="Гадаад аялал">Гадаад аялал</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Tag</label>
                                    <input
                                        type="text"
                                        value={tour.tag || ""}
                                        onChange={(e) => updateField("tag", e.target.value || null)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Premium эсвэл хоосон"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Тайлбар</label>
                                <textarea
                                    value={tour.description}
                                    onChange={(e) => updateField("description", e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a] resize-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Үнэлгээ</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        value={tour.rating}
                                        onChange={(e) => updateField("rating", parseFloat(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Сэтгэгдлийн тоо</label>
                                    <input
                                        type="number"
                                        value={tour.reviews}
                                        onChange={(e) => updateField("reviews", parseInt(e.target.value) || 0)}
                                        className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-[#1a2e1a] mb-1">Зураг (URL)</label>
                                <input
                                    type="text"
                                    value={tour.images[0] || ""}
                                    onChange={(e) => updateField("images", [e.target.value])}
                                    className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                    placeholder="Зургийн URL"
                                />
                            </div>
                        </div>

                        {/* Departure Dates */}
                        <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-medium text-[#1a2e1a]">Явах огноонууд</h2>
                                <button
                                    onClick={addDepartureDate}
                                    className="text-sm text-[#2a5a2a] hover:text-[#1a3a1a] font-medium"
                                >
                                    + Нэмэх
                                </button>
                            </div>
                            {tour.departureDates.map((date, index) => (
                                <div key={index} className="grid grid-cols-3 gap-2 mb-2 p-3 border border-[#e8eee8] rounded-xl">
                                    <input
                                        type="text"
                                        value={date.date}
                                        onChange={(e) => updateDepartureDate(index, "date", e.target.value)}
                                        className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Огноо"
                                    />
                                    <input
                                        type="text"
                                        value={date.day}
                                        onChange={(e) => updateDepartureDate(index, "day", e.target.value)}
                                        className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Өдөр"
                                    />
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            value={date.seats}
                                            onChange={(e) => updateDepartureDate(index, "seats", parseInt(e.target.value) || 0)}
                                            className="flex-1 px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                            placeholder="Суудал"
                                        />
                                        <button
                                            onClick={() => removeDepartureDate(index)}
                                            className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Itinerary */}
                        <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-medium text-[#1a2e1a]">Хөтөлбөр</h2>
                                <button
                                    onClick={addItineraryDay}
                                    className="text-sm text-[#2a5a2a] hover:text-[#1a3a1a] font-medium"
                                >
                                    + Өдөр нэмэх
                                </button>
                            </div>
                            {tour.itinerary.map((day, dayIndex) => (
                                <div key={dayIndex} className="border border-[#e8eee8] rounded-xl p-4 mb-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="grid grid-cols-2 gap-3 flex-1">
                                            <input
                                                type="text"
                                                value={day.day}
                                                onChange={(e) => updateItinerary(dayIndex, "day", e.target.value)}
                                                className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                                placeholder="ӨДӨР-1"
                                            />
                                            <input
                                                type="text"
                                                value={day.title}
                                                onChange={(e) => updateItinerary(dayIndex, "title", e.target.value)}
                                                className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                                placeholder="Гарчиг"
                                            />
                                        </div>
                                        <button
                                            onClick={() => removeItineraryDay(dayIndex)}
                                            className="ml-3 text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                        >
                                            ×
                                        </button>
                                    </div>

                                    {day.items.map((item, itemIndex) => (
                                        <div key={itemIndex} className="grid grid-cols-3 gap-2 mb-2 p-3 bg-[#f8faf8] rounded-lg">
                                            <input
                                                type="text"
                                                value={item.time}
                                                onChange={(e) => updateItineraryItem(dayIndex, itemIndex, "time", e.target.value)}
                                                className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                                placeholder="Цаг"
                                            />
                                            <input
                                                type="text"
                                                value={item.desc}
                                                onChange={(e) => updateItineraryItem(dayIndex, itemIndex, "desc", e.target.value)}
                                                className="px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                                placeholder="Тайлбар"
                                            />
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    value={item.detail || ""}
                                                    onChange={(e) => updateItineraryItem(dayIndex, itemIndex, "detail", e.target.value)}
                                                    className="flex-1 px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                                    placeholder="Дэлгэрэнгүй"
                                                />
                                                <button
                                                    onClick={() => removeItineraryItem(dayIndex, itemIndex)}
                                                    className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => addItineraryItem(dayIndex)}
                                        className="text-sm text-[#2a5a2a] hover:text-[#1a3a1a] font-medium mt-2"
                                    >
                                        + Зүйл нэмэх
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Included */}
                        <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-medium text-[#1a2e1a]">Багтсан зүйлс</h2>
                                <button
                                    onClick={addIncluded}
                                    className="text-sm text-[#2a5a2a] hover:text-[#1a3a1a] font-medium"
                                >
                                    + Нэмэх
                                </button>
                            </div>
                            {tour.included.map((item, index) => (
                                <div key={index} className="flex items-center gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={item}
                                        onChange={(e) => updateIncluded(index, e.target.value)}
                                        className="flex-1 px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Багтсан зүйл"
                                    />
                                    <button
                                        onClick={() => removeIncluded(index)}
                                        className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Additional Info */}
                        <div className="bg-white rounded-2xl border border-[#e8eee8] p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-sm font-medium text-[#1a2e1a]">Нэмэлт мэдээлэл</h2>
                                <button
                                    onClick={addAdditionalInfo}
                                    className="text-sm text-[#2a5a2a] hover:text-[#1a3a1a] font-medium"
                                >
                                    + Нэмэх
                                </button>
                            </div>
                            {tour.additionalInfo.map((info, index) => (
                                <div key={index} className="flex items-center gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={info}
                                        onChange={(e) => updateAdditionalInfo(index, e.target.value)}
                                        className="flex-1 px-3 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a]"
                                        placeholder="Нэмэлт мэдээлэл"
                                    />
                                    <button
                                        onClick={() => removeAdditionalInfo(index)}
                                        className="text-[#e74c3c] hover:text-[#c0392b] text-lg font-medium px-2"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Bottom Actions */}
                        <div className="flex gap-3 justify-end pt-4 border-t border-[#e8eee8]">
                            <Link
                                href="/admin"
                                className="px-6 py-2.5 border border-[#e8eee8] text-[#1a2e1a] font-medium rounded-xl hover:bg-[#f5f8f5] transition-colors"
                            >
                                Болих
                            </Link>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-8 py-2.5 bg-[#1a3a1a] text-white font-bold rounded-xl hover:bg-[#2a4a2a] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {saving ? "Хадгалж байна..." : "Хадгалах"}
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="border-t border-[#e8eee8] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#5a6a5a] tracking-wide">
                    <p>© 2026 Тулга Тур — admin panel</p>
                    <div className="flex items-center gap-6">
                        <a href="/" className="hover:text-[#1a4a1a] transition-colors">Нүүр хуудас</a>
                        <a href="/tours" className="hover:text-[#1a4a1a] transition-colors">Аялал</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}