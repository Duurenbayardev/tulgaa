// app/tours/[id]/page.tsx
"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Header from "@/components/Header";
import { createBooking, fetchTourById } from "@/lib/db";
import type { Tour } from "@/lib/types";

const TODAY_ISO = new Date().toISOString().split("T")[0];
const PASSENGER_STORAGE_KEY = "tulgaa_passenger_info";

// Регистрийн дугаарын эхний үсэг — аймаг / дүүргийн код
// (Улсын бүртгэлийн ерөнхий газрын албан ёсны тайлбарт үндэслэн)
const REGION_CODES = [
    { code: "А", name: "Архангай" },
    { code: "Б", name: "Баян-Өлгий" },
    { code: "В", name: "Баянхонгор" },
    { code: "Г", name: "Булган" },
    { code: "Д", name: "Говь-Алтай" },
    { code: "Е", name: "Дорноговь" },
    { code: "Ж", name: "Дорнод" },
    { code: "З", name: "Дундговь" },
    { code: "И", name: "Завхан" },
    { code: "Й", name: "Өвөрхангай" },
    { code: "К", name: "Өмнөговь" },
    { code: "Л", name: "Сүхбаатар" },
    { code: "М", name: "Сэлэнгэ" },
    { code: "Н", name: "Төв" },
    { code: "О", name: "Увс" },
    { code: "П", name: "Ховд" },
    { code: "Р", name: "Хөвсгөл" },
    { code: "С", name: "Хэнтий" },
    { code: "Т", name: "Дархан-Уул" },
    { code: "Ф", name: "Орхон" },
    { code: "Х", name: "Говьсүмбэр" },
    { code: "У", name: "Улаанбаатар хот" },
];

export default function TourDetailPage() {
    const params = useParams();
    const tourId = parseInt(params.id as string);

    const [tour, setTour] = useState<Tour | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [selectedTab, setSelectedTab] = useState("tanishuulga");
    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: true,
        align: "center",
    });
    const [currentSlide, setCurrentSlide] = useState(0);
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState<number | null>(null);
    const [adults, setAdults] = useState(1);
    const [children, setChildren] = useState(0);
    const [totalPrice, setTotalPrice] = useState(0);
    const [bookingReference, setBookingReference] = useState("");
    const [bookingComplete, setBookingComplete] = useState(false);
    const [agreeContract, setAgreeContract] = useState(false);
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);
    const [isCreatingBooking, setIsCreatingBooking] = useState(false);
    const [bookedAt, setBookedAt] = useState("");

    // Passenger info form state
    const [passengerInfo, setPassengerInfo] = useState({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        registerNumber: "",
        birthDate: "",
        passportNumber: "",
        passportExpiry: "",
        passportFile: null as File | null,
    });
    const [passengerErrors, setPassengerErrors] = useState<Record<string, string>>({});

    // Load tour from Supabase
    useEffect(() => {
        if (Number.isNaN(tourId)) return;
        let cancelled = false;
        fetchTourById(tourId)
            .then((t) => {
                if (!cancelled && t) setTour(t);
            })
            .catch((err) => {
                if (!cancelled) {
                    setLoadError(err instanceof Error ? err.message : "Аялал ачаалахад алдаа гарлаа");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [tourId]);

    // Persist passenger info to localStorage so returning users
    // don't have to re-type it. File uploads are not persisted.
    useEffect(() => {
        const rest = {
            firstName: passengerInfo.firstName,
            lastName: passengerInfo.lastName,
            phone: passengerInfo.phone,
            email: passengerInfo.email,
            registerNumber: passengerInfo.registerNumber,
            birthDate: passengerInfo.birthDate,
            passportNumber: passengerInfo.passportNumber,
            passportExpiry: passengerInfo.passportExpiry,
        };
        try {
            window.localStorage.setItem(PASSENGER_STORAGE_KEY, JSON.stringify(rest));
        } catch {
            /* storage unavailable — ignore */
        }
    }, [passengerInfo]);

    // Restore previously saved passenger info (after hydration)
    useEffect(() => {
        let cancelled = false;
        Promise.resolve().then(() => {
            if (cancelled) return;
            try {
                const raw = window.localStorage.getItem(PASSENGER_STORAGE_KEY);
                if (!raw) return;
                const saved = JSON.parse(raw) as Record<string, unknown>;
                setPassengerInfo((prev) => {
                    const next = { ...prev };
                    for (const key of ["firstName", "lastName", "phone", "email", "registerNumber", "birthDate", "passportNumber", "passportExpiry"] as const) {
                        if (typeof saved[key] === "string") next[key] = saved[key] as string;
                    }
                    return next;
                });
            } catch {
                /* corrupted storage — ignore */
            }
        });
        return () => {
            cancelled = true;
        };
    }, []);

    // Use tour's actual departure dates
    const availableDates = (tour?.departureDates ?? []).map(d => ({
        date: d.date,
        seats: d.seats,
        day: d.day,
    }));

    // Auto-scroll for carousel
    useEffect(() => {
        if (!emblaApi) return;
        const interval = setInterval(() => {
            if (emblaApi.canScrollNext()) {
                emblaApi.scrollNext();
            } else {
                emblaApi.scrollTo(0);
            }
        }, 4000);
        return () => clearInterval(interval);
    }, [emblaApi]);

    useEffect(() => {
        if (!emblaApi) return;
        emblaApi.on("select", () => {
            setCurrentSlide(emblaApi.selectedScrollSnap());
        });
    }, [emblaApi]);

    // Calculate total price with fee
    useEffect(() => {
        if (!tour) return;
        const adultPrice = tour.price;
        const childUnit = tour.childPrice > 0 ? tour.childPrice : Math.round(tour.price * 0.85);
        const subtotal = (adults * adultPrice) + (children * childUnit);
        const fee = Math.round(subtotal * 0.01);
        setTotalPrice(subtotal + fee);
    }, [adults, children, tour]);

    // All hooks above this line — early returns only after they have run
    if (loading) {
        return (
            <div className="min-h-screen bg-white font-sans antialiased">
                <Header currentPage="tours" />
                <div className="pt-32 pb-40 flex flex-col items-center justify-center gap-4">
                    <div className="w-10 h-10 border-4 border-[#dbeaf5] border-t-[#014f86] rounded-full animate-spin" />
                    <p className="text-sm text-[#2c7da0] tracking-wide">Аяллын мэдээлэл ачаалж байна...</p>
                </div>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="min-h-screen bg-white font-sans antialiased">
                <Header currentPage="tours" />
                <div className="pt-32 pb-40 max-w-md mx-auto px-6 text-center">
                    <div className="text-4xl mb-4">⚠️</div>
                    <h1 className="text-lg font-medium text-[#014f86]">Ачаалахад алдаа гарлаа</h1>
                    <p className="text-sm text-[#2c7da0] mt-2">{loadError}</p>
                </div>
            </div>
        );
    }

    // If tour not found, show 404
    if (!tour) {
        notFound();
    }

    // Регистрийн дугаарыг бүтэц хэсгүүдэд задлах: [аймаг үсэг][сум үсэг][8 орон]
    const regMatch = passengerInfo.registerNumber.match(/^([А-ЯЁӨҮ])?([А-ЯЁӨҮ])?(\d*)$/u);
    const regLetter1 = regMatch?.[1] ?? "";
    const regLetter2 = regMatch?.[2] ?? "";
    const regDigits = regMatch?.[3] ?? "";

    const setRegPart = (part: 1 | 2 | 3, value: string) => {
        let v = value;
        if (part === 2) v = v.replace(/[^А-ЯЁӨҮа-яёөү]/gu, "").toUpperCase().slice(0, 1);
        if (part === 3) v = v.replace(/\D/g, "").slice(0, 8);
        setPField(
            "registerNumber",
            `${part === 1 ? v : regLetter1}${part === 2 ? v : regLetter2}${part === 3 ? v : regDigits}`
        );
    };

    const validatePassenger = () => {
        const errs: Record<string, string> = {};
        const nameRe = /^[\p{L}][\p{L}\s'-]+$/u;
        if (!passengerInfo.firstName.trim()) errs.firstName = "Нэрээ оруулна уу";
        else if (!nameRe.test(passengerInfo.firstName.trim())) errs.firstName = "Зөвхөн үсэг оруулна уу (хамгийн багадаа 2 үсэг)";
        if (!passengerInfo.lastName.trim()) errs.lastName = "Овогоо оруулна уу";
        else if (!nameRe.test(passengerInfo.lastName.trim())) errs.lastName = "Зөвхөн үсэг оруулна уу (хамгийн багадаа 2 үсэг)";
        const phone = passengerInfo.phone.replace(/[\s-]/g, "");
        if (!phone) errs.phone = "Утасны дугаараа оруулна уу";
        else if (!/^(\+?976)?\d{8}$/.test(phone)) errs.phone = "8 оронтой дугаар оруулна уу (жишээ: 99887766)";
        if (!passengerInfo.email.trim()) errs.email = "И-мэйл хаягаа оруулна уу";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(passengerInfo.email.trim())) errs.email = "Хүчинтэй и-мэйл хаяг оруулна уу";
        if (!passengerInfo.registerNumber.trim()) errs.registerNumber = "Регистрийн дугаараа оруулна уу";
        else if (!/^[А-ЯЁӨҮ]{2}\d{8}$/u.test(passengerInfo.registerNumber.trim())) errs.registerNumber = "Формат буруу — аймаг/дүүргийн үсэг, сум/хорооны үсэг сонгож, 8 оронтой тоог бичнэ үү";
        if (!passengerInfo.birthDate) errs.birthDate = "Төрсөн огноогоо оруулна уу";
        else {
            const bd = new Date(passengerInfo.birthDate);
            if (Number.isNaN(bd.getTime())) errs.birthDate = "Огнооны формат буруу байна";
            else if (bd > new Date()) errs.birthDate = "Төрсөн огноо ирээдүй байх боломжгүй";
            else if (bd < new Date(1900, 0, 1)) errs.birthDate = "Төрсөн огноо буруу байна";
        }
        if (passengerInfo.passportNumber.trim() && !/^[A-Z0-9]{6,12}$/i.test(passengerInfo.passportNumber.trim())) errs.passportNumber = "6-12 латин үсэг/тоо (жишээ: AA1234567)";
        if (passengerInfo.passportExpiry) {
            const exp = new Date(passengerInfo.passportExpiry);
            const minExpiry = new Date();
            minExpiry.setMonth(minExpiry.getMonth() + 6);
            if (Number.isNaN(exp.getTime())) errs.passportExpiry = "Огнооны формат буруу байна";
            else if (exp <= minExpiry) errs.passportExpiry = "Паспорт аяллын дараа дор хаяж 6 сар хүчинтэй байх ёстой";
        }
        return errs;
    };

    const setPField = (field: string, value: string | File) => {
        setPassengerInfo((prev) => ({ ...prev, [field]: value }));
        setPassengerErrors((prev) => {
            if (!prev[field]) return prev;
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const passengerInputCls = (field: string) =>
        `w-full px-4 py-2.5 text-[#014f86] placeholder:text-[#2a6f97] border ${passengerErrors[field] ? "border-[#e74c3c] bg-[#fef2f2]/40" : "border-[#dbeaf5]"} rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-white`;

    const pErr = (field: string) => passengerErrors[field]
        ? <p className="text-xs text-[#e74c3c] mt-1">⚠ {passengerErrors[field]}</p>
        : null;

    const remainingSeats = selectedDate !== null ? (availableDates[selectedDate]?.seats ?? 0) : 0;
    const totalPax = adults + children;

    const handleDateSelect = (index: number) => {
        const target = availableDates[index];
        if (!target || target.seats <= 0) return;
        setSelectedDate(index);
        const seats = target.seats;
        const newAdults = Math.max(1, Math.min(adults, seats));
        setAdults(newAdults);
        setChildren(Math.max(0, Math.min(children, seats - newAdults)));
    };

    const handleNextStep = async () => {
        if (currentStep === 1) {
            if (selectedDate === null) {
                alert("Явах огноогоо сонгоно уу!");
                return;
            }
            if (adults < 1) {
                alert("Хамгийн багадаа 1 том хүн байх ёстой!");
                return;
            }
            const seatsLeft = availableDates[selectedDate]?.seats ?? 0;
            if (seatsLeft <= 0) {
                alert("Сонгосон огнооны суудал дууссан байна. Өөр огноо сонгоно уу!");
                return;
            }
            if (adults + children > seatsLeft) {
                alert(`Сонгосон огноонд зөвхөн ${seatsLeft} суудал үлдсэн байна!`);
                return;
            }
            setCurrentStep(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 2) {
            const errs = validatePassenger();
            if (Object.keys(errs).length > 0) {
                setPassengerErrors(errs);
                alert("Талбаруудыг зөв бөглөнө үү!");
                return;
            }
            setPassengerErrors({});
            setCurrentStep(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 3) {
            if (!agreeContract) {
                alert("Гэрээний нөхцөлийг зөвшөөрнө үү!");
                return;
            }

            // Create the booking in Supabase once; going back and forth
            // re-uses the same reference instead of duplicating it.
            if (!bookingReference) {
                if (!tour || selectedDate === null) return;
                setIsCreatingBooking(true);
                try {
                    const { reference } = await createBooking({
                        tourId: tour.id,
                        departureIndex: selectedDate,
                        firstName: passengerInfo.firstName,
                        lastName: passengerInfo.lastName,
                        email: passengerInfo.email,
                        phone: passengerInfo.phone,
                        registerNumber: passengerInfo.registerNumber,
                        birthDate: passengerInfo.birthDate,
                        passportNumber: passengerInfo.passportNumber,
                        passportExpiry: passengerInfo.passportExpiry,
                        adults,
                        children,
                        totalPrice,
                    });
                    setBookingReference(reference);
                } catch (err) {
                    alert(`❌ Захиалга хийхэд алдаа гарлаа:\n${err instanceof Error ? err.message : "Дахин оролдоно уу"}`);
                    return;
                } finally {
                    setIsCreatingBooking(false);
                }
            }
            setCurrentStep(4);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 4) {
            if (!paymentConfirmed) {
                alert("Төлбөр хийсэн эсэхээ баталгаажуулна уу!");
                return;
            }
            setBookedAt(new Date().toISOString());
            setBookingComplete(true);
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const formatPrice = (price: number) => {
        return price.toLocaleString() + "₮";
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setPassengerInfo({ ...passengerInfo, passportFile: e.target.files[0] });
        }
    };

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    // If booking is complete, show receipt
    if (bookingComplete) {
        const selectedDateStr = selectedDate !== null ? availableDates[selectedDate]?.date ?? "" : "";
        const totalAdults = adults;
        const totalChildren = children;
        const childUnit = tour.childPrice > 0 ? tour.childPrice : Math.round(tour.price * 0.85);
        const subtotal = (totalAdults * tour.price) + (totalChildren * childUnit);
        const fee = Math.round(subtotal * 0.01);
        const bookedAtStr = bookedAt
            ? new Date(bookedAt).toLocaleDateString('mn-MN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : "";

        return (
            <div className="min-h-screen bg-white font-sans antialiased">
                <Header currentPage="tours" />
                <main className="pt-24 pb-12">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-[#dbeaf5]">
                            <div className="bg-[#014f86] px-6 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-[#2a6f97] rounded-full flex items-center justify-center flex-shrink-0">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h1 className="text-white font-bold text-lg tracking-wide">ЗАХИАЛГА БАТАЛГААЖЛАА</h1>
                                        <p className="text-[#89c2d9] text-xs">Таны аялал амжилттай бүртгэгдлээ</p>
                                    </div>
                                </div>
                                <div className="text-left sm:text-right">
                                    <p className="text-[#89c2d9] text-[10px] uppercase tracking-wider">Захиалгын дугаар</p>
                                    <p className="text-white font-mono text-sm font-bold">{bookingReference}</p>
                                </div>
                            </div>

                            <div className="p-6 sm:p-8">
                                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#dbeaf5]">
                                    <div className="flex items-center gap-3">
                                        <div className="w-3 h-3 rounded-full bg-[#468faf] animate-pulse"></div>
                                        <span className="text-sm font-semibold text-[#014f86]">Захиалга амжилттай хийгдлээ 🎉</span>
                                    </div>
                                    <span className="text-xs text-[#2a6f97]">{bookedAtStr}</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-5">
                                        <div>
                                            <h3 className="text-[10px] font-bold text-[#2a6f97] uppercase tracking-wider mb-2">Аялалын мэдээлэл</h3>
                                            <div className="bg-[#f2f8fc] rounded-xl p-4 space-y-2 border border-[#dbeaf5]">
                                                <p className="font-semibold text-[#014f86] text-sm">{tour.title}</p>
                                                <div className="flex items-center gap-2 text-xs text-[#2c7da0]">
                                                    <svg className="w-3.5 h-3.5 text-[#2c7da0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {tour.location}
                                                </div>
                                                <div className="flex items-center gap-4 text-xs">
                                                    <span className="flex items-center gap-1 text-[#2c7da0]">
                                                        <svg className="w-3.5 h-3.5 text-[#2c7da0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        {selectedDateStr}
                                                    </span>
                                                    <span className="flex items-center gap-1 text-[#2c7da0]">
                                                        <svg className="w-3.5 h-3.5 text-[#2c7da0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                        </svg>
                                                        {tour.daysDisplay}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <h3 className="text-[10px] font-bold text-[#2a6f97] uppercase tracking-wider mb-2">Зорчигчийн мэдээлэл</h3>
                                            <div className="bg-[#f2f8fc] rounded-xl p-4 space-y-2 border border-[#dbeaf5]">
                                                <p className="font-medium text-[#014f86] text-sm">{passengerInfo.firstName || '-'} {passengerInfo.lastName || ''}</p>
                                                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                                                    <span className="text-[#2a6f97]">Утас:</span>
                                                    <span className="text-[#014f86]">{passengerInfo.phone || '-'}</span>
                                                    <span className="text-[#2a6f97]">И-мэйл:</span>
                                                    <span className="text-[#014f86] truncate">{passengerInfo.email || '-'}</span>
                                                    <span className="text-[#2a6f97]">Регистр:</span>
                                                    <span className="text-[#014f86]">{passengerInfo.registerNumber || '-'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-[10px] font-bold text-[#2a6f97] uppercase tracking-wider mb-2">Төлбөрийн дэлгэрэнгүй</h3>
                                        <div className="bg-[#f2f8fc] rounded-xl p-4 border border-[#dbeaf5]">
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-[#2c7da0]">Том хүн × {totalAdults}</span>
                                                    <span className="text-[#014f86]">{formatPrice(tour.price * totalAdults)}</span>
                                                </div>
                                                {totalChildren > 0 && (
                                                    <div className="flex justify-between text-sm">
                                                        <span className="text-[#2c7da0]">Хүүхэд × {totalChildren}</span>
                                                        <span className="text-[#014f86]">{formatPrice(childUnit * totalChildren)}</span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between text-sm border-t border-[#dbeaf5] pt-2">
                                                    <span className="text-[#2c7da0]">Нийт</span>
                                                    <span className="text-[#014f86] font-medium">{formatPrice(subtotal)}</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-[#2c7da0]">Онлайн шимтгэл (1%)</span>
                                                    <span className="text-[#014f86]">+{formatPrice(fee)}</span>
                                                </div>
                                                <div className="flex justify-between border-t-2 border-[#014f86] pt-3 mt-2">
                                                    <span className="text-base font-bold text-[#014f86]">НИЙТ ТӨЛӨХ</span>
                                                    <span className="text-lg font-bold text-[#014f86]">{formatPrice(totalPrice)}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-[#f2f8fc] rounded-xl p-4 border border-[#dbeaf5] mt-3">
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-[#2c7da0]">Төлбөрийн төлөв</span>
                                                    <span className="text-[#2a6f97] font-medium">Хүлээгдэж байна ⏳</span>
                                                </div>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-[#2c7da0]">Гүйлгээний утга:</span>
                                                    <span className="text-[#014f86] font-mono">ВК{bookingReference}</span>
                                                </div>
                                            </div>
                                            <p className="text-[11px] text-[#2a6f97] mt-2 pt-2 border-t border-[#dbeaf5]">
                                                Төлбөр шалгагдсаны дараа менежер таны захиалгыг баталгаажуулна.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-[#dbeaf5] flex flex-col sm:flex-row gap-3 justify-between items-center">
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => window.print()}
                                            className="px-5 py-2.5 text-sm font-medium text-[#014f86] border border-[#dbeaf5] rounded-xl hover:bg-[#f2f8fc] transition-colors flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                            </svg>
                                            Хэвлэх
                                        </button>
                                        <button
                                            onClick={() => {
                                                const receiptText = `Захиалгын дугаар: ${bookingReference}\nАялал: ${tour.title}\nОгноо: ${selectedDateStr}\nЗорчигч: ${passengerInfo.firstName} ${passengerInfo.lastName}\nНийт дүн: ${formatPrice(totalPrice)}`;
                                                navigator.clipboard.writeText(receiptText);
                                                alert('Баримт хуулагдлаа!');
                                            }}
                                            className="px-5 py-2.5 text-sm font-medium text-[#014f86] border border-[#dbeaf5] rounded-xl hover:bg-[#f2f8fc] transition-colors flex items-center gap-2"
                                        >
                                            <svg className="w-4 h-4 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                            </svg>
                                            Хуулах
                                        </button>
                                    </div>
                                    <div className="flex gap-3">
                                        <a href={`/tours/${tour.id}`} className="px-6 py-2.5 text-sm font-medium text-[#014f86] border border-[#dbeaf5] rounded-xl hover:bg-[#f2f8fc] transition-colors">
                                            Аялал руу буцах
                                        </a>
                                        <a href="/" className="px-6 py-2.5 text-sm font-medium bg-[#014f86] text-white rounded-xl hover:bg-[#2a6f97] transition-colors">
                                            Нүүр хуудас
                                        </a>
                                    </div>
                                </div>

                                <div className="mt-4 text-center">
                                    <p className="text-[10px] text-[#2a6f97]">Захиалга баталгаажсаны дараа мэдэгдлийг таны имэйл хаяг руу илгээнэ.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f2f8fc] font-sans antialiased">
            <Header currentPage="tours" />

            <main className="pt-20">
                {/* Progress Bar - Simple line */}
                {/* Progress Bar - With step labels and progress line */}
                <div className="bg-white border-b border-[#dbeaf5] px-4 sm:px-6 lg:px-8 py-4">
                    <div className="max-w-3xl mx-auto">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-[#014f86]">
                                {currentStep === 1 && "Аялал сонгох"}
                                {currentStep === 2 && "Мэдээлэл"}
                                {currentStep === 3 && "Гэрээ"}
                                {currentStep === 4 && "Төлбөр"}
                            </span>
                            <span className="text-xs text-[#2a6f97]">
                                {currentStep} / 4
                            </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#dbeaf5] rounded-full overflow-hidden">
                            <div
                                className="h-full bg-[#014f86] rounded-full transition-all duration-500 ease-in-out"
                                style={{ width: `${(currentStep / 4) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Step 1: Date & Passenger Selection */}
                {currentStep === 1 && (
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="flex flex-col lg:flex-row gap-8">
                            {/* Left Column - Image + Tour Info */}
                            <div className="flex-1">
                                {/* Image Carousel - Using aspect ratio */}
                                <div className="relative w-full rounded-2xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
                                    <div className="w-full h-full" ref={emblaRef}>
                                        <div className="flex h-full">
                                            {tour.images.map((img, index) => (
                                                <div key={index} className="relative min-w-full h-full flex-shrink-0">
                                                    <Image
                                                        src={img}
                                                        alt={`${tour.title} - ${index + 1}`}
                                                        fill
                                                        className="object-cover"
                                                        sizes="(max-width: 768px) 100vw, 50vw"
                                                        priority={index === 0}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                                        {tour.images.map((_, index) => (
                                            <button
                                                key={index}
                                                className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentSlide ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/70'
                                                    }`}
                                                onClick={() => emblaApi?.scrollTo(index)}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Tour Title & Info */}
                                <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 mt-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-[10px] font-medium text-[#2a6f97] tracking-wider uppercase bg-[#e3f1fa] px-3 py-1 rounded-full">
                                                    {tour.destination}
                                                </span>
                                                <span className="text-[10px] text-[#2a6f97]">•</span>
                                                <span className="text-[10px] text-[#2c7da0]">{tour.daysDisplay}</span>
                                            </div>
                                            <h1 className="text-xl sm:text-2xl font-medium text-[#014f86] tracking-wide">
                                                {tour.title}
                                            </h1>
                                            <p className="text-sm text-[#2c7da0] mt-1 flex items-center gap-2">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                {tour.location}
                                            </p>
                                            <div className="flex items-center gap-4 mt-2">
                                                <div className="flex items-center gap-1 text-sm">
                                                    <span className="text-[#f59e0b]">★★★★★</span>
                                                    <span className="ml-1 font-medium text-[#014f86]">{tour.rating}</span>
                                                    <span className="text-[#2a6f97]">({tour.reviews})</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button
                                                onClick={() => copyToClipboard(window.location.href, "share")}
                                                title={copiedField === "share" ? "Холбоос хуулагдлаа" : "Холбоос хуулах"}
                                                className="p-2 rounded-full border border-[#dbeaf5] hover:border-[#014f86] hover:bg-[#f2f8fc] transition-colors"
                                            >
                                                {copiedField === "share" ? (
                                                    <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                ) : (
                                                    <svg className="w-5 h-5 text-[#014f86]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.368-2.684 3 3 0 00-5.368 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                                    </svg>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="bg-white rounded-2xl border border-[#dbeaf5] overflow-hidden mt-4">
                                    <div className="flex overflow-x-auto border-b border-[#dbeaf5]">
                                        {[
                                            { id: "tanishuulga", label: "Танилцуулга" },
                                            { id: "hotelever", label: "Хөтөлбөр" },
                                            { id: "bagtsan", label: "Багтсан зүйлс" },
                                        ].map((tab) => (
                                            <button
                                                key={tab.id}
                                                onClick={() => setSelectedTab(tab.id)}
                                                className={`px-4 py-3 text-xs font-medium whitespace-nowrap tracking-wide transition-colors duration-200 border-b-2 ${selectedTab === tab.id
                                                    ? 'border-[#014f86] text-[#014f86]'
                                                    : 'border-transparent text-[#2c7da0] hover:text-[#014f86]'
                                                    }`}
                                            >
                                                {tab.label}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="p-4 max-h-64 overflow-y-auto">
                                        {selectedTab === "tanishuulga" && (
                                            <p className="text-sm text-[#2c7da0] leading-relaxed">{tour.description}</p>
                                        )}
                                        {selectedTab === "hotelever" && (
                                            <div className="space-y-3">
                                                {tour.itinerary.slice(0, 4).map((day, idx) => (
                                                    <div key={idx} className="border-l-2 border-[#a9d6e5] pl-3">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-medium text-[#2a6f97]">{day.day}</span>
                                                            <span className="text-sm font-medium text-[#014f86]">{day.title}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                                {tour.itinerary.length > 4 && (
                                                    <p className="text-xs text-[#2a6f97]">+ {tour.itinerary.length - 4} өдөр</p>
                                                )}
                                            </div>
                                        )}
                                        {selectedTab === "bagtsan" && (
                                            <ul className="grid grid-cols-2 gap-1 text-sm text-[#2c7da0]">
                                                {tour.included.slice(0, 6).map((item, idx) => (
                                                    <li key={idx} className="flex items-center gap-1 text-xs">✓ {item}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Booking Form */}
                            <div className="lg:w-96 flex-shrink-0">
                                <div className="bg-white rounded-2xl border border-[#dbeaf5] p-6 sticky top-24 shadow-sm">
                                    <h3 className="text-base font-bold text-[#014f86] mb-4">Явах огноо сонгох</h3>
                                    <div className="space-y-2 mb-6 max-h-52 overflow-y-auto pr-1">
                                        {availableDates.map((date, index) => {
                                            const soldOut = date.seats <= 0;
                                            const isSelected = selectedDate === index;
                                            return (
                                                <button
                                                    key={index}
                                                    onClick={() => handleDateSelect(index)}
                                                    disabled={soldOut}
                                                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${isSelected
                                                        ? 'border-[#014f86] bg-[#e3f1fa] ring-2 ring-[#014f86]/20'
                                                        : soldOut
                                                            ? 'border-[#dbeaf5] bg-[#f7fbfd] opacity-60 cursor-not-allowed'
                                                            : 'border-[#dbeaf5] hover:border-[#89c2d9] hover:bg-[#f2f8fc]'
                                                        }`}
                                                >
                                                    <div className="text-left">
                                                        <span className={`text-sm font-medium ${soldOut ? "text-[#2a6f97]" : "text-[#014f86]"}`}>{date.date}</span>
                                                        <span className="block text-[10px] text-[#2a6f97]">{date.day}</span>
                                                    </div>
                                                    {soldOut ? (
                                                        <span className="text-xs font-semibold text-[#e74c3c]">Дууссан</span>
                                                    ) : (
                                                        <span className="text-xs text-[#2c7da0]">{date.seats} суудал</span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <div className="border-t border-[#dbeaf5] pt-4 mb-4">
                                        <h4 className="text-sm font-medium text-[#014f86] mb-3">Аялагчдын тоо</h4>
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-sm font-medium text-[#014f86]">Том хүн</span>
                                                    <span className="block text-xs text-[#2c7da0]">{formatPrice(tour.price)}</span>
                                                </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setAdults(Math.max(1, adults - 1))}
                                                    disabled={adults <= 1}
                                                    className="w-8 h-8 rounded-full border border-[#dbeaf5] hover:border-[#014f86] hover:bg-[#f2f8fc] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                                                >−</button>
                                                <span className="w-6 text-center font-medium text-[#014f86]">{adults}</span>
                                                <button
                                                    onClick={() => setAdults(adults + 1)}
                                                    disabled={totalPax >= remainingSeats}
                                                    className="w-8 h-8 rounded-full border border-[#dbeaf5] hover:border-[#014f86] hover:bg-[#f2f8fc] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                                                >+</button>
                                            </div>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-sm font-medium text-[#014f86]">Хүүхэд</span>
                                                    <span className="block text-xs text-[#2c7da0]">2-11 нас · {formatPrice(Math.round(tour.price * 0.85))}</span>
                                                </div>
                                            <div className="flex items-center gap-3">
                                                <button
                                                    onClick={() => setChildren(Math.max(0, children - 1))}
                                                    disabled={children <= 0}
                                                    className="w-8 h-8 rounded-full border border-[#dbeaf5] hover:border-[#014f86] hover:bg-[#f2f8fc] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                                                >−</button>
                                                <span className="w-6 text-center font-medium text-[#014f86]">{children}</span>
                                                <button
                                                    onClick={() => setChildren(children + 1)}
                                                    disabled={totalPax >= remainingSeats}
                                                    className="w-8 h-8 rounded-full border border-[#dbeaf5] hover:border-[#014f86] hover:bg-[#f2f8fc] transition-colors flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                                                >+</button>
                                            </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="border-t border-[#dbeaf5] pt-4 mb-4">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-[#2c7da0]">Нийт үнэ</span>
                                            <span className="font-bold text-[#014f86] text-lg">{formatPrice(totalPrice)}</span>
                                        </div>
                                    </div>

                                    {remainingSeats > 0 && totalPax > remainingSeats && (
                                        <p className="text-xs text-[#e74c3c] mb-3">Сонгосон огноонд зөвхөн {remainingSeats} суудал үлдсэн!</p>
                                    )}

                                    <button
                                        onClick={handleNextStep}
                                        disabled={selectedDate === null || remainingSeats < totalPax}
                                        className={`w-full py-3.5 rounded-xl font-bold tracking-wide transition-all ${selectedDate !== null && remainingSeats >= totalPax ? 'bg-[#014f86] text-white hover:bg-[#2a6f97] hover:shadow-md hover:scale-[1.02]' : 'bg-[#dbeaf5] text-[#2a6f97] cursor-not-allowed'}`}
                                    >
                                        {selectedDate === null ? "Огноо сонгоно уу" : remainingSeats < totalPax ? "Суудал хүрэлцэхгүй байна" : "Үргэлжлүүлэх →"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Steps 2, 3, 4 - Full page layout */}
                {(currentStep === 2 || currentStep === 3 || currentStep === 4) && (
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="bg-white rounded-3xl border border-[#dbeaf5] p-6 sm:p-8 shadow-sm">
                            {/* Step 2: Passenger Information */}
                            {currentStep === 2 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#014f86]">Зорчигчийн мэдээлэл</h2>
                                        <p className="text-sm text-[#2c7da0] mt-1">Аяллын мэдээлэл, билет авах хүний мэдээллийг бөглөнө үү. (Од *-той талбарууд заавал бөглөнө)</p>
                                        <p className="text-[11px] text-[#2a6f97] mt-1">Мэдээлэл энэ төхөөрөмждөө автоматаар хадгалагдаж, дараагийн захиалгад ашиглагдана.</p>
                                    </div>
                                    {Object.keys(passengerErrors).length > 0 && (
                                        <div className="mb-4 bg-[#fef2f2] border border-[#e74c3c]/30 rounded-xl px-4 py-3">
                                            <p className="text-sm font-semibold text-[#c0392b] mb-1">Дутуу эсвэл буруу мэдээлэл байна:</p>
                                            <ul className="list-disc list-inside text-xs text-[#c0392b] space-y-0.5">
                                                {Object.values(passengerErrors).map((msg, i) => <li key={i}>{msg}</li>)}
                                            </ul>
                                        </div>
                                    )}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Нэр <span className="text-[#e74c3c]">*</span></label>
                                            <input type="text" required value={passengerInfo.firstName} onChange={(e) => setPField("firstName", e.target.value)} placeholder="Бат" className={passengerInputCls("firstName")} />
                                            {pErr("firstName")}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Овог <span className="text-[#e74c3c]">*</span></label>
                                            <input type="text" required value={passengerInfo.lastName} onChange={(e) => setPField("lastName", e.target.value)} placeholder="Болд" className={passengerInputCls("lastName")} />
                                            {pErr("lastName")}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Утас <span className="text-[#e74c3c]">*</span></label>
                                            <input type="tel" required value={passengerInfo.phone} onChange={(e) => setPField("phone", e.target.value)} placeholder="99887766" className={passengerInputCls("phone")} />
                                            {pErr("phone")}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">И-мэйл <span className="text-[#e74c3c]">*</span></label>
                                            <input type="email" required value={passengerInfo.email} onChange={(e) => setPField("email", e.target.value)} placeholder="example@gmail.com" className={passengerInputCls("email")} />
                                            {pErr("email")}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Регистрийн дугаар <span className="text-[#e74c3c]">*</span></label>
                                            <div className="flex gap-2">
                                                <select
                                                    value={regLetter1}
                                                    onChange={(e) => setRegPart(1, e.target.value)}
                                    title="Төрсэн аймаг / дүүргийн код"
                                                    className={`${passengerInputCls("registerNumber")} w-24 flex-shrink-0 appearance-none`}
                                                >
                                                    <option value="">—</option>
                                                    {REGION_CODES.map((r) => (
                                                        <option key={r.code} value={r.code}>{r.code} · {r.name}</option>
                                                    ))}
                                                </select>
                                                <input
                                                    type="text"
                                                    required
                                                    maxLength={1}
                                                    value={regLetter2}
                                                    onChange={(e) => setRegPart(2, e.target.value)}
                                                    title="Сум / хорооны код"
                                                    placeholder="С"
                                                    className="w-12 flex-shrink-0 px-0 py-2.5 text-center text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-white"
                                                />
                                                <input
                                                    type="text"
                                                    inputMode="numeric"
                                                    required
                                                    value={regDigits}
                                                    onChange={(e) => setRegPart(3, e.target.value)}
                                                    placeholder="12345678"
                                                    className="flex-1 min-w-0 px-3 py-2.5 text-[#014f86] placeholder:text-[#2a6f97] border border-[#dbeaf5] rounded-xl focus:outline-none focus:border-[#014f86] focus:ring-2 focus:ring-[#014f86]/10 transition-all bg-white"
                                                />
                                            </div>
                                            {pErr("registerNumber") ?? <p className="text-[10px] text-[#2a6f97] mt-1">Аймаг/дүүрэг сонгож, сум/хорооны үсэг + төрсөн огнооны 8 орон</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Төрсөн огноо <span className="text-[#e74c3c]">*</span></label>
                                            <input type="date" required max={TODAY_ISO} value={passengerInfo.birthDate} onChange={(e) => setPField("birthDate", e.target.value)} className={passengerInputCls("birthDate")} />
                                            {pErr("birthDate")}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Паспортын дугаар</label>
                                            <input type="text" value={passengerInfo.passportNumber} onChange={(e) => setPField("passportNumber", e.target.value)} placeholder="AA1234567" className={passengerInputCls("passportNumber")} />
                                            {pErr("passportNumber") ?? <p className="text-[10px] text-[#2a6f97] mt-1">Заавал биш — Латин үсэг, тоо 6-12 тэмдэгт</p>}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#014f86] mb-1">Паспорт дуусах огноо</label>
                                            <input type="date" value={passengerInfo.passportExpiry} onChange={(e) => setPField("passportExpiry", e.target.value)} className={passengerInputCls("passportExpiry")} />
                                            {pErr("passportExpiry") ?? <p className="text-[10px] text-[#2a6f97] mt-1">Заавал биш</p>}
                                        </div>
                                    </div>
                                    <div className="mt-4 border-2 border-dashed border-[#dbeaf5] rounded-xl p-6 text-center hover:border-[#014f86] transition-colors bg-[#f7fbfd]">
                                        <input type="file" id="passportFile" onChange={handleFileUpload} accept=".jpg,.jpeg,.png,.pdf" className="hidden" />
                                        <label htmlFor="passportFile" className="cursor-pointer">
                                            <div className="flex flex-col items-center gap-2">
                                                <svg className="w-10 h-10 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <span className="text-sm font-medium text-[#014f86]">Паспортын зураг сонгох</span>
                                                <span className="text-xs text-[#2a6f97]">JPG, PNG, PDF · 15MB хүртэл (нэмэлт)</span>
                                                {passengerInfo.passportFile && (
                                                    <span className="text-xs text-[#2a6f97] font-medium">✅ {passengerInfo.passportFile.name}</span>
                                                )}
                                            </div>
                                        </label>
                                    </div>
                                    <div className="flex gap-3 mt-6">
                                        <button onClick={handlePrevStep} className="px-6 py-2.5 border border-[#dbeaf5] text-[#014f86] font-medium rounded-xl hover:bg-[#f2f8fc] transition-colors">Буцах</button>
                                        <button onClick={handleNextStep} className="flex-1 py-2.5 bg-[#014f86] text-white font-bold rounded-xl hover:bg-[#2a6f97] transition-all hover:shadow-md">Үргэлжлүүлэх →</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Contract */}
                            {currentStep === 3 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#014f86]">Аяллын гэрээ</h2>
                                        <p className="text-sm text-[#2c7da0] mt-1">Аяллын нөхцөл, гэрээг уншиж зөвшөөрнө үү.</p>
                                    </div>
                                    <div className="bg-[#f2f8fc] rounded-xl border border-[#dbeaf5] p-4 sm:p-6 max-h-80 overflow-y-auto mb-6 text-sm text-[#2c7da0] leading-relaxed space-y-4">
                                        <div className="border-b border-[#dbeaf5] pb-4">
                                            <h4 className="font-bold text-[#014f86] text-base mb-2">1. Ерөнхий нөхцөл</h4>
                                            <p className="text-[#2c7da0]">Энэхүү гэрээ нь Монгол Аялал ХХК (цаашид "Зохион байгуулагч") болон аялагч (цаашид "Үйлчлүүлэгч") хооронд байгуулагдаж буй аяллын үйлчилгээний гэрээ юм.</p>
                                        </div>
                                        <div className="border-b border-[#dbeaf5] pb-4">
                                            <h4 className="font-bold text-[#014f86] text-base mb-2">2. Төлбөр болон үнийн нөхцөл</h4>
                                            <p className="text-[#2c7da0]">Аяллын үнийн дүн нь <strong className="text-[#014f86]">{formatPrice(totalPrice)}</strong> бөгөөд үүнд:</p>
                                            <ul className="list-disc list-inside mt-1 space-y-1 ml-2 text-[#2c7da0]">
                                                <li>Агаарын тийз (УБ-аас буцах)</li>
                                                <li>Зочид буудлын байр (4 од)</li>
                                                <li>Өдөрт 3 хоол</li>
                                                <li>Мэргэжлийн хөтөчийн үйлчилгээ</li>
                                                <li>Тээврийн хэрэгсэл</li>
                                                <li>Аяллын даатгал</li>
                                            </ul>
                                        </div>
                                        <div className="border-b border-[#dbeaf5] pb-4">
                                            <h4 className="font-bold text-[#014f86] text-base mb-2">3. Цуцлах нөхцөл</h4>
                                            <ul className="list-disc list-inside space-y-1 ml-2 text-[#2c7da0]">
                                                <li><strong>14 хоногийн өмнө:</strong> Бүрэн дүнг буцаан олгоно</li>
                                                <li><strong>7-14 хоногийн өмнө:</strong> 50%-ийг буцаан олгоно</li>
                                                <li><strong>7 хоногийн дотор:</strong> Мөнгө буцаан олгохгүй</li>
                                            </ul>
                                        </div>
                                        <div className="border-b border-[#dbeaf5] pb-4">
                                            <h4 className="font-bold text-[#014f86] text-base mb-2">4. Хариуцлага</h4>
                                            <p className="text-[#2c7da0]">Зохион байгуулагч нь аяллын үеэр гарсан осол, гэмтэл, эд хөрөнгийн хохирол, алдагдлын төлөө хариуцлага хүлээхгүй бөгөөд аялагч өөрийн эрүүл мэнд, аюулгүй байдлыг хариуцна.</p>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-[#014f86] text-base mb-2">5. Нууцлал</h4>
                                            <p className="text-[#2c7da0]">Зохион байгуулагч нь үйлчлүүлэгчийн хувийн мэдээллийг хууль бусаар ашиглахгүй бөгөөд зөвхөн аяллын үйлчилгээтэй холбоотой зорилгоор ашиглана.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 mb-6 p-4 bg-[#f2f8fc] rounded-xl border border-[#dbeaf5]">
                                        <input
                                            type="checkbox"
                                            id="agreeContract"
                                            checked={agreeContract}
                                            onChange={(e) => setAgreeContract(e.target.checked)}
                                            className="w-5 h-5 rounded border-[#a9d6e5] text-[#014f86] focus:ring-[#014f86] cursor-pointer"
                                        />
                                        <label htmlFor="agreeContract" className="text-sm font-medium text-[#014f86] cursor-pointer">Би гэрээний нөхцөлийг уншиж, бүрэн зөвшөөрч байна</label>
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={handlePrevStep} disabled={isCreatingBooking} className="px-6 py-2.5 border border-[#dbeaf5] text-[#014f86] font-medium rounded-xl hover:bg-[#f2f8fc] transition-colors disabled:opacity-50">Буцах</button>
                                        <button onClick={handleNextStep} disabled={isCreatingBooking} className={`flex-1 py-2.5 font-bold rounded-xl transition-all ${isCreatingBooking ? 'bg-[#89c2d9] cursor-wait' : 'bg-[#014f86] hover:bg-[#2a6f97] hover:shadow-md'} text-white`}>
                                            {isCreatingBooking ? "Захиалга үүсгэж байна..." : "Төлбөр төлөх →"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Payment */}
                            {currentStep === 4 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#014f86]">Төлбөр төлөх</h2>
                                        <p className="text-sm text-[#2c7da0] mt-1">Доорх данс руу шилжүүлэг хийж захиалгаа баталгаажуулна уу.</p>
                                    </div>

                                    <div className="bg-gradient-to-r from-[#f2f8fc] to-[#e3f1fa] rounded-xl p-5 mb-6 border border-[#dbeaf5]">
                                        <h4 className="font-bold text-[#014f86] mb-3 flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-full bg-[#014f86] text-white text-xs flex items-center justify-center">1</span>
                                            Дансаар шилжүүлэх заавар:
                                        </h4>
                                        <ol className="space-y-2 text-sm text-[#2c7da0] ml-8">
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#014f86] font-bold">•</span>
                                                <span>Доорх данс руу шилжүүлэг хийнэ үү</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#014f86] font-bold">•</span>
                                                <span>Гүйлгээний утга-д <strong className="text-[#014f86] font-mono bg-white px-2 py-0.5 rounded border border-[#dbeaf5]">ВК{bookingReference || '20260818101084-48'}</strong> бичнэ үү</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#014f86] font-bold">•</span>
                                                <span>Шилжүүлэг хийнэгийн дараа доорх "Төлбөр хийсэн" хэсгийг чагтална уу</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#014f86] font-bold">•</span>
                                                <span>Манай админ 24 цагийн дотор баталгаажуулна</span>
                                            </li>
                                        </ol>
                                    </div>

                                    <div className="bg-white rounded-xl border border-[#dbeaf5] overflow-hidden mb-6 shadow-sm">
                                        <div className="bg-gradient-to-r from-[#f2f8fc] to-[#e3f1fa] px-5 py-3 border-b border-[#dbeaf5]">
                                            <h4 className="font-bold text-[#014f86]">💳 Дансны мэдээлэл</h4>
                                        </div>
                                        <div className="p-5 space-y-3">
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Банк:</span>
                                                <span className="text-sm font-medium text-[#014f86]">Хаан банк</span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Дансны нэр:</span>
                                                <span className="text-sm font-medium text-[#014f86]">Аяллын гүүр ХХК</span>
                                            </div>
                                            <div className="flex items-center justify-between w-full border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Дансны дугаар:</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-medium text-[#014f86] font-mono">5027647688</span>
                                                    <button
                                                        onClick={() => copyToClipboard("5027647688", "account")}
                                                        className="text-[#2a6f97] hover:text-[#014f86] transition-colors"
                                                    >
                                                        {copiedField === "account" ? (
                                                            <svg className="w-4 h-4 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between w-full border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">IBAN:</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-medium text-[#014f86] font-mono">14000500 5027647688</span>
                                                    <button
                                                        onClick={() => copyToClipboard("140005005027647688", "iban")}
                                                        className="text-[#2a6f97] hover:text-[#014f86] transition-colors"
                                                    >
                                                        {copiedField === "iban" ? (
                                                            <svg className="w-4 h-4 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between w-full border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Гүйлгээний утга:</span>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-medium text-[#014f86] font-mono">ВК{bookingReference || '20260818101084-48'}</span>
                                                    <button
                                                        onClick={() => copyToClipboard(`ВК${bookingReference || '20260818101084-48'}`, "reference")}
                                                        className="text-[#2a6f97] hover:text-[#014f86] transition-colors"
                                                    >
                                                        {copiedField === "reference" ? (
                                                            <svg className="w-4 h-4 text-[#2a6f97]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                            </svg>
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between pt-2">
                                                <span className="text-sm text-[#2c7da0]">Дүн:</span>
                                                <span className="text-lg font-bold text-[#014f86]">{formatPrice(totalPrice)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-xl border border-[#dbeaf5] overflow-hidden mb-6 shadow-sm">
                                        <div className="bg-gradient-to-r from-[#f2f8fc] to-[#e3f1fa] px-5 py-3 border-b border-[#dbeaf5]">
                                            <h4 className="font-bold text-[#014f86]">📋 Захиалгын мэдээлэл</h4>
                                        </div>
                                        <div className="p-5 space-y-3">
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm font-medium text-[#014f86]">{tour.title}</span>
                                                <span className="text-sm text-[#2c7da0]">{selectedDate !== null ? availableDates[selectedDate].date : ''} · {tour.daysDisplay}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Том хүн × {adults}</span>
                                                <span className="text-sm text-[#014f86]">{formatPrice(tour.price * adults)}</span>
                                            </div>
                                            {children > 0 && (
                                                <div className="flex justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                    <span className="text-sm text-[#2c7da0]">Хүүхэд × {children}</span>
                                                    <span className="text-sm text-[#014f86]">{formatPrice(Math.round(tour.price * 0.85) * children)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-b border-[#f2f8fc] pb-3 hover:bg-[#f7fbfd] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#2c7da0]">Онлайн захиалгын шимтгэл</span>
                                                <span className="text-sm text-[#014f86]">+{formatPrice(Math.round((adults * tour.price + children * Math.round(tour.price * 0.85)) * 0.01))}</span>
                                            </div>
                                            <div className="flex justify-between items-center pt-2">
                                                <span className="text-base font-bold text-[#014f86]">Нийт төлөх</span>
                                                <span className="text-xl font-bold text-[#014f86]">{formatPrice(totalPrice)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 mb-6 p-4 bg-gradient-to-r from-[#f2f8fc] to-[#e3f1fa] rounded-xl border border-[#dbeaf5]">
                                        <input
                                            type="checkbox"
                                            id="confirmPayment"
                                            checked={paymentConfirmed}
                                            onChange={(e) => setPaymentConfirmed(e.target.checked)}
                                            className="w-5 h-5 rounded border-[#a9d6e5] text-[#014f86] focus:ring-[#014f86] cursor-pointer"
                                        />
                                        <label htmlFor="confirmPayment" className="text-sm font-medium text-[#014f86] cursor-pointer">✔ Төлбөр хийсэн, баталгаажуулах</label>
                                    </div>

                                    <div className="flex gap-3">
                                        <button onClick={handlePrevStep} className="px-6 py-2.5 border border-[#dbeaf5] text-[#014f86] font-medium rounded-xl hover:bg-[#f2f8fc] transition-colors">Буцах</button>
                                        <button onClick={handleNextStep} disabled={!paymentConfirmed} className={`flex-1 py-2.5 font-bold rounded-xl transition-all ${paymentConfirmed ? 'bg-[#014f86] text-white hover:bg-[#2a6f97] hover:shadow-md' : 'bg-[#dbeaf5] text-[#2a6f97] cursor-not-allowed'}`}>
                                            Төлбөр баталгаажуулах
                                        </button>
                                    </div>
                                    {!paymentConfirmed && (
                                        <p className="text-[10px] text-[#e74c3c] text-center mt-2">Төлбөр хийсэн эсэхээ баталгаажуулна уу</p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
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