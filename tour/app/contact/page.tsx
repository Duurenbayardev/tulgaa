"use client";

import { useState } from "react";
import Image from "next/image";
import Header from "@/components/Header";

export default function ContactPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        message: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Form submitted:", formData);
        alert("Зурвас амжилттай илгээгдлээ!");
        setFormData({ name: "", phone: "", email: "", message: "" });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            {/* Fixed Header */}
            <Header currentPage="contact" />

            {/* Main Content */}
            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    {/* Page Header */}
                    <div className="mb-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-1 h-8 bg-[#1a3a1a] rounded-full" />
                            <h1 className="text-3xl sm:text-4xl font-medium text-[#1a2e1a] tracking-wide">Холбоо барих</h1>
                        </div>
                        <p className="text-sm font-normal text-[#5a6a5a] mt-2 max-w-2xl ml-4">
                            Асуулт, санал хүсэлтээ илгээгээрэй. Бид баяртайгаар хариулна.
                        </p>
                    </div>

                    {/* Contact Info Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
                        <div className="bg-white rounded-2xl p-5 border border-[#e0ece0] hover:border-[#1a3a1a] hover:shadow-[0_4px_16px_rgba(26,58,26,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e8f0e8] group-hover:bg-[#1a3a1a] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#1a3a1a] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#8a9a8a] tracking-wide uppercase">Утас</p>
                                    <a href="tel:+97675707779" className="text-sm font-medium text-[#1a2e1a] hover:text-[#2a5a2a] transition-colors">
                                        (+976) 75707779
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#e0ece0] hover:border-[#1a3a1a] hover:shadow-[0_4px_16px_rgba(26,58,26,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e8f0e8] group-hover:bg-[#1a3a1a] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#1a3a1a] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#8a9a8a] tracking-wide uppercase">И-мэйл</p>
                                    <a href="mailto:info@mongolayalal.mn" className="text-sm font-medium text-[#1a2e1a] hover:text-[#2a5a2a] transition-colors">
                                        info@mongolayalal.mn
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#e0ece0] hover:border-[#1a3a1a] hover:shadow-[0_4px_16px_rgba(26,58,26,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e8f0e8] group-hover:bg-[#1a3a1a] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#1a3a1a] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#8a9a8a] tracking-wide uppercase">Хаяг</p>
                                    <p className="text-sm font-medium text-[#1a2e1a] leading-tight">
                                        Улаанбаатар хот, Сүхбаатар дүүрэг,<br />
                                        11-р хороо, PRO-One оффис 1505 тоот
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-5 border border-[#e0ece0] hover:border-[#1a3a1a] hover:shadow-[0_4px_16px_rgba(26,58,26,0.08)] transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-full bg-[#e8f0e8] group-hover:bg-[#1a3a1a] transition-colors duration-300 flex items-center justify-center flex-shrink-0">
                                    <svg className="w-5 h-5 text-[#1a3a1a] group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-[#8a9a8a] tracking-wide uppercase">Цагийн хуваарь</p>
                                    <p className="text-sm font-medium text-[#1a2e1a]">Да-Ба 08:00–18:00</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="bg-white rounded-2xl border border-[#e0ece0] p-6 sm:p-8 max-w-3xl shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-1 h-6 bg-[#1a3a1a] rounded-full" />
                            <h2 className="text-xl font-medium text-[#1a2e1a] tracking-wide">Зурвас илгээх</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1.5">
                                        Нэр <span className="text-[#2a5a2a]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Таны нэр"
                                        required
                                        className="w-full px-4 py-2.5 text-sm text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e0ece0] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-[#fafcfa]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-[#1a2e1a] mb-1.5">Утас</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="9911xxxx"
                                        className="w-full px-4 py-2.5 text-sm text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e0ece0] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-[#fafcfa]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#1a2e1a] mb-1.5">И-мэйл</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    className="w-full px-4 py-2.5 text-sm text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e0ece0] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-[#fafcfa]"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-[#1a2e1a] mb-1.5">
                                    Зурвас <span className="text-[#2a5a2a]">*</span>
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Бидэнд юу хэлэхийг хүсэж байна вэ?"
                                    rows={5}
                                    required
                                    className="w-full px-4 py-2.5 text-sm text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e0ece0] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-[#fafcfa] resize-none"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full sm:w-auto px-10 py-3 bg-[#1a3a1a] text-white text-sm font-medium rounded-xl hover:bg-[#2a4a2a] transition-all shadow-sm hover:shadow-md tracking-wide hover:scale-[1.02]"
                            >
                                Илгээх
                            </button>
                        </form>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-[#e0ece0] py-8 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-[#5a6a5a] tracking-wide">
                    <p>© 2026 Монгол Аялал — curated travel experiences</p>
                    <div className="flex items-center gap-6">
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Нууцлал</a>
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Нөхцөл</a>
                        <a href="#" className="hover:text-[#1a4a1a] transition-colors">Холбоо барих</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}