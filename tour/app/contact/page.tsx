"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Header from "@/components/Header";
import { createContactMessage, fetchSiteSettings, isSupabaseConfigured } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";
import { DEFAULT_SITE_SETTINGS } from "@/lib/types";

export default function ContactPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        message: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

    useEffect(() => {
        if (isSupabaseConfigured) {
            fetchSiteSettings().then(setSettings);
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isSupabaseConfigured) {
            alert("Сервер тохируулагдаагүй байна. Админтай холбогдоно уу.");
            return;
        }
        setSubmitting(true);
        try {
            await createContactMessage(formData);
            alert("Зурвас амжилттай илгээгдлээ!");
            setFormData({ name: "", phone: "", email: "", message: "" });
        } catch (err) {
            alert(`Зурвас илгээхэд алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    return (
        <div className="min-h-screen bg-[#f2f8fc] font-sans antialiased">
            {/* Fixed Header */}
            <Header currentPage="contact" />

            {/* Main Content */}
            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    {/* Page Header */}
                    <div className="mb-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-1 h-8 bg-[#014f86] rounded-full" />
                            <h1 className="text-3xl sm:text-4xl font-medium text-[#014f86] tracking-wide">Холбоо барих</h1>
                        </div>
                        <p className="text-sm font-normal text-[#2c7da0] mt-2 max-w-2xl ml-4">
                            Асуулт, санал хүсэлтээ илгээгээрэй. Бид баяртайгаар хариулна.
                        </p>
                    </div>

                    {/* Contact Info Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                        <div className="bg-white rounded-2xl p-5 border border-[#dbeaf5] hover:border-[#014f86] hover:shadow-[0_4px_16px_rgba(1,79,134,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e3f1fa] group-hover:bg-[#014f86] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#2a6f97] tracking-wide uppercase">Утас</p>
                                    <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="text-sm font-medium text-[#014f86] hover:text-[#2a6f97] transition-colors">
                                        {settings.phone}
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#dbeaf5] hover:border-[#014f86] hover:shadow-[0_4px_16px_rgba(1,79,134,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e3f1fa] group-hover:bg-[#014f86] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#2a6f97] tracking-wide uppercase">И-мэйл</p>
                                    <a href={`mailto:${settings.email}`} className="text-sm font-medium text-[#014f86] hover:text-[#2a6f97] transition-colors">
                                        {settings.email}
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#dbeaf5] hover:border-[#014f86] hover:shadow-[0_4px_16px_rgba(1,79,134,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e3f1fa] group-hover:bg-[#014f86] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#2a6f97] tracking-wide uppercase">Хаяг</p>
                                    <p className="text-sm font-medium text-[#014f86] leading-tight">
                                        {settings.address}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#dbeaf5] hover:border-[#014f86] hover:shadow-[0_4px_16px_rgba(1,79,134,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e3f1fa] group-hover:bg-[#014f86] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#2a6f97] tracking-wide uppercase">Цагийн хуваарь</p>
                                    <p className="text-sm font-medium text-[#014f86]">{settings.workingHours}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Social Links */}
                    <div className="flex flex-col items-center gap-3 mb-12">
                        <span className="text-[10px] font-medium text-[#2a6f97] tracking-[0.2em] uppercase border-b border-[#dbeaf5] pb-2">Биднийг дагаарай</span>
                        <div className="flex items-center gap-4">
                            <a
                                href={settings.facebook || "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Facebook"
                                className="group w-11 h-11 rounded-full bg-[#e3f1fa] hover:bg-[#014f86] flex items-center justify-center transition-colors duration-300"
                            >
                                <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                                </svg>
                            </a>
                            <a
                                href={settings.instagram || "#"}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Instagram"
                                className="group w-11 h-11 rounded-full bg-[#e3f1fa] hover:bg-[#014f86] flex items-center justify-center transition-colors duration-300"
                            >
                                <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98C.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zm0 10.162a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                                </svg>
                            </a>
                            {settings.tiktok && (
                                <a
                                    href={settings.tiktok}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="TikTok"
                                    className="group w-11 h-11 rounded-full bg-[#e3f1fa] hover:bg-[#014f86] flex items-center justify-center transition-colors duration-300"
                                >
                                    <svg className="w-5 h-5 text-[#014f86] group-hover:text-white transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 0010.86 4.48V13.2a8.16 8.16 0 005.58 2.17v-3.44a4.85 4.85 0 01-2-.38v.14z" />
                                    </svg>
                                </a>
                            )}
                        </div>
                    </div>
                    {/* Contact Form */}
                    <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 sm:p-8 max-w-3xl shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-1 h-6 bg-[#014f86] rounded-full" />
                            <h2 className="text-xl font-medium text-[#014f86] tracking-wide">Зурвас илгээх</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1.5">
                                        Нэр <span className="text-[#2a6f97]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Таны нэр"
                                        required
                                        className="w-full px-4 py-2.5 text-sm text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-[#f7fbfd]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#014f86] mb-1.5">Утас</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="9911xxxx"
                                        className="w-full px-4 py-2.5 text-sm text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-[#f7fbfd]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#014f86] mb-1.5">И-мэйл</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    className="w-full px-4 py-2.5 text-sm text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-[#f7fbfd]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#014f86] mb-1.5">
                                    Зурвас <span className="text-[#2a6f97]">*</span>
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Бидэнд юу хэлэхийг хүсэж байна вэ?"
                                    rows={5}
                                    required
                                    className="w-full px-4 py-2.5 text-sm text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-[#f7fbfd] resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className={`w-full sm:w-auto px-10 py-3 text-white text-sm font-medium rounded-xl transition-all shadow-sm hover:shadow-md tracking-wide hover:scale-[1.02] ${submitting ? "bg-[#89c2d9] cursor-wait" : "bg-[#014f86] hover:bg-[#2a6f97]"}`}
                            >
                                {submitting ? "Илгээж байна..." : "Илгээх"}
                            </button>
                        </form>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#dbeaf5] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#2c7da0] tracking-wide">
                    <p>© 2026 Тулга Тоур — curated travel experiences</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="hover:text-[#014f86] transition-colors">Нууцлал</a>
                        <a href="#" className="hover:text-[#014f86] transition-colors">Нөхцөл</a>
                        <a href="#" className="hover:text-[#014f86] transition-colors">Холбоо барих</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}