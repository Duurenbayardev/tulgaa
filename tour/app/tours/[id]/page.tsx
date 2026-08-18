// app/tours/[id]/page.tsx
"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useParams, notFound } from "next/navigation";
import useEmblaCarousel from "embla-carousel-react";
import Header from "@/components/Header";
import { allTours } from "../../data/tours";

export default function TourDetailPage() {
    const params = useParams();
    const tourId = parseInt(params.id as string);
    const tour = allTours.find(t => t.id === tourId);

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
    const [paymentMethod, setPaymentMethod] = useState("bank");
    const [bookingComplete, setBookingComplete] = useState(false);
    const [agreeContract, setAgreeContract] = useState(false);
    const [paymentConfirmed, setPaymentConfirmed] = useState(false);
    const [copiedField, setCopiedField] = useState<string | null>(null);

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

    // Available dates
    const availableDates = [
        { date: "2026 оны 9-р сарын 2", seats: 30, day: "Мягмар" },
        { date: "2026 оны 9-р сарын 9", seats: 30, day: "Мягмар" },
        { date: "2026 оны 9-р сарын 16", seats: 30, day: "Мягмар" },
        { date: "2026 оны 9-р сарын 23", seats: 30, day: "Мягмар" },
        { date: "2026 оны 10-р сарын 7", seats: 30, day: "Лхагва" },
    ];

    // If tour not found, show 404
    if (!tour) {
        notFound();
    }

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
        const adultPrice = tour.price;
        const childPrice = Math.round(tour.price * 0.85);
        const subtotal = (adults * adultPrice) + (children * childPrice);
        const fee = Math.round(subtotal * 0.01);
        setTotalPrice(subtotal + fee);
    }, [adults, children, tour.price]);

    const handleDateSelect = (index: number) => {
        setSelectedDate(index);
    };

    const handleNextStep = () => {
        if (currentStep === 1) {
            if (selectedDate === null) {
                alert("Явах огноогоо сонгоно уу!");
                return;
            }
            if (adults < 1) {
                alert("Хамгийн багадаа 1 том хүн байх ёстой!");
                return;
            }
            setCurrentStep(2);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 2) {
            if (!passengerInfo.firstName || !passengerInfo.lastName || !passengerInfo.phone ||
                !passengerInfo.email || !passengerInfo.registerNumber || !passengerInfo.birthDate ||
                !passengerInfo.passportNumber || !passengerInfo.passportExpiry) {
                alert("Бүх талбарыг бөглөнө үү!");
                return;
            }
            setCurrentStep(3);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 3) {
            if (!agreeContract) {
                alert("Гэрээний нөхцөлийг зөвшөөрнө үү!");
                return;
            }
            setBookingReference(generateReference());
            setCurrentStep(4);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }

        if (currentStep === 4) {
            if (!paymentConfirmed) {
                alert("Төлбөр хийсэн эсэхээ баталгаажуулна уу!");
                return;
            }
            setBookingComplete(true);
            setTimeout(() => {
                alert(`✅ Төлбөр амжилттай хийгдлээ!\nЗахиалгын дугаар: ${bookingReference}\nНийт дүн: ${formatPrice(totalPrice)}`);
            }, 300);
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const generateReference = () => {
        const prefix = "MON";
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}-${timestamp}-${random}`;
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

    const steps = [
        { id: 1, label: "Аялал сонгох" },
        { id: 2, label: "Мэдээлэл" },
        { id: 3, label: "Гэрээ" },
        { id: 4, label: "Төлбөр" }
    ];

    // If booking is complete, show professional celebration
    if (bookingComplete) {
        return (
            <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
                <Header currentPage="tours" />
                <main className="pt-20">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                        <div className="bg-white rounded-3xl border border-[#e0ece0] p-10 shadow-lg text-center">
                            <div className="relative w-32 h-32 mx-auto mb-6">
                                <div className="absolute inset-0 bg-[#e8f0e8] rounded-full animate-ping opacity-75"></div>
                                <div className="relative w-32 h-32 bg-[#1a3a1a] rounded-full flex items-center justify-center">
                                    <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            </div>

                            <h2 className="text-3xl font-bold text-[#1a2e1a] mb-2">Захиалга баталгаажлаа! 🎉</h2>
                            <p className="text-lg text-[#5a6a5a] mb-1">Танд аялалын баталгаажуулалт илгээлээ</p>
                            <p className="text-sm text-[#8a9a8a] mb-6">Захиалгын дугаар: <span className="font-mono font-bold text-[#1a3a1a] bg-[#f5f8f5] px-3 py-1 rounded-lg">{bookingReference}</span></p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto mb-6 text-left">
                                <div className="bg-[#f5f8f5] rounded-xl p-4">
                                    <p className="text-xs text-[#8a9a8a]">Аялал</p>
                                    <p className="font-medium text-[#1a2e1a]">{tour.title}</p>
                                </div>
                                <div className="bg-[#f5f8f5] rounded-xl p-4">
                                    <p className="text-xs text-[#8a9a8a]">Огноо</p>
                                    <p className="font-medium text-[#1a2e1a]">{selectedDate !== null ? availableDates[selectedDate].date : ''}</p>
                                </div>
                                <div className="bg-[#f5f8f5] rounded-xl p-4">
                                    <p className="text-xs text-[#8a9a8a]">Аялагчид</p>
                                    <p className="font-medium text-[#1a2e1a]">{adults + children} хүн</p>
                                </div>
                                <div className="bg-[#f5f8f5] rounded-xl p-4">
                                    <p className="text-xs text-[#8a9a8a]">Нийт төлсөн дүн</p>
                                    <p className="font-bold text-[#1a3a1a] text-lg">{formatPrice(totalPrice)}</p>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <a href={`/tours/${tour.id}`} className="px-8 py-3 bg-[#1a3a1a] text-white rounded-xl hover:bg-[#2a4a2a] transition-colors font-medium">Аялал руу буцах</a>
                                <a href="/" className="px-8 py-3 border border-[#e8eee8] text-[#1a2e1a] rounded-xl hover:bg-[#f5f8f5] transition-colors font-medium">Нүүр хуудас</a>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            <Header currentPage="tours" />

            <main className="pt-20">
                {/* Progress Bar */}
                <div className="bg-white border-b border-[#e8eee8] px-4 sm:px-6 lg:px-8 py-6">
                    <div className="max-w-3xl mx-auto">
                        <div className="flex items-center justify-between">
                            {steps.map((step, index) => (
                                <div key={step.id} className="flex items-center gap-2 sm:gap-4 flex-1">
                                    <div className="flex flex-col items-center flex-1">
                                        <div
                                            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm sm:text-base font-bold transition-all duration-300 cursor-pointer ${step.id === currentStep
                                                    ? 'bg-[#1a3a1a] text-white ring-4 ring-[#1a3a1a]/20 shadow-lg'
                                                    : step.id < currentStep
                                                        ? 'bg-[#2a5a2a] text-white'
                                                        : 'bg-[#e8eee8] text-[#8a9a8a]'
                                                }`}
                                            onClick={() => {
                                                if (step.id <= currentStep) {
                                                    setCurrentStep(step.id);
                                                }
                                            }}
                                        >
                                            {step.id < currentStep ? (
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                </svg>
                                            ) : (
                                                step.id
                                            )}
                                        </div>
                                        <span className={`text-[10px] sm:text-xs font-semibold mt-2 text-center tracking-wide ${step.id === currentStep ? 'text-[#1a3a1a]' :
                                                step.id < currentStep ? 'text-[#2a5a2a]' : 'text-[#8a9a8a]'
                                            }`}>
                                            {step.label}
                                        </span>
                                    </div>
                                    {index < 3 && (
                                        <div className={`h-1 flex-1 mx-1 sm:mx-2 rounded-full ${step.id < currentStep ? 'bg-[#2a5a2a]' : 'bg-[#e8eee8]'
                                            }`} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Step 1: Date & Passenger Selection */}
                {currentStep === 1 && (
                    <>
                        <div className="relative overflow-hidden" ref={emblaRef}>
                            <div className="flex">
                                {tour.images.map((img, index) => (
                                    <div key={index} className="min-w-full h-[40vh] sm:h-[50vh] md:h-[60vh] relative flex-shrink-0">
                                        <Image
                                            src={img}
                                            alt={`${tour.title} - ${index + 1}`}
                                            fill
                                            className="object-cover"
                                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
                                            priority={index === 0}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0f2a0f]/60 via-transparent to-transparent" />
                                    </div>
                                ))}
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

                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                            <div className="flex flex-col lg:flex-row gap-8">
                                <div className="flex-1">
                                    <div className="bg-white rounded-2xl border border-[#e0ece0] p-6">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-[10px] font-medium text-[#2a5a2a] tracking-wider uppercase bg-[#e8f0e8] px-3 py-1 rounded-full">
                                                        {tour.destination}
                                                    </span>
                                                    <span className="text-[10px] text-[#8a9a8a]">•</span>
                                                    <span className="text-[10px] text-[#5a6a5a]">{tour.daysDisplay}</span>
                                                </div>
                                                <h1 className="text-xl sm:text-2xl font-medium text-[#1a2e1a] tracking-wide">
                                                    {tour.title}
                                                </h1>
                                                <p className="text-sm text-[#5a6a5a] mt-1 flex items-center gap-2">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    </svg>
                                                    {tour.location}
                                                </p>
                                                <div className="flex items-center gap-4 mt-2">
                                                    <div className="flex items-center gap-1 text-sm">
                                                        <span className="text-[#f59e0b]">★★★★★</span>
                                                        <span className="ml-1 font-medium text-[#1a2e1a]">{tour.rating}</span>
                                                        <span className="text-[#8a9a8a]">({tour.reviews})</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 flex-shrink-0">
                                                <button className="p-2 rounded-full border border-[#e0ece0] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors">
                                                    <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.368-2.684 3 3 0 00-5.368 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                                    </svg>
                                                </button>
                                                <button className="p-2 rounded-full border border-[#e0ece0] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors">
                                                    <svg className="w-5 h-5 text-[#1a3a1a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-2xl border border-[#e0ece0] overflow-hidden mt-6">
                                        <div className="flex overflow-x-auto border-b border-[#e8eee8]">
                                            {[
                                                { id: "tanishuulga", label: "Танилцуулга" },
                                                { id: "hotelever", label: "Хөтөлбөр" },
                                                { id: "bagtsan", label: "Багтсан зүйлс" },
                                            ].map((tab) => (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setSelectedTab(tab.id)}
                                                    className={`px-4 py-3 text-xs font-medium whitespace-nowrap tracking-wide transition-colors duration-200 border-b-2 ${selectedTab === tab.id
                                                            ? 'border-[#1a3a1a] text-[#1a3a1a]'
                                                            : 'border-transparent text-[#5a6a5a] hover:text-[#1a3a1a]'
                                                        }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="p-4 max-h-64 overflow-y-auto">
                                            {selectedTab === "tanishuulga" && (
                                                <p className="text-sm text-[#5a6a5a] leading-relaxed">{tour.description}</p>
                                            )}
                                            {selectedTab === "hotelever" && (
                                                <div className="space-y-3">
                                                    {tour.itinerary.slice(0, 4).map((day, idx) => (
                                                        <div key={idx} className="border-l-2 border-[#d4e0d4] pl-3">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs font-medium text-[#2a5a2a]">{day.day}</span>
                                                                <span className="text-sm font-medium text-[#1a2e1a]">{day.title}</span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {tour.itinerary.length > 4 && (
                                                        <p className="text-xs text-[#8a9a8a]">+ {tour.itinerary.length - 4} өдөр</p>
                                                    )}
                                                </div>
                                            )}
                                            {selectedTab === "bagtsan" && (
                                                <ul className="grid grid-cols-2 gap-1 text-sm text-[#5a6a5a]">
                                                    {tour.included.slice(0, 6).map((item, idx) => (
                                                        <li key={idx} className="flex items-center gap-1 text-xs">✓ {item}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="lg:w-96 flex-shrink-0">
                                    <div className="bg-white rounded-2xl border border-[#e0ece0] p-6 sticky top-24 shadow-sm">
                                        <h3 className="text-base font-bold text-[#1a2e1a] mb-4">Явах огноо сонгох</h3>
                                        <div className="space-y-2 mb-6 max-h-52 overflow-y-auto pr-1">
                                            {availableDates.map((date, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => handleDateSelect(index)}
                                                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 ${selectedDate === index
                                                            ? 'border-[#1a3a1a] bg-[#e8f0e8] ring-2 ring-[#1a3a1a]/20'
                                                            : 'border-[#e8eee8] hover:border-[#b8ccb8] hover:bg-[#f5f8f5]'
                                                        }`}
                                                >
                                                    <div className="text-left">
                                                        <span className="text-sm font-medium text-[#1a2e1a]">{date.date}</span>
                                                        <span className="block text-[10px] text-[#8a9a8a]">{date.day}</span>
                                                    </div>
                                                    <span className="text-xs text-[#5a6a5a]">{date.seats} суудал</span>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="border-t border-[#e8eee8] pt-4 mb-4">
                                            <h4 className="text-sm font-medium text-[#1a2e1a] mb-3">Аялагчдын тоо</h4>
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <span className="text-sm font-medium text-[#1a2e1a]">Том хүн</span>
                                                        <span className="block text-xs text-[#5a6a5a]">{formatPrice(tour.price)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <button onClick={() => setAdults(Math.max(1, adults - 1))} className="w-8 h-8 rounded-full border border-[#e8eee8] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors flex items-center justify-center">−</button>
                                                        <span className="w-6 text-center font-medium text-[#1a2e1a]">{adults}</span>
                                                        <button onClick={() => setAdults(adults + 1)} className="w-8 h-8 rounded-full border border-[#e8eee8] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors flex items-center justify-center">+</button>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <span className="text-sm font-medium text-[#1a2e1a]">Хүүхэд</span>
                                                        <span className="block text-xs text-[#5a6a5a]">2-11 нас · {formatPrice(Math.round(tour.price * 0.85))}</span>
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        <button onClick={() => setChildren(Math.max(0, children - 1))} className="w-8 h-8 rounded-full border border-[#e8eee8] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors flex items-center justify-center">−</button>
                                                        <span className="w-6 text-center font-medium text-[#1a2e1a]">{children}</span>
                                                        <button onClick={() => setChildren(children + 1)} className="w-8 h-8 rounded-full border border-[#e8eee8] hover:border-[#1a3a1a] hover:bg-[#f5f8f5] transition-colors flex items-center justify-center">+</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="border-t border-[#e8eee8] pt-4 mb-4">
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-[#5a6a5a]">Нийт үнэ</span>
                                                <span className="font-bold text-[#1a3a1a] text-lg">{formatPrice(totalPrice)}</span>
                                            </div>
                                        </div>

                                        <button onClick={handleNextStep} disabled={selectedDate === null} className={`w-full py-3.5 rounded-xl font-bold tracking-wide transition-all ${selectedDate !== null ? 'bg-[#1a3a1a] text-white hover:bg-[#2a4a2a] hover:shadow-md hover:scale-[1.02]' : 'bg-[#e8eee8] text-[#8a9a8a] cursor-not-allowed'}`}>
                                            {selectedDate !== null ? "Үргэлжлүүлэх →" : "Огноо сонгоно уу"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Steps 2, 3, 4 - Full page layout */}
                {(currentStep === 2 || currentStep === 3 || currentStep === 4) && (
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                        <div className="bg-white rounded-3xl border border-[#e0ece0] p-6 sm:p-8 shadow-sm">
                            {/* Step 2: Passenger Information */}
                            {currentStep === 2 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#1a2e1a]">Зорчигчийн мэдээлэл</h2>
                                        <p className="text-sm text-[#5a6a5a] mt-1">Аяллын мэдээлэл, билет авах хүний мэдээллийг бөглөнө үү.</p>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Нэр <span className="text-red-500">*</span></label>
                                            <input type="text" value={passengerInfo.firstName} onChange={(e) => setPassengerInfo({ ...passengerInfo, firstName: e.target.value })} placeholder="Бат" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Овог <span className="text-red-500">*</span></label>
                                            <input type="text" value={passengerInfo.lastName} onChange={(e) => setPassengerInfo({ ...passengerInfo, lastName: e.target.value })} placeholder="Болд" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Утас <span className="text-red-500">*</span></label>
                                            <input type="tel" value={passengerInfo.phone} onChange={(e) => setPassengerInfo({ ...passengerInfo, phone: e.target.value })} placeholder="99887766" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">И-мэйл <span className="text-red-500">*</span></label>
                                            <input type="email" value={passengerInfo.email} onChange={(e) => setPassengerInfo({ ...passengerInfo, email: e.target.value })} placeholder="example@gmail.com" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Регистрийн дугаар <span className="text-red-500">*</span></label>
                                            <input type="text" value={passengerInfo.registerNumber} onChange={(e) => setPassengerInfo({ ...passengerInfo, registerNumber: e.target.value })} placeholder="YБ12345678" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                            <p className="text-[10px] text-[#8a9a8a] mt-1">Жишээ: YБ12345678</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Төрсөн огноо <span className="text-red-500">*</span></label>
                                            <input type="date" value={passengerInfo.birthDate} onChange={(e) => setPassengerInfo({ ...passengerInfo, birthDate: e.target.value })} className="w-full px-4 py-2.5 text-[#1a2e1a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Паспортын дугаар <span className="text-red-500">*</span></label>
                                            <input type="text" value={passengerInfo.passportNumber} onChange={(e) => setPassengerInfo({ ...passengerInfo, passportNumber: e.target.value })} placeholder="AA1234567" className="w-full px-4 py-2.5 text-[#1a2e1a] placeholder:text-[#8a9a8a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-[#1a2e1a] mb-1">Паспорт дуусах огноо <span className="text-red-500">*</span></label>
                                            <input type="date" value={passengerInfo.passportExpiry} onChange={(e) => setPassengerInfo({ ...passengerInfo, passportExpiry: e.target.value })} className="w-full px-4 py-2.5 text-[#1a2e1a] border border-[#e8eee8] rounded-xl focus:outline-none focus:border-[#1a3a1a] focus:ring-2 focus:ring-[#1a3a1a]/10 transition-all bg-white" />
                                            <p className="text-[10px] text-[#8a9a8a] mt-1">6 сараас илүү байх ёстой</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 border-2 border-dashed border-[#e8eee8] rounded-xl p-6 text-center hover:border-[#1a3a1a] transition-colors bg-[#fafcfa]">
                                        <input type="file" id="passportFile" onChange={handleFileUpload} accept=".jpg,.jpeg,.png,.pdf" className="hidden" />
                                        <label htmlFor="passportFile" className="cursor-pointer">
                                            <div className="flex flex-col items-center gap-2">
                                                <svg className="w-10 h-10 text-[#8a9a8a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <span className="text-sm font-medium text-[#1a2e1a]">Паспортын зураг сонгох</span>
                                                <span className="text-xs text-[#8a9a8a]">JPG, PNG, PDF · 15MB хүртэл</span>
                                                {passengerInfo.passportFile && (
                                                    <span className="text-xs text-[#2a5a2a] font-medium">✅ {passengerInfo.passportFile.name}</span>
                                                )}
                                            </div>
                                        </label>
                                    </div>
                                    <div className="flex gap-3 mt-6">
                                        <button onClick={handlePrevStep} className="px-6 py-2.5 border border-[#e8eee8] text-[#1a2e1a] font-medium rounded-xl hover:bg-[#f5f8f5] transition-colors">Буцах</button>
                                        <button onClick={handleNextStep} className="flex-1 py-2.5 bg-[#1a3a1a] text-white font-bold rounded-xl hover:bg-[#2a4a2a] transition-all hover:shadow-md">Үргэлжлүүлэх →</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Professional Contract - Fixed overflow */}
                            {currentStep === 3 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#1a2e1a]">Аяллын гэрээ</h2>
                                        <p className="text-sm text-[#5a6a5a] mt-1">Аяллын нөхцөл, гэрээг уншиж зөвшөөрнө үү.</p>
                                    </div>
                                    <div className="bg-[#f8faf8] rounded-xl border border-[#e8eee8] p-4 sm:p-6 max-h-80 overflow-y-auto mb-6 text-sm text-[#5a6a5a] leading-relaxed space-y-4">
                                        <div className="border-b border-[#e8eee8] pb-4">
                                            <h4 className="font-bold text-[#1a2e1a] text-base mb-2">1. Ерөнхий нөхцөл</h4>
                                            <p className="text-[#5a6a5a]">Энэхүү гэрээ нь Монгол Аялал ХХК (цаашид "Зохион байгуулагч") болон аялагч (цаашид "Үйлчлүүлэгч") хооронд байгуулагдаж буй аяллын үйлчилгээний гэрээ юм.</p>
                                        </div>

                                        <div className="border-b border-[#e8eee8] pb-4">
                                            <h4 className="font-bold text-[#1a2e1a] text-base mb-2">2. Төлбөр болон үнийн нөхцөл</h4>
                                            <p className="text-[#5a6a5a]">Аяллын үнийн дүн нь <strong className="text-[#1a3a1a]">{formatPrice(totalPrice)}</strong> бөгөөд үүнд:</p>
                                            <ul className="list-disc list-inside mt-1 space-y-1 ml-2 text-[#5a6a5a]">
                                                <li>Агаарын тийз (УБ-аас буцах)</li>
                                                <li>Зочид буудлын байр (4 од)</li>
                                                <li>Өдөрт 3 хоол</li>
                                                <li>Мэргэжлийн хөтөчийн үйлчилгээ</li>
                                                <li>Тээврийн хэрэгсэл</li>
                                                <li>Аяллын даатгал</li>
                                            </ul>
                                        </div>

                                        <div className="border-b border-[#e8eee8] pb-4">
                                            <h4 className="font-bold text-[#1a2e1a] text-base mb-2">3. Цуцлах нөхцөл</h4>
                                            <ul className="list-disc list-inside space-y-1 ml-2 text-[#5a6a5a]">
                                                <li><strong>14 хоногийн өмнө:</strong> Бүрэн дүнг буцаан олгоно</li>
                                                <li><strong>7-14 хоногийн өмнө:</strong> 50%-ийг буцаан олгоно</li>
                                                <li><strong>7 хоногийн дотор:</strong> Мөнгө буцаан олгохгүй</li>
                                            </ul>
                                        </div>

                                        <div className="border-b border-[#e8eee8] pb-4">
                                            <h4 className="font-bold text-[#1a2e1a] text-base mb-2">4. Хариуцлага</h4>
                                            <p className="text-[#5a6a5a]">Зохион байгуулагч нь аяллын үеэр гарсан осол, гэмтэл, эд хөрөнгийн хохирол, алдагдлын төлөө хариуцлага хүлээхгүй бөгөөд аялагч өөрийн эрүүл мэнд, аюулгүй байдлыг хариуцна.</p>
                                        </div>

                                        <div>
                                            <h4 className="font-bold text-[#1a2e1a] text-base mb-2">5. Нууцлал</h4>
                                            <p className="text-[#5a6a5a]">Зохион байгуулагч нь үйлчлүүлэгчийн хувийн мэдээллийг хууль бусаар ашиглахгүй бөгөөд зөвхөн аяллын үйлчилгээтэй холбоотой зорилгоор ашиглана.</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 mb-6 p-4 bg-[#f8faf8] rounded-xl border border-[#e8eee8]">
                                        <input
                                            type="checkbox"
                                            id="agreeContract"
                                            checked={agreeContract}
                                            onChange={(e) => setAgreeContract(e.target.checked)}
                                            className="w-5 h-5 rounded border-[#c8d4c8] text-[#1a3a1a] focus:ring-[#1a3a1a] cursor-pointer"
                                        />
                                        <label htmlFor="agreeContract" className="text-sm font-medium text-[#1a2e1a] cursor-pointer">Би гэрээний нөхцөлийг уншиж, бүрэн зөвшөөрч байна</label>
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={handlePrevStep} className="px-6 py-2.5 border border-[#e8eee8] text-[#1a2e1a] font-medium rounded-xl hover:bg-[#f5f8f5] transition-colors">Буцах</button>
                                        <button onClick={handleNextStep} className="flex-1 py-2.5 bg-[#1a3a1a] text-white font-bold rounded-xl hover:bg-[#2a4a2a] transition-all hover:shadow-md">Төлбөр төлөх →</button>
                                    </div>
                                </div>
                            )}

                            {/* Step 4: Professional Payment - Only Bank Transfer */}
                            {currentStep === 4 && (
                                <div>
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-[#1a2e1a]">Төлбөр төлөх</h2>
                                        <p className="text-sm text-[#5a6a5a] mt-1">Доорх данс руу шилжүүлэг хийж захиалгаа баталгаажуулна уу.</p>
                                    </div>

                                    {/* Bank Transfer Instructions */}
                                    <div className="bg-gradient-to-r from-[#f8faf8] to-[#eef4ee] rounded-xl p-5 mb-6 border border-[#e0ece0]">
                                        <h4 className="font-bold text-[#1a2e1a] mb-3 flex items-center gap-2">
                                            <span className="w-6 h-6 rounded-full bg-[#1a3a1a] text-white text-xs flex items-center justify-center">1</span>
                                            Дансаар шилжүүлэх заавар:
                                        </h4>
                                        <ol className="space-y-2 text-sm text-[#5a6a5a] ml-8">
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#1a3a1a] font-bold">•</span>
                                                <span>Доорх данс руу шилжүүлэг хийнэ үү</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#1a3a1a] font-bold">•</span>
                                                <span>Гүйлгээний утга-д <strong className="text-[#1a3a1a] font-mono bg-white px-2 py-0.5 rounded border border-[#e0ece0]">ВК{bookingReference || '20260818101084-48'}</strong> бичнэ үү</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#1a3a1a] font-bold">•</span>
                                                <span>Шилжүүлэг хийнэгийн дараа доорх "Төлбөр хийсэн" хэсгийг чагтална уу</span>
                                            </li>
                                            <li className="flex items-start gap-2">
                                                <span className="text-[#1a3a1a] font-bold">•</span>
                                                <span>Манай админ 24 цагийн дотор баталгаажуулна</span>
                                            </li>
                                        </ol>
                                    </div>

                                    {/* Account Details - Prettier */}
                                    <div className="bg-white rounded-xl border border-[#e0ece0] overflow-hidden mb-6 shadow-sm">
                                        <div className="bg-gradient-to-r from-[#f8faf8] to-[#eef4ee] px-5 py-3 border-b border-[#e0ece0]">
                                            <h4 className="font-bold text-[#1a2e1a]">💳 Дансны мэдээлэл</h4>
                                        </div>
                                        <div className="p-5 space-y-3">
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Банк:</span>
                                                <span className="text-sm font-medium text-[#1a2e1a]">Хаан банк</span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Дансны нэр:</span>
                                                <span className="text-sm font-medium text-[#1a2e1a]">Аяллын гүүр ХХК</span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Дансны дугаар:</span>
                                                <span className="text-sm font-medium text-[#1a2e1a] font-mono flex items-center gap-2 flex-wrap">
                                                    5027647688
                                                    <button
                                                        onClick={() => copyToClipboard("5027647688", "account")}
                                                        className={`text-xs px-2 py-0.5 rounded transition-all ${copiedField === "account" ? 'bg-[#2a5a2a] text-white' : 'bg-[#e8f0e8] text-[#1a3a1a] hover:bg-[#d4e0d4]'}`}
                                                    >
                                                        {copiedField === "account" ? "✅ Хуулав" : "📋 Хуулах"}
                                                    </button>
                                                </span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">IBAN:</span>
                                                <span className="text-sm font-medium text-[#1a2e1a] font-mono flex items-center gap-2 flex-wrap">
                                                    14000500 5027647688
                                                    <button
                                                        onClick={() => copyToClipboard("140005005027647688", "iban")}
                                                        className={`text-xs px-2 py-0.5 rounded transition-all ${copiedField === "iban" ? 'bg-[#2a5a2a] text-white' : 'bg-[#e8f0e8] text-[#1a3a1a] hover:bg-[#d4e0d4]'}`}
                                                    >
                                                        {copiedField === "iban" ? "✅ Хуулав" : "📋 Хуулах"}
                                                    </button>
                                                </span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Гүйлгээний утга:</span>
                                                <span className="text-sm font-medium text-[#1a2e1a] font-mono flex items-center gap-2 flex-wrap">
                                                    ВК{bookingReference || '20260818101084-48'}
                                                    <button
                                                        onClick={() => copyToClipboard(`ВК${bookingReference || '20260818101084-48'}`, "reference")}
                                                        className={`text-xs px-2 py-0.5 rounded transition-all ${copiedField === "reference" ? 'bg-[#2a5a2a] text-white' : 'bg-[#e8f0e8] text-[#1a3a1a] hover:bg-[#d4e0d4]'}`}
                                                    >
                                                        {copiedField === "reference" ? "✅ Хуулав" : "📋 Хуулах"}
                                                    </button>
                                                </span>
                                            </div>
                                            <div className="flex flex-col sm:flex-row sm:justify-between pt-2">
                                                <span className="text-sm text-[#5a6a5a]">Дүн:</span>
                                                <span className="text-lg font-bold text-[#1a3a1a]">{formatPrice(totalPrice)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Booking Summary - Prettier */}
                                    <div className="bg-white rounded-xl border border-[#e0ece0] overflow-hidden mb-6 shadow-sm">
                                        <div className="bg-gradient-to-r from-[#f8faf8] to-[#eef4ee] px-5 py-3 border-b border-[#e0ece0]">
                                            <h4 className="font-bold text-[#1a2e1a]">📋 Захиалгын мэдээлэл</h4>
                                        </div>
                                        <div className="p-5 space-y-3">
                                            <div className="flex flex-col sm:flex-row sm:justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm font-medium text-[#1a2e1a]">{tour.title}</span>
                                                <span className="text-sm text-[#5a6a5a]">{selectedDate !== null ? availableDates[selectedDate].date : ''} · {tour.daysDisplay}</span>
                                            </div>
                                            <div className="flex justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Том хүн × {adults}</span>
                                                <span className="text-sm text-[#1a2e1a]">{formatPrice(tour.price * adults)}</span>
                                            </div>
                                            {children > 0 && (
                                                <div className="flex justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                    <span className="text-sm text-[#5a6a5a]">Хүүхэд × {children}</span>
                                                    <span className="text-sm text-[#1a2e1a]">{formatPrice(Math.round(tour.price * 0.85) * children)}</span>
                                                </div>
                                            )}
                                            <div className="flex justify-between border-b border-[#f0f4f0] pb-3 hover:bg-[#fafcfa] -mx-2 px-2 rounded transition-colors">
                                                <span className="text-sm text-[#5a6a5a]">Онлайн захиалгын шимтгэл</span>
                                                <span className="text-sm text-[#1a2e1a]">+{formatPrice(Math.round((adults * tour.price + children * Math.round(tour.price * 0.85)) * 0.01))}</span>
                                            </div>
                                            <div className="flex justify-between items-center pt-2">
                                                <span className="text-base font-bold text-[#1a2e1a]">Нийт төлөх</span>
                                                <span className="text-xl font-bold text-[#1a3a1a]">{formatPrice(totalPrice)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Confirm Payment */}
                                    <div className="flex items-center gap-3 mb-6 p-4 bg-gradient-to-r from-[#f8faf8] to-[#eef4ee] rounded-xl border border-[#e0ece0]">
                                        <input
                                            type="checkbox"
                                            id="confirmPayment"
                                            checked={paymentConfirmed}
                                            onChange={(e) => setPaymentConfirmed(e.target.checked)}
                                            className="w-5 h-5 rounded border-[#c8d4c8] text-[#1a3a1a] focus:ring-[#1a3a1a] cursor-pointer"
                                        />
                                        <label htmlFor="confirmPayment" className="text-sm font-medium text-[#1a2e1a] cursor-pointer">✔ Төлбөр хийсэн, баталгаажуулах</label>
                                    </div>

                                    <div className="flex gap-3">
                                        <button onClick={handlePrevStep} className="px-6 py-2.5 border border-[#e8eee8] text-[#1a2e1a] font-medium rounded-xl hover:bg-[#f5f8f5] transition-colors">Буцах</button>
                                        <button onClick={handleNextStep} disabled={!paymentConfirmed} className={`flex-1 py-2.5 font-bold rounded-xl transition-all ${paymentConfirmed ? 'bg-[#1a3a1a] text-white hover:bg-[#2a4a2a] hover:shadow-md' : 'bg-[#e8eee8] text-[#8a9a8a] cursor-not-allowed'}`}>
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