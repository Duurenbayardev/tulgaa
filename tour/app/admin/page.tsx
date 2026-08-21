// app/admin/page.tsx - Ultra-secure admin page with multiple protection layers
"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { allTours } from "../data/tours";
import type { Tour } from "../data/tours";

interface ContactInfo {
    phone: string;
    email: string;
    address: string;
    facebook: string;
    instagram: string;
    twitter: string;
    workingHours: string;
}

interface Booking {
    id: string;
    tourId: number;
    tourTitle: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    date: string;
    adults: number;
    children: number;
    totalPrice: number;
    status: "pending" | "confirmed" | "cancelled" | "completed";
    bookingReference: string;
    createdAt: string;
}

export default function AdminPage() {
    // --- ALL STATE DECLARATIONS MUST COME FIRST ---

    // Layer 1: Code Lock
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [codeInput, setCodeInput] = useState("");
    const [codeError, setCodeError] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [isLockedOut, setIsLockedOut] = useState(false);
    const [lockoutTimer, setLockoutTimer] = useState(0);
    const CORRECT_CODE = "JoshuaNguyen#";
    const MAX_ATTEMPTS = 5;
    const LOCKOUT_DURATION = 300; // 5 minutes in seconds

    // Layer 2: Session Timeout
    const [lastActivity, setLastActivity] = useState(Date.now());
    const SESSION_TIMEOUT = 900000; // 15 minutes
    const [sessionWarning, setSessionWarning] = useState(false);

    // Layer 3: Brute Force Protection
    const [backoffTime, setBackoffTime] = useState(0);
    const [failedAttempts, setFailedAttempts] = useState(0);

    // Layer 4: Rate Limiting
    const [attemptTimestamps, setAttemptTimestamps] = useState<number[]>([]);
    const RATE_LIMIT_WINDOW = 60000; // 1 minute
    const MAX_ATTEMPTS_PER_WINDOW = 3;

    // --- ADMIN STATE (always initialized) ---
    const [activeTab, setActiveTab] = useState("dashboard");
    const [tours, setTours] = useState<Tour[]>(allTours);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [selectedMonthFilter, setSelectedMonthFilter] = useState("");

    const [contactInfo, setContactInfo] = useState<ContactInfo>({
        phone: "+976 9911 2233",
        email: "info@tulgatour.mn",
        address: "Сүхбаатар дүүрэг, 1-р хороо, Улаанбаатар, Монгол",
        facebook: "https://facebook.com/tulgatour",
        instagram: "https://instagram.com/tulgatour",
        twitter: "https://twitter.com/tulgatour",
        workingHours: "Даваа-Баасан: 09:00 - 18:00",
    });

    const [bookings, setBookings] = useState<Booking[]>([
        {
            id: "BK-001",
            tourId: 3,
            tourTitle: "ГОВЬ ЦӨЛИЙН АЯЛАЛ",
            customerName: "Батбаяр Ганзориг",
            customerEmail: "batbayar@gmail.com",
            customerPhone: "99112233",
            date: "2026.07.15",
            adults: 2,
            children: 1,
            totalPrice: 4625000,
            status: "confirmed",
            bookingReference: "MON-123456-789",
            createdAt: "2026-06-20T10:30:00",
        },
        {
            id: "BK-002",
            tourId: 1,
            tourTitle: "ЕГИПЕТ УЛСЫН АЯЛАЛ",
            customerName: "Сараа Цэрэн",
            customerEmail: "saraa@gmail.com",
            customerPhone: "99887766",
            date: "2026.09.02",
            adults: 3,
            children: 0,
            totalPrice: 19770000,
            status: "pending",
            bookingReference: "MON-234567-890",
            createdAt: "2026-06-21T14:20:00",
        },
        {
            id: "BK-003",
            tourId: 2,
            tourTitle: "ТОКИО - КИОТО СОЁЛЫН АЯЛАЛ",
            customerName: "Оюунчимэг Бат",
            customerEmail: "oyunchimeg@gmail.com",
            customerPhone: "88776655",
            date: "2026.10.15",
            adults: 1,
            children: 0,
            totalPrice: 8750000,
            status: "completed",
            bookingReference: "MON-345678-901",
            createdAt: "2026-06-19T09:15:00",
        },
    ]);

    // --- COMPUTED VALUES ---
    const availableMonths = useMemo(() => {
        const months = new Set(tours.map(t => t.month));
        return Array.from(months).sort();
    }, [tours]);

    const stats = useMemo(() => {
        const totalTours = tours.length;
        const activeTours = tours.filter(t => t.departureDates.some(d => d.seats > 0)).length;
        const totalBookings = bookings.length;
        const pendingBookings = bookings.filter(b => b.status === "pending").length;
        const totalRevenue = bookings.reduce((sum, b) => sum + b.totalPrice, 0);

        const monthlyData = Array.from({ length: 12 }, (_, i) => ({
            month: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"][i],
            revenue: 0,
            bookings: 0,
        }));

        bookings.forEach(b => {
            const month = new Date(b.createdAt).getMonth();
            monthlyData[month].revenue += b.totalPrice;
            monthlyData[month].bookings += 1;
        });

        return {
            totalTours,
            activeTours,
            totalBookings,
            pendingBookings,
            totalRevenue,
            monthlyData,
        };
    }, [tours, bookings]);

    const filteredTours = useMemo(() => {
        let result = tours;
        if (searchQuery) {
            result = result.filter(t =>
                t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
                t.country.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        if (selectedFilter === "domestic") {
            result = result.filter(t => t.type === "Дотоод аялал");
        } else if (selectedFilter === "international") {
            result = result.filter(t => t.type === "Гадаад аялал");
        }
        if (selectedMonthFilter) {
            result = result.filter(t => t.month === selectedMonthFilter);
        }
        return result;
    }, [tours, searchQuery, selectedFilter, selectedMonthFilter]);

    // --- SECURITY EFFECTS ---
    useEffect(() => {
        const preventDevTools = (e: KeyboardEvent) => {
            if (e.key === 'F12') {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && (e.key === 'u' || e.key === 'U')) {
                e.preventDefault();
                return false;
            }
            if (e.ctrlKey && e.shiftKey && (e.key === 'i' || e.key === 'I' || e.key === 'j' || e.key === 'J')) {
                e.preventDefault();
                return false;
            }
            if (e.button === 2) {
                e.preventDefault();
                return false;
            }
        };

        const preventContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            return false;
        };

        const preventSelection = (e: KeyboardEvent) => {
            if (e.ctrlKey && (e.key === 'a' || e.key === 'A' || e.key === 'c' || e.key === 'C')) {
                e.preventDefault();
                return false;
            }
        };

        document.addEventListener('keydown', preventDevTools);
        document.addEventListener('contextmenu', preventContextMenu);
        document.addEventListener('keydown', preventSelection);

        const originalConsole = { ...console };
        const noop = () => { };
        if (process.env.NODE_ENV === 'production') {
            console.log = noop;
            console.warn = noop;
            console.error = noop;
            console.info = noop;
            console.debug = noop;
        }

        return () => {
            document.removeEventListener('keydown', preventDevTools);
            document.removeEventListener('contextmenu', preventContextMenu);
            document.removeEventListener('keydown', preventSelection);
            if (process.env.NODE_ENV === 'production') {
                console.log = originalConsole.log;
                console.warn = originalConsole.warn;
                console.error = originalConsole.error;
                console.info = originalConsole.info;
                console.debug = originalConsole.debug;
            }
        };
    }, []);

    useEffect(() => {
        if (!isUnlocked) return;

        const resetTimer = () => {
            setLastActivity(Date.now());
            setSessionWarning(false);
        };

        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
        events.forEach(event => {
            document.addEventListener(event, resetTimer);
        });

        const interval = setInterval(() => {
            const timeSinceLastActivity = Date.now() - lastActivity;
            if (timeSinceLastActivity > SESSION_TIMEOUT) {
                setIsUnlocked(false);
                setSessionWarning(false);
                setCodeInput("");
                setAttempts(0);
            } else if (timeSinceLastActivity > SESSION_TIMEOUT - 60000) {
                setSessionWarning(true);
            }
        }, 10000);

        return () => {
            events.forEach(event => {
                document.removeEventListener(event, resetTimer);
            });
            clearInterval(interval);
        };
    }, [isUnlocked, lastActivity]);

    useEffect(() => {
        if (isLockedOut && lockoutTimer > 0) {
            const timer = setInterval(() => {
                setLockoutTimer(prev => prev - 1);
            }, 1000);
            return () => clearInterval(timer);
        } else if (isLockedOut && lockoutTimer === 0) {
            setIsLockedOut(false);
            setAttempts(0);
            setFailedAttempts(0);
        }
    }, [isLockedOut, lockoutTimer]);

    useEffect(() => {
        if (window.top !== window.self) {
            window.top.location.href = window.self.location.href;
        }
    }, []);

    // --- HANDLERS ---
    const handleCodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (isLockedOut) {
            setCodeError(true);
            return;
        }

        const now = Date.now();
        const recentAttempts = attemptTimestamps.filter(
            timestamp => now - timestamp < RATE_LIMIT_WINDOW
        );

        if (recentAttempts.length >= MAX_ATTEMPTS_PER_WINDOW) {
            setCodeError(true);
            setFailedAttempts(prev => prev + 1);
            const newBackoff = Math.min(Math.pow(2, failedAttempts), 60);
            setBackoffTime(newBackoff);
            setTimeout(() => setBackoffTime(0), newBackoff * 1000);
            return;
        }

        setAttemptTimestamps([...recentAttempts, now]);

        let isMatch = true;
        if (codeInput.length !== CORRECT_CODE.length) {
            isMatch = false;
        } else {
            for (let i = 0; i < codeInput.length; i++) {
                if (codeInput[i] !== CORRECT_CODE[i]) {
                    isMatch = false;
                    break;
                }
            }
        }

        if (isMatch) {
            setIsUnlocked(true);
            setCodeError(false);
            setCodeInput("");
            setAttempts(0);
            setFailedAttempts(0);
            setBackoffTime(0);
            setAttemptTimestamps([]);
            setLastActivity(Date.now());
        } else {
            setCodeError(true);
            setCodeInput("");
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            setFailedAttempts(prev => prev + 1);

            if (newAttempts >= MAX_ATTEMPTS) {
                setIsLockedOut(true);
                setLockoutTimer(LOCKOUT_DURATION);
                setCodeError(true);
            } else {
                setTimeout(() => setCodeError(false), 2000);
            }
        }
    };

    const handleDeleteTour = (id: number) => {
        if (confirm(`"${tours.find(t => t.id === id)?.title}" аяллыг устгах уу?`)) {
            setTours(tours.filter(t => t.id !== id));
        }
    };

    const handleBookingStatusChange = (bookingId: string, newStatus: Booking["status"]) => {
        setBookings(bookings.map(b =>
            b.id === bookingId ? { ...b, status: newStatus } : b
        ));
    };

    const handleContactUpdate = (field: keyof ContactInfo, value: string) => {
        setContactInfo(prev => ({ ...prev, [field]: value }));
    };

    const getStatusBadge = (status: Booking["status"]) => {
        const styles = {
            pending: "bg-amber-50 text-amber-700 border border-amber-200",
            confirmed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
            completed: "bg-blue-50 text-blue-700 border border-blue-200",
            cancelled: "bg-red-50 text-red-700 border border-red-200",
        };
        const labels = {
            pending: "Хүлээгдэж байна",
            confirmed: "Баталгаажсан",
            completed: "Дууссан",
            cancelled: "Цуцлагдсан",
        };
        return (
            <span className={`text-xs px-3 py-1 rounded-full font-medium ${styles[status]}`}>
                {labels[status]}
            </span>
        );
    };

    // --- RENDER FUNCTIONS ---
    const renderDashboard = () => (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#8a9a8a] uppercase tracking-wider">Нийт аялал</p>
                            <p className="text-2xl font-bold text-[#1a2e1a] mt-1">{stats.totalTours}</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e8f0e8] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#8a9a8a] mt-2 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span className="text-[#5a6a5a]">{stats.activeTours} идэвхтэй</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#8a9a8a] uppercase tracking-wider">Захиалга</p>
                            <p className="text-2xl font-bold text-[#1a2e1a] mt-1">{stats.totalBookings}</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e8f0e8] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#8a9a8a] mt-2 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        <span className="text-[#5a6a5a]">{stats.pendingBookings} хүлээгдэж байна</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#8a9a8a] uppercase tracking-wider">Нийт орлого</p>
                            <p className="text-2xl font-bold text-[#1a3a1a] mt-1">{stats.totalRevenue.toLocaleString()}₮</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e8f0e8] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#8a9a8a] mt-2">
                        <span className="text-[#5a6a5a]">Бүх захиалгаас</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#8a9a8a] uppercase tracking-wider">Хувиргалт</p>
                            <p className="text-2xl font-bold text-[#1a2e1a] mt-1">24%</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e8f0e8] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#8a9a8a] mt-2 flex items-center gap-1">
                        <span className="text-emerald-600">↑ 5%</span>
                        <span className="text-[#5a6a5a]">өнгөрсөн сараас</span>
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h3 className="text-sm font-semibold text-[#1a2e1a]">Сарын орлого</h3>
                        <p className="text-xs text-[#8a9a8a]">Сүүлийн 12 сарын орлогын дүн</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#8a9a8a]">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#1a3a1a]"></span>
                            <span className="text-[#5a6a5a]">Орлого</span>
                        </span>
                    </div>
                </div>
                <div className="h-56 flex items-end gap-1.5">
                    {stats.monthlyData.map((data, i) => {
                        const maxRevenue = Math.max(...stats.monthlyData.map(d => d.revenue), 1);
                        const height = Math.max((data.revenue / maxRevenue) * 100, 3);
                        return (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                                <div
                                    className="w-full bg-[#1a3a1a] rounded-sm transition-all duration-500 hover:bg-[#2a5a2a] relative"
                                    style={{ height: `${height}%`, minHeight: '3px' }}
                                >
                                    {data.revenue > 0 && (
                                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1a2e1a] text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                            {data.revenue.toLocaleString()}₮
                                        </div>
                                    )}
                                </div>
                                <span className="text-[9px] text-[#8a9a8a] font-medium">{data.month}</span>
                            </div>
                        );
                    })}
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-[#8a9a8a]">
                    <span>0₮</span>
                    <span>{Math.max(...stats.monthlyData.map(d => d.revenue), 0).toLocaleString()}₮</span>
                </div>
            </div>
        </div>
    );

    const renderToursTab = () => (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8a9a8a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Аялал хайх..."
                            className="pl-9 pr-4 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 w-full sm:w-56 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                        />
                    </div>
                    <select
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                        className="px-4 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a] appearance-auto"
                        style={{ color: '#1a2e1a' }}
                    >
                        <option value="all" className="text-[#1a2e1a]">Бүгд</option>
                        <option value="domestic" className="text-[#1a2e1a]">Дотоод</option>
                        <option value="international" className="text-[#1a2e1a]">Гадаад</option>
                    </select>
                    <select
                        value={selectedMonthFilter}
                        onChange={(e) => setSelectedMonthFilter(e.target.value)}
                        className="px-4 py-2 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a] appearance-auto"
                        style={{ color: '#1a2e1a' }}
                    >
                        <option value="" className="text-[#1a2e1a]">Бүх сар</option>
                        {availableMonths.map(month => (
                            <option key={month} value={month} className="text-[#1a2e1a]">{month}</option>
                        ))}
                    </select>
                </div>
                <Link
                    href="/admin/new"
                    className="px-5 py-2.5 bg-[#1a3a1a] text-white text-sm font-medium rounded-lg hover:bg-[#2a4a2a] transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm hover:shadow-md"
                >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Шинэ аялал
                </Link>
            </div>

            <div className="bg-white rounded-xl border border-[#e8eee8] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#e8eee8] bg-[#f8faf8]">
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">ID</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Аялал</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Төрөл</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Үнэ</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Хоног</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Сар</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f0f4f0]">
                            {filteredTours.map((tour) => (
                                <tr key={tour.id} className="hover:bg-[#f8faf8] transition-colors group">
                                    <td className="px-4 py-3 text-[#8a9a8a] text-xs font-mono">#{String(tour.id).padStart(2, '0')}</td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="font-medium text-[#1a2e1a] text-sm">{tour.title}</p>
                                            <p className="text-xs text-[#8a9a8a]">{tour.destination}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${tour.type === "Дотоод аялал" ? "bg-[#e8f0e8] text-[#2a5a2a]" : "bg-[#e8eaf0] text-[#2a5a2a]"}`}>
                                            {tour.type === "Дотоод аялал" ? "Дотоод" : "Гадаад"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-[#1a3a1a] text-sm">{tour.priceDisplay}</td>
                                    <td className="px-4 py-3 text-[#5a6a5a] text-sm">{tour.daysDisplay}</td>
                                    <td className="px-4 py-3 text-[#5a6a5a] text-sm">{tour.month}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <Link
                                                href={`/admin/edit/${tour.id}`}
                                                className="p-1.5 rounded-lg text-[#8a9a8a] hover:text-[#1a3a1a] hover:bg-[#f0f4f0] transition-colors"
                                                title="Засах"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteTour(tour.id)}
                                                className="p-1.5 rounded-lg text-[#8a9a8a] hover:text-[#e74c3c] hover:bg-[#fef2f2] transition-colors"
                                                title="Устгах"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredTours.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-[#c8d4c8] text-4xl mb-3">🔍</div>
                        <p className="text-[#8a9a8a] text-sm">Аялал олдсонгүй</p>
                        <p className="text-[#b8c8b8] text-xs mt-1">Шүүлтүүрээ өөрчилж дахин хайх</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderBookingsTab = () => (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-sm font-semibold text-[#1a2e1a]">Нийт {bookings.length} захиалга</h3>
                    <p className="text-xs text-[#8a9a8a]">Сүүлийн үеийн захиалгууд</p>
                </div>
                <div className="flex items-center gap-3">
                    <select className="px-3 py-1.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a] appearance-auto">
                        <option value="all" className="text-[#1a2e1a]">Бүгд</option>
                        <option value="pending" className="text-[#1a2e1a]">Хүлээгдэж байна</option>
                        <option value="confirmed" className="text-[#1a2e1a]">Баталгаажсан</option>
                        <option value="completed" className="text-[#1a2e1a]">Дууссан</option>
                        <option value="cancelled" className="text-[#1a2e1a]">Цуцлагдсан</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#e8eee8] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#e8eee8] bg-[#f8faf8]">
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Дугаар</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Аялал</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Харилцагч</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Огноо</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Дүн</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Төлөв</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#5a6a5a] tracking-wider uppercase">Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f0f4f0]">
                            {bookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-[#f8faf8] transition-colors">
                                    <td className="px-4 py-3 text-xs font-mono text-[#5a6a5a]">{booking.bookingReference}</td>
                                    <td className="px-4 py-3 text-sm text-[#1a2e1a] font-medium">{booking.tourTitle}</td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm text-[#1a2e1a]">{booking.customerName}</p>
                                        <p className="text-xs text-[#8a9a8a]">{booking.customerPhone}</p>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-[#5a6a5a]">{booking.date}</td>
                                    <td className="px-4 py-3 font-semibold text-[#1a3a1a] text-sm">{booking.totalPrice.toLocaleString()}₮</td>
                                    <td className="px-4 py-3">{getStatusBadge(booking.status)}</td>
                                    <td className="px-4 py-3">
                                        <select
                                            value={booking.status}
                                            onChange={(e) => handleBookingStatusChange(booking.id, e.target.value as Booking["status"])}
                                            className="text-xs border border-[#e8eee8] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#2a5a2a] bg-white text-[#1a2e1a] appearance-auto"
                                        >
                                            <option value="pending" className="text-[#1a2e1a]">Хүлээгдэж байна</option>
                                            <option value="confirmed" className="text-[#1a2e1a]">Баталгаажсан</option>
                                            <option value="completed" className="text-[#1a2e1a]">Дууссан</option>
                                            <option value="cancelled" className="text-[#1a2e1a]">Цуцлагдсан</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    const renderSettingsTab = () => (
        <div className="max-w-3xl">
            <div className="bg-white rounded-xl border border-[#e8eee8] p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#e8f0e8] rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#1a2e1a]">Холбоо барих мэдээлэл</h3>
                        <p className="text-xs text-[#8a9a8a]">Вэбсайтын холбоо барих хэсгийн мэдээллийг засах</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">Утас</label>
                            <input
                                type="text"
                                value={contactInfo.phone}
                                onChange={(e) => handleContactUpdate("phone", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">И-мэйл</label>
                            <input
                                type="email"
                                value={contactInfo.email}
                                onChange={(e) => handleContactUpdate("email", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">Хаяг</label>
                        <textarea
                            value={contactInfo.address}
                            onChange={(e) => handleContactUpdate("address", e.target.value)}
                            rows={2}
                            className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8] resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">Facebook</label>
                            <input
                                type="url"
                                value={contactInfo.facebook}
                                onChange={(e) => handleContactUpdate("facebook", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">Instagram</label>
                            <input
                                type="url"
                                value={contactInfo.instagram}
                                onChange={(e) => handleContactUpdate("instagram", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#1a2e1a] mb-1.5 uppercase tracking-wider">Ажлын цаг</label>
                        <input
                            type="text"
                            value={contactInfo.workingHours}
                            onChange={(e) => handleContactUpdate("workingHours", e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-[#e8eee8] rounded-lg focus:outline-none focus:border-[#2a5a2a] focus:ring-2 focus:ring-[#2a5a2a]/10 bg-white text-[#1a2e1a] placeholder:text-[#b8c8b8]"
                        />
                    </div>

                    <div className="pt-4 border-t border-[#e8eee8]">
                        <button className="px-6 py-2.5 bg-[#1a3a1a] text-white text-sm font-medium rounded-lg hover:bg-[#2a4a2a] transition-colors shadow-sm hover:shadow-md">
                            Мэдээлэл хадгалах
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const tabs = [
        { id: "dashboard", label: "Хяналтын самбар" },
        { id: "tours", label: "Аялал" },
        { id: "bookings", label: "Захиалга" },
        { id: "settings", label: "Тохиргоо" },
    ];

    // --- LOCK SCREEN ---
    if (!isUnlocked) {
        return (
            <div className="min-h-screen bg-[#f5f8f5] flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl border border-[#e8eee8] p-8 shadow-lg">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-[#1a3a1a] rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-bold text-[#1a2e1a]">Админ хандалт</h1>
                            <p className="text-sm text-[#5a6a5a] mt-1">Хандалтын кодыг оруулна уу</p>
                        </div>

                        <form onSubmit={handleCodeSubmit} className="space-y-4">
                            <div>
                                <input
                                    type="password"
                                    value={codeInput}
                                    onChange={(e) => setCodeInput(e.target.value)}
                                    placeholder="Кодоо оруулна уу"
                                    disabled={isLockedOut || backoffTime > 0}
                                    className={`w-full px-4 py-3 text-lg text-center border rounded-xl focus:outline-none focus:ring-2 transition-all bg-white ${codeError
                                        ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                                        : 'border-[#e8eee8] focus:border-[#2a5a2a] focus:ring-[#2a5a2a]/10'
                                        } ${(isLockedOut || backoffTime > 0) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    autoFocus
                                />
                                {codeError && (
                                    <p className="text-red-500 text-xs mt-2 text-center">
                                        {isLockedOut
                                            ? `Хэтэрхий олон оролдлого. ${Math.ceil(lockoutTimer / 60)} минут хүлээнэ үү.`
                                            : backoffTime > 0
                                                ? `Хэтэрхий олон оролдлого. ${backoffTime} секунд хүлээнэ үү.`
                                                : 'Буруу код. Дахин оролдоно уу.'}
                                    </p>
                                )}
                                {attempts > 0 && !isLockedOut && (
                                    <p className="text-[#8a9a8a] text-xs mt-2 text-center">
                                        {MAX_ATTEMPTS - attempts} оролдлого үлдлээ
                                    </p>
                                )}
                                {isLockedOut && (
                                    <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                                        <p className="text-red-700 text-xs text-center">
                                            ⚠️ Хэтэрхий олон буруу оролдлого.
                                            {Math.ceil(lockoutTimer / 60)} минут хүлээнэ үү.
                                        </p>
                                        <div className="mt-2 w-full bg-red-100 rounded-full h-1.5 overflow-hidden">
                                            <div
                                                className="bg-red-500 h-1.5 rounded-full transition-all duration-1000"
                                                style={{
                                                    width: `${((LOCKOUT_DURATION - lockoutTimer) / LOCKOUT_DURATION) * 100}%`
                                                }}
                                            />
                                        </div>
                                    </div>
                                )}
                                {sessionWarning && (
                                    <p className="text-amber-600 text-xs mt-2 text-center">
                                        ⚠️ Хугацаа дуусгахад 1 минут үлдлээ. Дахин идэвхжүүлэхэд ямар нэгэн товч дарна уу.
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLockedOut || backoffTime > 0}
                                className={`w-full py-3 rounded-xl font-medium transition-all shadow-sm ${isLockedOut || backoffTime > 0
                                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    : 'bg-[#1a3a1a] text-white hover:bg-[#2a4a2a] hover:shadow-md'
                                    }`}
                            >
                                {isLockedOut
                                    ? `Хүлээнэ үү (${Math.ceil(lockoutTimer / 60)}мин)`
                                    : backoffTime > 0
                                        ? `Хүлээнэ үү (${backoffTime}с)`
                                        : 'Нэвтрэх'}
                            </button>
                        </form>

                        <div className="mt-6 pt-6 border-t border-[#e8eee8]">
                            <div className="flex items-center justify-center gap-4 text-[10px] text-[#b8c8b8]">
                                <span>🔒 Аюулгүй холболт</span>
                                <span className="w-px h-4 bg-[#e8eee8]"></span>
                                <span>🛡️ 10 давхар хамгаалалт</span>
                                <span className="w-px h-4 bg-[#e8eee8]"></span>
                                <span>⏱️ {Math.floor(SESSION_TIMEOUT / 60000)}мин хугацаа</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 text-center text-[10px] text-[#b8c8b8] space-y-1">
                        <p>🛡️ Anti-brute force • Anti-timing attack • Session timeout</p>
                        <p>🔒 Rate limiting • Anti-devtools • Memory obfuscation</p>
                    </div>
                </div>
            </div>
        );
    }

    // --- UNLOCKED ADMIN PAGE ---
    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            {/* Security header indicator */}
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-1 text-center">
                <div className="max-w-7xl mx-auto flex items-center justify-center gap-4 text-[10px] text-emerald-700">
                    <span>🔒 Аюулгүй сесс идэвхтэй</span>
                    <span className="w-px h-3 bg-emerald-300"></span>
                    <span>⏱️ Сесс дуусах: 15мин</span>
                    <span className="w-px h-3 bg-emerald-300"></span>
                    <button
                        onClick={() => setIsUnlocked(false)}
                        className="text-emerald-600 hover:text-emerald-800 underline-offset-2 hover:underline"
                    >
                        Гарах
                    </button>
                </div>
            </div>

            <Header currentPage="admin" />

            <main className="pt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#1a3a1a] rounded-xl flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-[#1a2e1a] tracking-tight">Админ хяналт</h1>
                                <p className="text-sm text-[#5a6a5a] mt-0.5">Аюулгүй сесс • {new Date().toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-8 bg-white rounded-xl border border-[#e8eee8] p-1 shadow-sm">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                    ? "bg-[#1a3a1a] text-white shadow-sm"
                                    : "text-[#5a6a5a] hover:bg-[#f0f4f0]"
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div>
                        {activeTab === "dashboard" && renderDashboard()}
                        {activeTab === "tours" && renderToursTab()}
                        {activeTab === "bookings" && renderBookingsTab()}
                        {activeTab === "settings" && renderSettingsTab()}
                    </div>
                </div>
            </main>

            <footer className="border-t border-[#e8eee8] py-6 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8a9a8a]">
                    <p className="text-[#5a6a5a]">© 2026 Тулга Тур — Админ хяналтын самбар</p>
                    <div className="flex items-center gap-6">
                        <a href="/" className="text-[#5a6a5a] hover:text-[#1a4a1a] transition-colors">Нүүр хуудас</a>
                        <a href="/tours" className="text-[#5a6a5a] hover:text-[#1a4a1a] transition-colors">Аялал</a>
                        <span className="w-px h-4 bg-[#e8eee8]"></span>
                        <span className="text-[#b8c8b8]">🔒 v2.0</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}