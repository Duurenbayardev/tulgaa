"use client";

import { useState } from "react";
import Image from "next/image";
import Header from "@/components/Header";

export default function FAQPage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    const faqs = [
        {
            question: "Захиалга хэрхэн өгөх вэ?",
            answer: "Та манай вэбсайтаар шууд захиалга хийх, эсвэл утсаар холбогдож захиалгаа баталгаажуулах боломжтой. Мөн бидний оффис дээр ирж захиалга хийх боломжтой."
        },
        {
            question: "Бүлэг захиалгад хэдэн хүн орох вэ?",
            answer: "Бүлэг захиалгад хамгийн багадаа 10 хүн, хамгийн ихдээ 50 хүн хүртэл хамрагдах боломжтой. Тусгай хүсэлтийн дагуу илүү олон хүнтэй бүлгүүдийг зохион байгуулж болно."
        },
        {
            question: "Гадаад аяллын виз хэн авах вэ?",
            answer: "Гадаад аяллын виз нь аялагчийн хариуцлага бөгөөд бид визний бичиг баримт бүрдүүлэхэд туслах боловч визний шийдвэр нь тухайн улсын элчин сайдын яамны эрхэд хамаарна."
        },
        {
            question: "Ямар төлбөрийн арга байдаг вэ?",
            answer: "Бид банкны шилжүүлэг, кредит/дебет карт, QPay, МобиПэй, болон бэлнээр төлбөр хийх боломжтой. Төлбөрийн бүх мэдээллийг захиалга баталгаажсаны дараа илгээх болно."
        },
        {
            question: "Захиалга цуцалбал мөнгөө буцаах уу?",
            answer: "Захиалга цуцалсан тохиолдолд аяллын эхлэх хугацаанаас хамаарч мөнгөө буцаах журам өөр өөр байдаг. Аяллаас 14 хоногийн өмнө цуцалбал бүрэн дүнг, 7 хоногийн өмнө цуцалбал 50%-ийг буцаан олгоно."
        },
        {
            question: "И-баримт автоматаар үүсэх үү?",
            answer: "Тийм, захиалга баталгаажсаны дараа таны имэйл хаяг руу и-баримт автоматаар илгээгдэх бөгөөд та татвар төлөхдөө ашиглах боломжтой."
        },
        {
            question: "Хүүхдийн үнэ хэдэн настай хүртэл хэрэгжих вэ?",
            answer: "Хүүхдийн үнэ нь 2-12 насны хүүхдэд хэрэгжих бөгөөд 2 нас хүрээгүй хүүхдүүд үнэгүй аялах боломжтой. 12 наснаас дээш хүүхдэд насанд хүрэгчдийн үнэ хэрэгжинэ."
        },
        {
            question: "Аяллын үеэр зурагчин дагалдуулах боломжтой юу?",
            answer: "Тийм, аяллын үеэр мэргэжлийн зурагчин дагалдуулах боломжтой. Энэ нь нэмэлт үйлчилгээ бөгөөд урьдчилан захиалга хийх шаардлагатай."
        }
    ];

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="min-h-screen bg-[#f5f8f5] font-sans antialiased">
            {/* Fixed Header */}
            <Header currentPage="faq" />

            {/* Main Content */}
            <main className="pt-20">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    {/* Page Header with decorative elements */}
                    <div className="mb-12">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-1.5 h-10 bg-gradient-to-b from-[#1a3a1a] to-[#2a5a2a] rounded-full" />
                            <div>
                                <h1 className="text-3xl sm:text-4xl font-medium text-[#1a2e1a] tracking-wide">
                                    Түгээмэл асуулт
                                </h1>
                                <p className="text-sm font-normal text-[#5a6a5a] mt-1">
                                    Таны асуултын хариултыг эндээс олоорой
                                </p>
                            </div>
                        </div>

                    </div>

                    {/* FAQ List with decorative numbering */}
                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={index}
                                className="group bg-white rounded-2xl border border-[#e0ece0] overflow-hidden transition-all duration-300 hover:shadow-[0_8px_24px_rgba(26,58,26,0.08)] hover:border-[#c8dcc8]"
                            >
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full px-6 py-5 flex items-center gap-4 text-left hover:bg-[#fafcfa] transition-colors duration-200"
                                >
                                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-[#e8f0e8] text-[#1a3a1a] text-xs font-medium flex items-center justify-center group-hover:bg-[#1a3a1a] group-hover:text-white transition-colors duration-300">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    <span className="flex-1 text-sm font-medium text-[#1a2e1a] tracking-wide pr-4">
                                        {faq.question}
                                    </span>
                                    <span className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${openIndex === index
                                        ? 'bg-[#1a3a1a] border-[#1a3a1a]'
                                        : 'border-[#d4e0d4] group-hover:border-[#1a3a1a]'
                                        }`}>
                                        <svg
                                            className={`w-3.5 h-3.5 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-white' : 'text-[#1a3a1a]'
                                                }`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </span>
                                </button>
                                <div
                                    className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                        }`}
                                >
                                    <div className="px-6 pb-6 pt-2 text-sm font-normal text-[#5a6a5a] leading-relaxed border-t border-[#f0f4f0] ml-11">
                                        <div className="flex items-start gap-3">
                                            <div className="w-1 h-8 bg-[#d4e0d4] rounded-full flex-shrink-0 mt-1" />
                                            <p>{faq.answer}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Contact CTA with enhanced design */}
                    <div className="mt-12 relative overflow-hidden rounded-2xl p-8 text-center border border-[#d4e0d4] bg-gradient-to-br from-[#e8f0e8] via-[#f0f7f0] to-[#dce8dc]">
                        {/* Decorative elements */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#1a3a1a]/5 rounded-full blur-2xl -mr-16 -mt-16" />
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#2a5a2a]/5 rounded-full blur-2xl -ml-12 -mb-12" />

                        <div className="relative z-10">
                            <div className="flex justify-center mb-4">
                                <div className="w-12 h-12 rounded-full bg-[#1a3a1a] flex items-center justify-center">
                                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-xl font-medium text-[#1a2e1a] tracking-wide">
                                Хариултаа олсонгүй юу?
                            </h3>
                            <p className="text-sm font-normal text-[#5a6a5a] mt-1 max-w-sm mx-auto">
                                Бидэнтэй шууд холбогдоорой. Бид танд туслахад баяртай байх болно.
                            </p>
                            <a
                                href="/contact"
                                className="inline-block mt-5 px-10 py-3 bg-[#1a3a1a] text-white text-sm font-medium rounded-xl hover:bg-[#2a4a2a] transition-all shadow-sm hover:shadow-md hover:scale-[1.02] tracking-wide"
                            >
                                Холбоо барих
                            </a>
                        </div>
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