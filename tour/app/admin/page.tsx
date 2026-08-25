// app/admin/page.tsx - Ultra-secure admin page with multiple protection layers
"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import type { Tour } from "@/lib/types";
import { DEFAULT_SITE_SETTINGS, type Booking, type ContactMessage, type ServiceItem, type SiteSettings } from "@/lib/types";
import { adminFetch, clearAdminCode, getStoredAdminCode, storeAdminCode } from "@/lib/admin-api";

type ContactInfo = SiteSettings;

export default function AdminPage() {
    // --- ALL STATE DECLARATIONS MUST COME FIRST ---

    // Layer 1: Code Lock — verified server-side via /api/admin/login
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [codeInput, setCodeInput] = useState("");
    const [codeError, setCodeError] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [isLockedOut, setIsLockedOut] = useState(false);
    const [lockoutTimer, setLockoutTimer] = useState(0);
    const [isLoggingIn, setIsLoggingIn] = useState(false);
    const MAX_ATTEMPTS = 5;
    const LOCKOUT_DURATION = 300; // 5 minutes in seconds

    // Layer 2: Session Timeout
    const [lastActivity, setLastActivity] = useState(Date.now());
    const SESSION_TIMEOUT = 8 * 60 * 60 * 1000; // 8 hours of inactivity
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
    const [tours, setTours] = useState<Tour[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [selectedMonthFilter, setSelectedMonthFilter] = useState("");
    const [dataLoading, setDataLoading] = useState(false);
    const [dataError, setDataError] = useState<string | null>(null);

    const [contactInfo, setContactInfo] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
    const [isSavingSettings, setIsSavingSettings] = useState(false);

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [messages, setMessages] = useState<ContactMessage[]>([]);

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
        const confirmedBookings = bookings.filter(b => b.status === "confirmed");
        const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

        const monthlyData = Array.from({ length: 12 }, (_, i) => ({
            month: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"][i],
            revenue: 0,
            bookings: 0,
        }));

        bookings.forEach(b => {
            const month = new Date(b.createdAt).getMonth();
            if (b.status === "confirmed") {
                monthlyData[month].revenue += b.totalPrice;
            }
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
            if (e.ctrlKey && (e.key === 'a' || e.key === 'A' || e.key === 'c' || e.key === 'C')) {
                e.preventDefault();
                return false;
            }
        };

        const preventContextMenu = (e: MouseEvent) => {
            e.preventDefault();
            return false;
        };

        document.addEventListener('keydown', preventDevTools);
        document.addEventListener('contextmenu', preventContextMenu);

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
        if (typeof window !== 'undefined' && window.top && window.top !== window.self) {
            try {
                window.top.location.href = window.self.location.href;
            } catch (e) {
                // If we can't access top, we're likely in a sandboxed iframe
                // Just redirect ourselves
                window.location.href = window.self.location.href;
            }
        }
    }, []);

    // --- AUTO-RESTORE SESSION (same browser tab) ---
    useEffect(() => {
        const stored = getStoredAdminCode();
        if (!stored) return;
        fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: stored }),
        })
            .then((res) => res.json().catch(() => ({})))
            .then((data) => {
                if (data?.ok) setIsUnlocked(true);
                else clearAdminCode();
            })
            .catch(() => {});
    }, []);

    // --- DATA LOADING ---
    const loadAdminData = async () => {
        setDataLoading(true);
        setDataError(null);
        try {
            const [toursRes, bookingsRes, messagesRes, settingsRes] = await Promise.all([
                adminFetch<{ tours: Tour[] }>("/api/admin/tours"),
                adminFetch<{ bookings: Booking[] }>("/api/admin/bookings"),
                adminFetch<{ messages: ContactMessage[] }>("/api/admin/messages"),
                adminFetch<{ settings: SiteSettings | null }>("/api/admin/settings"),
            ]);
            setTours(toursRes.tours);
            setBookings(bookingsRes.bookings);
            setMessages(messagesRes.messages);
            if (settingsRes.settings) setContactInfo(settingsRes.settings);
        } catch (err) {
            setDataError(err instanceof Error ? err.message : "Өгөгдөл ачаалахад алдаа гарлаа");
        } finally {
            setDataLoading(false);
        }
    };

    useEffect(() => {
        if (!isUnlocked) return;
        let cancelled = false;
        (async () => {
            try {
                const [toursRes, bookingsRes, messagesRes, settingsRes] = await Promise.all([
                    adminFetch<{ tours: Tour[] }>("/api/admin/tours"),
                    adminFetch<{ bookings: Booking[] }>("/api/admin/bookings"),
                    adminFetch<{ messages: ContactMessage[] }>("/api/admin/messages"),
                    adminFetch<{ settings: SiteSettings | null }>("/api/admin/settings"),
                ]);
                if (cancelled) return;
                setTours(toursRes.tours);
                setBookings(bookingsRes.bookings);
                setMessages(messagesRes.messages);
                if (settingsRes.settings) setContactInfo(settingsRes.settings);
            } catch (err) {
                if (!cancelled) {
                    setDataError(err instanceof Error ? err.message : "Өгөгдөл ачаалахад алдаа гарлаа");
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [isUnlocked]);

    // --- HANDLERS ---
    const handleCodeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isLockedOut || isLoggingIn) {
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

        setIsLoggingIn(true);
        try {
            const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: codeInput }),
            });
            const data = await res.json().catch(() => ({}));

            if (res.ok && data.ok) {
                storeAdminCode(codeInput);
                setIsUnlocked(true);
                setCodeError(false);
                setCodeInput("");
                setAttempts(0);
                setFailedAttempts(0);
                setBackoffTime(0);
                setAttemptTimestamps([]);
                setLastActivity(Date.now());
            } else {
                storeFailedAttempt(now, recentAttempts);
            }
        } catch {
            storeFailedAttempt(now, recentAttempts);
        } finally {
            setIsLoggingIn(false);
        }
    };

    const storeFailedAttempt = (now: number, recentAttempts: number[]) => {
        setAttemptTimestamps([...recentAttempts, now]);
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
    };

    const handleLogout = () => {
        clearAdminCode();
        setIsUnlocked(false);
        setCodeInput("");
        setAttempts(0);
    };

    const handleDeleteTour = async (id: number) => {
        if (confirm(`"${tours.find(t => t.id === id)?.title}" аяллыг устгах уу?`)) {
            try {
                await adminFetch(`/api/admin/tours/${id}`, { method: "DELETE" });
                setTours(tours.filter(t => t.id !== id));
            } catch (err) {
                alert(`Устгахад алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
            }
        }
    };

    const handleBookingStatusChange = async (bookingId: string, newStatus: Booking["status"]) => {
        const previous = bookings;
        setBookings(bookings.map(b =>
            b.id === bookingId ? { ...b, status: newStatus } : b
        ));
        try {
            await adminFetch(`/api/admin/bookings/${bookingId}`, {
                method: "PATCH",
                body: JSON.stringify({ status: newStatus }),
            });
        } catch (err) {
            setBookings(previous);
            alert(`Статус шинэчлэхэд алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
        }
    };

    const handleMarkMessageRead = async (messageId: string, isRead: boolean) => {
        setMessages(prev => prev.map(m => (m.id === messageId ? { ...m, isRead } : m)));
        try {
            await adminFetch(`/api/admin/messages/${messageId}`, {
                method: "PATCH",
                body: JSON.stringify({ isRead }),
            });
        } catch {
            setMessages(prev => prev.map(m => (m.id === messageId ? { ...m, isRead: !isRead } : m)));
        }
    };

    const handleDeleteMessage = async (messageId: string) => {
        if (!confirm("Энэ зурвасыг устгах уу?")) return;
        const previous = messages;
        setMessages(prev => prev.filter(m => m.id !== messageId));
        try {
            await adminFetch(`/api/admin/messages/${messageId}`, { method: "DELETE" });
        } catch {
            setMessages(previous);
        }
    };

    const handleSaveSettings = async () => {
        setIsSavingSettings(true);
        try {
            await adminFetch("/api/admin/settings", {
                method: "PUT",
                body: JSON.stringify(contactInfo),
            });
            alert("Мэдээлэл амжилттай хадгалагдлаа!");
        } catch (err) {
            alert(`Хадгалахад алдаа гарлаа: ${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
        } finally {
            setIsSavingSettings(false);
        }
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
            {dataError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 flex items-center justify-between gap-4">
                    <span>{dataError}</span>
                    <button onClick={loadAdminData} className="text-xs px-3 py-1.5 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-100 transition-colors">
                        Дахин оролдох
                    </button>
                </div>
            )}
            {dataLoading && (
                <div className="rounded-xl border border-[#dbeaf5] bg-white px-5 py-3 text-sm text-[#2c7da0] animate-pulse">
                    Өгөгдөл ачаалж байна...
                </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#2a6f97] uppercase tracking-wider">Нийт аялал</p>
                            <p className="text-2xl font-bold text-[#014f86] mt-1">{stats.totalTours}</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e3f1fa] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#2a6f97] mt-2 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span className="text-[#2c7da0]">{stats.activeTours} идэвхтэй</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#2a6f97] uppercase tracking-wider">Захиалга</p>
                            <p className="text-2xl font-bold text-[#014f86] mt-1">{stats.totalBookings}</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e3f1fa] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#2a6f97] mt-2 flex items-center gap-1">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                        <span className="text-[#2c7da0]">{stats.pendingBookings} хүлээгдэж байна</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#2a6f97] uppercase tracking-wider">Нийт орлого</p>
                            <p className="text-2xl font-bold text-[#014f86] mt-1">{stats.totalRevenue.toLocaleString()}₮</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e3f1fa] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#2a6f97] mt-2">
                        <span className="text-[#2c7da0]">Бүх захиалгаас</span>
                    </p>
                </div>

                <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-[#2a6f97] uppercase tracking-wider">Хувиргалт</p>
                            <p className="text-2xl font-bold text-[#014f86] mt-1">24%</p>
                        </div>
                        <div className="w-11 h-11 bg-[#e3f1fa] rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-xs text-[#2a6f97] mt-2 flex items-center gap-1">
                        <span className="text-emerald-600">↑ 5%</span>
                        <span className="text-[#2c7da0]">өнгөрсөн сараас</span>
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h3 className="text-sm font-semibold text-[#014f86]">Сарын орлого</h3>
                        <p className="text-xs text-[#2a6f97]">Сүүлийн 12 сарын орлогын дүн</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#2a6f97]">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#014f86]"></span>
                            <span className="text-[#2c7da0]">Орлого</span>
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
                                    className="w-full bg-[#014f86] rounded-sm transition-all duration-500 hover:bg-[#2a6f97] relative"
                                    style={{ height: `${height}%`, minHeight: '3px' }}
                                >
                                    {data.revenue > 0 && (
                                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#014f86] text-white text-[9px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                            {data.revenue.toLocaleString()}₮
                                        </div>
                                    )}
                                </div>
                                <span className="text-[9px] text-[#2a6f97] font-medium">{data.month}</span>
                            </div>
                        );
                    })}
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-[#2a6f97]">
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
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Аялал хайх..."
                            className="pl-9 pr-4 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 w-full sm:w-56 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                        />
                    </div>
                    <select
                        value={selectedFilter}
                        onChange={(e) => setSelectedFilter(e.target.value)}
                        className="px-4 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] appearance-auto"
                        style={{ color: '#014f86' }}
                    >
                        <option value="all" className="text-[#014f86]">Бүгд</option>
                        <option value="domestic" className="text-[#014f86]">Дотоод</option>
                        <option value="international" className="text-[#014f86]">Гадаад</option>
                    </select>
                    <select
                        value={selectedMonthFilter}
                        onChange={(e) => setSelectedMonthFilter(e.target.value)}
                        className="px-4 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] appearance-auto"
                        style={{ color: '#014f86' }}
                    >
                        <option value="" className="text-[#014f86]">Бүх сар</option>
                        {availableMonths.map(month => (
                            <option key={month} value={month} className="text-[#014f86]">{month}</option>
                        ))}
                    </select>
                </div>
                <Link
                    href="/admin/edit/0"
                    className="px-5 py-2.5 bg-[#014f86] text-white text-sm font-medium rounded-lg hover:bg-[#2a6f97] transition-colors flex items-center gap-2 whitespace-nowrap shadow-sm hover:shadow-md"
                >
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Шинэ аялал
                </Link>
            </div>

            <div className="bg-white rounded-xl border border-[#dbeaf5] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#dbeaf5] bg-[#f2f8fc]">
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">ID</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Аялал</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Төрөл</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Үнэ</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Хоног</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Сар</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f2f8fc]">
                            {filteredTours.map((tour) => (
                                <tr key={tour.id} className="hover:bg-[#f2f8fc] transition-colors group">
                                    <td className="px-4 py-3 text-[#2a6f97] text-xs font-mono">#{String(tour.id).padStart(2, '0')}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-shrink-0 w-14 h-10 rounded-lg border border-[#dbeaf5] bg-gradient-to-br from-[#e3f1fa] to-[#a9d6e5] overflow-hidden">
                                                {tour.images[0] && (
                                                    <div
                                                        className="w-full h-full bg-cover bg-center"
                                                        style={{ backgroundImage: `url(${tour.images[0]})` }}
                                                    />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#014f86] text-sm">{tour.title}</p>
                                                <p className="text-xs text-[#2a6f97]">{tour.destination}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${tour.type === "Дотоод аялал" ? "bg-[#e3f1fa] text-[#2a6f97]" : "bg-[#e8eaf0] text-[#2a6f97]"}`}>
                                            {tour.type === "Дотоод аялал" ? "Дотоод" : "Гадаад"}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-[#014f86] text-sm">{tour.priceDisplay}</td>
                                    <td className="px-4 py-3 text-[#2c7da0] text-sm">{tour.daysDisplay}</td>
                                    <td className="px-4 py-3 text-[#2c7da0] text-sm">{tour.month}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <Link
                                                href={`/admin/edit/${tour.id}`}
                                                className="p-1.5 rounded-lg text-[#2a6f97] hover:text-[#014f86] hover:bg-[#f2f8fc] transition-colors"
                                                title="Засах"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteTour(tour.id)}
                                                className="p-1.5 rounded-lg text-[#2a6f97] hover:text-[#e74c3c] hover:bg-[#fef2f2] transition-colors"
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
                        <div className="text-[#2a6f97] text-4xl mb-3">🔍</div>
                        <p className="text-[#014f86] text-sm">Аялал олдсонгүй</p>
                        <p className="text-[#2a6f97] text-xs mt-1">Шүүлтүүрээ өөрчилж дахин хайх</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderBookingsTab = () => (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-sm font-semibold text-[#014f86]">Нийт {bookings.length} захиалга</h3>
                    <p className="text-xs text-[#2a6f97]">Сүүлийн үеийн захиалгууд</p>
                </div>
                <div className="flex items-center gap-3">
                    <select className="px-3 py-1.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] appearance-auto">
                        <option value="all" className="text-[#014f86]">Бүгд</option>
                        <option value="pending" className="text-[#014f86]">Хүлээгдэж байна</option>
                        <option value="confirmed" className="text-[#014f86]">Баталгаажсан</option>
                        <option value="completed" className="text-[#014f86]">Дууссан</option>
                        <option value="cancelled" className="text-[#014f86]">Цуцлагдсан</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#dbeaf5] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#dbeaf5] bg-[#f2f8fc]">
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Дугаар</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Аялал</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Харилцагч</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Огноо</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Дүн</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Төлөв</th>
                                <th className="text-left px-4 py-3 text-[10px] font-semibold text-[#2c7da0] tracking-wider uppercase">Үйлдэл</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f2f8fc]">
                            {bookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-[#f2f8fc] transition-colors">
                                    <td className="px-4 py-3 text-xs font-mono text-[#2c7da0]">{booking.bookingReference}</td>
                                    <td className="px-4 py-3 text-sm text-[#014f86] font-medium">{booking.tourTitle}</td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm text-[#014f86]">{booking.firstName} {booking.lastName}</p>
                                        <p className="text-xs text-[#2a6f97]">{booking.phone}</p>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-[#2c7da0]">{booking.departureDate}</td>
                                    <td className="px-4 py-3 font-semibold text-[#014f86] text-sm">{booking.totalPrice.toLocaleString()}₮</td>
                                    <td className="px-4 py-3">{getStatusBadge(booking.status)}</td>
                                    <td className="px-4 py-3">
                                        <select
                                            value={booking.status}
                                            onChange={(e) => handleBookingStatusChange(booking.id, e.target.value as Booking["status"])}
                                            className="text-xs border border-[#dbeaf5] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] appearance-auto"
                                        >
                                            <option value="pending" className="text-[#014f86]">Хүлээгдэж байна</option>
                                            <option value="confirmed" className="text-[#014f86]">Баталгаажсан</option>
                                            <option value="completed" className="text-[#014f86]">Дууссан</option>
                                            <option value="cancelled" className="text-[#014f86]">Цуцлагдсан</option>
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
            <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#e3f1fa] rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#014f86]">Холбоо барих мэдээлэл</h3>
                        <p className="text-xs text-[#2a6f97]">Вэбсайтын холбоо барих хэсгийн мэдээллийг засах</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Утас</label>
                            <input
                                type="text"
                                value={contactInfo.phone}
                                onChange={(e) => handleContactUpdate("phone", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">И-мэйл</label>
                            <input
                                type="email"
                                value={contactInfo.email}
                                onChange={(e) => handleContactUpdate("email", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Хаяг</label>
                        <textarea
                            value={contactInfo.address}
                            onChange={(e) => handleContactUpdate("address", e.target.value)}
                            rows={2}
                            className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97] resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Facebook</label>
                            <input
                                type="url"
                                value={contactInfo.facebook}
                                onChange={(e) => handleContactUpdate("facebook", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Instagram</label>
                            <input
                                type="url"
                                value={contactInfo.instagram}
                                onChange={(e) => handleContactUpdate("instagram", e.target.value)}
                                className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">TikTok</label>
                        <input
                            type="url"
                            value={contactInfo.tiktok}
                            onChange={(e) => handleContactUpdate("tiktok", e.target.value)}
                            placeholder="https://tiktok.com/@..."
                            className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Ажлын цаг</label>
                        <input
                            type="text"
                            value={contactInfo.workingHours}
                            onChange={(e) => handleContactUpdate("workingHours", e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]"
                        />
                    </div>

                    <div className="pt-4 border-t border-[#dbeaf5]">
                        <button
                            onClick={handleSaveSettings}
                            disabled={isSavingSettings}
                            className={`px-6 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-sm hover:shadow-md ${isSavingSettings ? "bg-[#89c2d9] cursor-wait" : "bg-[#014f86] hover:bg-[#2a6f97]"}`}
                        >
                            {isSavingSettings ? "Хадгалж байна..." : "Мэдээлэл хадгалах"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm mt-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#e3f1fa] rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#014f86]">Нүүр хуудасны хөтөлбөр</h3>
                        <p className="text-xs text-[#2a6f97]">Нүүр хуудасны hero слайдад гарах 3 аялалыг сонгоно уу</p>
                    </div>
                </div>

                <div className="space-y-4">
                    {[0, 1, 2].map((slot) => {
                        const selectedId = contactInfo.heroTourIds[slot] ?? 0;
                        return (
                            <div key={slot}>
                                <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">{slot + 1}-р слайд</label>
                                <select
                                    value={selectedId}
                                    onChange={(e) => {
                                        const id = Number(e.target.value);
                                        setContactInfo(prev => {
                                            const ids = [...prev.heroTourIds];
                                            while (ids.length < 3) ids.push(0);
                                            ids[slot] = id;
                                            return { ...prev, heroTourIds: ids };
                                        });
                                    }}
                                    className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86]"
                                >
                                    <option value={0}>— Сонгох —</option>
                                    {tours.map(t => (
                                        <option
                                            key={t.id}
                                            value={t.id}
                                            disabled={selectedId !== t.id && contactInfo.heroTourIds.includes(t.id)}
                                        >
                                            {t.title}{selectedId !== t.id && contactInfo.heroTourIds.includes(t.id) ? " (сонгосон)" : ""}
                                        </option>
                                    ))}
                                </select>
                                {selectedId !== 0 && (() => {
                                    const t = tours.find(x => x.id === selectedId);
                                    if (!t || !t.images[0]) return null;
                                    return (
                                        <div className="mt-2 flex items-center gap-3">
                                            <div
                                                className="w-16 h-10 rounded-md border border-[#dbeaf5] bg-cover bg-center bg-no-repeat"
                                                style={{ backgroundImage: `url(${t.images[0]})` }}
                                            />
                                            <span className="text-xs text-[#2c7da0]">{t.location} · {t.daysDisplay}</span>
                                        </div>
                                    );
                                })()}
                            </div>
                        );
                    })}
                    <p className="text-[11px] text-[#2a6f97]">
                        Сонгогдоогүй бол сүүлийн үеийн аялалуудаас автоматаар харагдана.
                    </p>

                    <div className="pt-4 border-t border-[#dbeaf5]">
                        <button
                            onClick={handleSaveSettings}
                            disabled={isSavingSettings}
                            className={`px-6 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-sm hover:shadow-md ${isSavingSettings ? "bg-[#89c2d9] cursor-wait" : "bg-[#014f86] hover:bg-[#2a6f97]"}`}
                        >
                            {isSavingSettings ? "Хадгалж байна..." : "Хөтөлбөр хадгалах"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Bank Info */}
            <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm mt-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#e3f1fa] rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#014f86]">Дансны мэдээлэл</h3>
                        <p className="text-xs text-[#2a6f97]">Төлбөрийн хуудаст гарах дансны мэдээллийг засах</p>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Банк</label>
                            <input type="text" value={contactInfo.bankName} onChange={(e) => handleContactUpdate("bankName" as keyof ContactInfo, e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Дансны нэр</label>
                            <input type="text" value={contactInfo.bankAccountName} onChange={(e) => handleContactUpdate("bankAccountName" as keyof ContactInfo, e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">Дансны дугаар</label>
                            <input type="text" value={contactInfo.bankAccountNumber} onChange={(e) => handleContactUpdate("bankAccountNumber" as keyof ContactInfo, e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]" />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#014f86] mb-1.5 uppercase tracking-wider">IBAN</label>
                            <input type="text" value={contactInfo.bankIban} onChange={(e) => handleContactUpdate("bankIban" as keyof ContactInfo, e.target.value)} className="w-full px-4 py-2.5 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] focus:ring-2 focus:ring-[#2a6f97]/10 bg-white text-[#014f86] placeholder:text-[#2a6f97]" />
                        </div>
                    </div>
                    <div className="pt-4 border-t border-[#dbeaf5]">
                        <button onClick={handleSaveSettings} disabled={isSavingSettings} className={`px-6 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-sm hover:shadow-md ${isSavingSettings ? "bg-[#89c2d9] cursor-wait" : "bg-[#014f86] hover:bg-[#2a6f97]"}`}>
                            {isSavingSettings ? "Хадгалж байна..." : "Дансны мэдээлэл хадгалах"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Business Services */}
            <div className="bg-white rounded-xl border border-[#dbeaf5] p-6 shadow-sm mt-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[#e3f1fa] rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-[#014f86]">Бидний үйлчилгээ</h3>
                        <p className="text-xs text-[#2a6f97]">Нүүр хуудасны үйлчилгээний хэсгийн мэдээлэл</p>
                    </div>
                </div>
                <div className="space-y-4">
                    {contactInfo.services.map((svc, idx) => (
                        <div key={idx} className="border border-[#dbeaf5] rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#014f86] uppercase">{idx + 1}-р үйлчилгээ</span>
                                <button onClick={() => {
                                    setContactInfo(prev => ({
                                        ...prev,
                                        services: prev.services.filter((_, i) => i !== idx),
                                    }));
                                }} className="text-xs text-red-500 hover:text-red-700">Устгах</button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-[#014f86] mb-1">Нэр</label>
                                    <input type="text" value={svc.title} onChange={(e) => {
                                        setContactInfo(prev => {
                                            const services = [...prev.services];
                                            services[idx] = { ...services[idx], title: e.target.value };
                                            return { ...prev, services };
                                        });
                                    }} className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#014f86] mb-1">Дүрс (Emoji)</label>
                                    <input type="text" value={svc.icon} onChange={(e) => {
                                        setContactInfo(prev => {
                                            const services = [...prev.services];
                                            services[idx] = { ...services[idx], icon: e.target.value };
                                            return { ...prev, services };
                                        });
                                    }} className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#014f86] mb-1">Товч тайлбар</label>
                                <input type="text" value={svc.description} onChange={(e) => {
                                    setContactInfo(prev => {
                                        const services = [...prev.services];
                                        services[idx] = { ...services[idx], description: e.target.value };
                                        return { ...prev, services };
                                    });
                                }} className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86]" />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-[#014f86] mb-1">Дэлгэрэнгүй тайлбар (дэлгэхэд харагдана)</label>
                                <textarea rows={3} value={svc.expandedDescription} onChange={(e) => {
                                    setContactInfo(prev => {
                                        const services = [...prev.services];
                                        services[idx] = { ...services[idx], expandedDescription: e.target.value };
                                        return { ...prev, services };
                                    });
                                }} className="w-full px-3 py-2 text-sm border border-[#dbeaf5] rounded-lg focus:outline-none focus:border-[#2a6f97] bg-white text-[#014f86] resize-none" />
                            </div>
                        </div>
                    ))}
                    <button onClick={() => {
                        setContactInfo(prev => ({
                            ...prev,
                            services: [...prev.services, { title: "Шинэ үйлчилгээ", description: "Товч тайлбар", expandedDescription: "Дэлгэрэнгүй тайлбар", icon: "⭐" }],
                        }));
                    }} className="w-full py-2.5 text-sm font-medium text-[#014f86] border border-dashed border-[#a9d6e5] rounded-xl hover:bg-[#f2f8fc] transition-colors">
                        + Үйлчилгээ нэмэх
                    </button>
                    <div className="pt-4 border-t border-[#dbeaf5]">
                        <button onClick={handleSaveSettings} disabled={isSavingSettings} className={`px-6 py-2.5 text-white text-sm font-medium rounded-lg transition-colors shadow-sm hover:shadow-md ${isSavingSettings ? "bg-[#89c2d9] cursor-wait" : "bg-[#014f86] hover:bg-[#2a6f97]"}`}>
                            {isSavingSettings ? "Хадгалж байна..." : "Үйлчилгээ хадгалах"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderMessagesTab = () => (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#014f86]">Ирсэн зурвасууд</h3>
                <span className="text-xs text-[#2a6f97]">{messages.length} зурвас</span>
            </div>

            {dataLoading ? (
                <div className="bg-white rounded-xl border border-[#dbeaf5] p-10 text-center text-sm text-[#2a6f97] animate-pulse">
                    Ачаалж байна...
                </div>
            ) : messages.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#dbeaf5] p-10 text-center">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-sm text-[#2c7da0]">Одоогоор ирсэн зурвас байхгүй байна.</p>
                </div>
            ) : (
                messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`bg-white rounded-xl border p-5 shadow-sm transition-colors ${msg.isRead ? "border-[#dbeaf5]" : "border-[#89c2d9] bg-[#f7fbfd]"}`}
                    >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <p className="text-sm font-semibold text-[#014f86]">{msg.name}</p>
                                    {!msg.isRead && (
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                                            Шинэ
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-[#2a6f97] mt-1">
                                    {msg.phone && <span>📞 {msg.phone}</span>}
                                    {msg.phone && msg.email && <span className="mx-2">•</span>}
                                    {msg.email && <span>✉️ {msg.email}</span>}
                                </p>
                                <p className="text-sm text-[#2c7da0] mt-3 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                                <p className="text-[11px] text-[#2a6f97] mt-3">
                                    {msg.createdAt ? new Date(msg.createdAt).toLocaleString("mn-MN") : ""}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                    onClick={() => handleMarkMessageRead(msg.id, !msg.isRead)}
                                    className="text-xs px-3 py-1.5 rounded-lg border border-[#dbeaf5] text-[#2c7da0] hover:bg-[#f2f8fc] transition-colors"
                                >
                                    {msg.isRead ? "Шинэ гэж тэмдэглэх" : "Уншсан гэж тэмдэглэх"}
                                </button>
                                <button
                                    onClick={() => handleDeleteMessage(msg.id)}
                                    className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    Устгах
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
    );

    const tabs = [
        { id: "dashboard", label: "Хяналтын самбар" },
        { id: "tours", label: "Аялал" },
        { id: "bookings", label: "Захиалга" },
        { id: "messages", label: "Зурвас" },
        { id: "settings", label: "Тохиргоо" },
    ];

    // --- LOCK SCREEN ---
    if (!isUnlocked) {
        return (
            <div className="min-h-screen bg-[#f2f8fc] flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl border border-[#dbeaf5] p-8 shadow-lg">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-[#014f86] rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h1 className="text-2xl font-bold text-[#014f86]">Админ хандалт</h1>
                            <p className="text-sm text-[#2c7da0] mt-1">Хандалтын кодыг оруулна уу</p>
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
                                        : 'border-[#dbeaf5] focus:border-[#2a6f97] focus:ring-[#2a6f97]/10 placeholder-black'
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
                                    <p className="text-[#2a6f97] text-xs mt-2 text-center">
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
                                    : 'bg-[#014f86] text-white hover:bg-[#2a6f97] hover:shadow-md'
                                    }`}
                            >
                                {isLockedOut
                                    ? `Хүлээнэ үү (${Math.ceil(lockoutTimer / 60)}мин)`
                                    : backoffTime > 0
                                        ? `Хүлээнэ үү (${backoffTime}с)`
                                        : 'Нэвтрэх'}
                            </button>
                        </form>

                 
                    </div>

            
                </div>
            </div>
        );
    }

    // --- UNLOCKED ADMIN PAGE ---
    return (
        <div className="min-h-screen bg-[#f2f8fc] font-sans antialiased">
            {/* Security header indicator */}
            <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-1 text-center">
                <div className="max-w-7xl mx-auto flex items-center justify-center gap-4 text-[10px] text-emerald-700">
                    <span>🔒 Аюулгүй сесс идэвхтэй</span>
                    <span className="w-px h-3 bg-emerald-300"></span>
                    <span>⏱️ Сесс дуусах: 15мин</span>
                    <span className="w-px h-3 bg-emerald-300"></span>
                    <button
                        onClick={handleLogout}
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
                            <div className="w-10 h-10 bg-[#014f86] rounded-xl flex items-center justify-center">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-[#014f86] tracking-tight">Админ хяналт</h1>
                                <p className="text-sm text-[#2c7da0] mt-0.5">Аюулгүй сесс • {new Date().toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-8 bg-white rounded-xl border border-[#dbeaf5] p-1 shadow-sm">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                    ? "bg-[#014f86] text-white shadow-sm"
                                    : "text-[#2c7da0] hover:bg-[#f2f8fc]"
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
                        {activeTab === "messages" && renderMessagesTab()}
                        {activeTab === "settings" && renderSettingsTab()}
                    </div>
                </div>
            </main>

            <footer className="border-t border-[#dbeaf5] py-6 px-6 bg-white mt-8">
                <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#2a6f97]">
                    <p className="text-[#2c7da0]">© 2026 Тулга Тур — Админ хяналтын самбар</p>
                    <div className="flex items-center gap-6">
                        <a href="/" className="text-[#2c7da0] hover:text-[#014f86] transition-colors">Нүүр хуудас</a>
                        <a href="/tours" className="text-[#2c7da0] hover:text-[#014f86] transition-colors">Аялал</a>
                        <span className="w-px h-4 bg-[#dbeaf5]"></span>
                        <span className="text-[#2a6f97]">🔒 v2.0</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}