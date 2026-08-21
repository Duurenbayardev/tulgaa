// components/Header.tsx
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

// Import images directly
import logoLight from "./logo_light.png";
import logoDark from "./logo_dark.png";

interface HeaderProps {
    currentPage?: "home" | "tours" | "faq" | "contact" | "support" | "admin";
}

export default function Header({ currentPage = "home" }: HeaderProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    // Handle scroll for header transparency - only on home page
    useEffect(() => {
        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            setIsScrolled(scrollPosition > 50);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Navigation items
    const navItems = [
        { name: "Нүүр", href: "/", key: "home" },
        { name: "Аялал", href: "/tours", key: "tours" },
        { name: "Холбоо барих", href: "/contact", key: "contact" },
        { name: "Тусламж", href: "/faq", key: "faq" },
    ];

    // Only use transparent header on home page
    const isHomePage = currentPage === "home";
    const shouldBeTransparent = isHomePage && !isScrolled;

    // Determine which logo to use
    const logoSrc = shouldBeTransparent ? logoLight : logoDark;

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${shouldBeTransparent
                ? "bg-transparent backdrop-blur-none border-transparent"
                : "bg-white/95 backdrop-blur-md border-[#e8eee8] shadow-sm"
                }`}
        >
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4 flex items-center justify-between">
                {/* Logo - Fixed height container */}
                <Link href="/" className="flex items-center group flex-shrink-0">
                    <div className="relative h-12 w-40 md:h-14 md:w-48 lg:h-16 lg:w-56">
                        <Image
                            src={logoSrc}
                            alt="TULGA TOUR"
                            fill
                            className="object-contain"
                            priority
                            sizes="(max-width: 768px) 160px, (max-width: 1024px) 192px, 224px"
                        />
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden lg:flex items-center gap-8 xl:gap-10 text-sm font-normal tracking-wide">
                    {navItems.map((item) => {
                        const isActive = currentPage === item.key;

                        let textColor = "text-[#3a4a3a] hover:text-[#1a4a1a]";
                        let borderColor = "border-transparent hover:border-[#1a4a1a]";
                        let activeBorder = "border-[#1a3a1a] text-[#1a4a1a]";

                        if (shouldBeTransparent) {
                            textColor = "text-white/80 hover:text-white";
                            borderColor = "border-transparent hover:border-white";
                            activeBorder = "border-white text-white";
                        }

                        return (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`transition-colors pb-1 border-b-2 ${isActive
                                    ? activeBorder
                                    : `${borderColor} ${textColor}`
                                    }`}
                            >
                                {item.name}
                            </Link>
                        );
                    })}
                </div>

                {/* Right side: Language & Mobile Toggle */}
                <div className="flex items-center gap-4">
                    <div
                        className={`hidden sm:flex items-center gap-2 text-sm font-normal px-3 py-1.5 rounded-full transition-colors duration-300 ${shouldBeTransparent
                            ? "text-white/80 bg-white/10 backdrop-blur-sm"
                            : "text-[#3a4a3a] bg-[#f5f8f5]"
                            }`}
                    >
                        <span
                            className={
                                shouldBeTransparent
                                    ? "text-white font-medium"
                                    : "text-[#1a3a1a] font-medium"
                            }
                        >
                            MN
                        </span>
                        <span
                            className={
                                shouldBeTransparent ? "text-white/40" : "text-[#8a9a8a]"
                            }
                        >
                            |
                        </span>
                        <span
                            className={`cursor-pointer transition-colors ${shouldBeTransparent
                                ? "hover:text-white"
                                : "hover:text-[#1a4a1a]"
                                }`}
                        >
                            EN
                        </span>
                    </div>
                    <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className={`lg:hidden transition-colors p-2 rounded-lg ${shouldBeTransparent
                            ? "text-white hover:bg-white/10"
                            : "text-[#1a2e1a] hover:bg-[#f5f8f5]"
                            }`}
                        aria-label="Toggle menu"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        </svg>
                    </button>
                </div>
            </nav>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div
                    className={`lg:hidden backdrop-blur-sm border-t py-4 px-6 shadow-lg transition-colors duration-300 ${shouldBeTransparent
                        ? "bg-black/30 border-white/10"
                        : "bg-white/98 border-[#e8eee8]"
                        }`}
                >
                    <div
                        className={`flex flex-col gap-2 text-sm font-normal ${shouldBeTransparent ? "text-white/90" : "text-[#3a4a3a]"
                            }`}
                    >
                        {navItems.map((item) => (
                            <Link
                                key={item.key}
                                href={item.href}
                                className={`transition-colors py-2 px-3 rounded-lg ${shouldBeTransparent
                                    ? "hover:text-white hover:bg-white/10"
                                    : "hover:text-[#1a4a1a] hover:bg-[#f5f8f5]"
                                    }`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {item.name}
                            </Link>
                        ))}
                        <div
                            className={`flex items-center gap-3 pt-3 mt-2 text-sm ${shouldBeTransparent
                                ? "border-t border-white/10"
                                : "border-t border-[#e8eee8]"
                                }`}
                        >
                            <span
                                className={
                                    shouldBeTransparent
                                        ? "text-white font-medium"
                                        : "text-[#1a3a1a] font-medium"
                                }
                            >
                                MN
                            </span>
                            <span
                                className={
                                    shouldBeTransparent ? "text-white/40" : "text-[#8a9a8a]"
                                }
                            >
                                |
                            </span>
                            <span
                                className={`cursor-pointer transition-colors ${shouldBeTransparent
                                    ? "hover:text-white"
                                    : "hover:text-[#1a4a1a]"
                                    }`}
                            >
                                EN
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}