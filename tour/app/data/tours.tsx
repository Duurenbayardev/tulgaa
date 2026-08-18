// app/data/tours.ts

export interface Tour {
    id: number;
    destination: string;
    title: string;
    date: string;
    price: number;
    priceDisplay: string;
    days: number;
    daysDisplay: string;
    nights: number;
    tag: string | null;
    type: string;
    bgGradient: string;
    month: string;
    country: string;
    description: string;
    location: string;
    rating: number;
    reviews: number;
    images: string[];
    itinerary: {
        day: string;
        title: string;
        items: {
            time: string;
            desc: string;
            detail?: string;
        }[];
    }[];
    included: string[];
    additionalInfo: string[];
}

export const allTours: Tour[] = [
    {
        id: 1,
        destination: "Egypt",
        title: "ЕГИПЕТ УЛСЫН АЯЛАЛ",
        date: "2026.09.02 – 09.08",
        price: 6590000,
        priceDisplay: "6,590,000₮",
        days: 8,
        daysDisplay: "8 өдөр",
        nights: 7,
        tag: null,
        type: "Гадаад аялал",
        bgGradient: "from-[#f0e8d8] to-[#d4b896]",
        month: "Есдүгээр сар",
        country: "Египет",
        description: "Египет улсын гайхамшигт Шарм Эль Шейх хотод 8 хоногийн аялал. Улаан тэнгисийн эрэг, Рас Мохаммед үндэсний цэцэрлэгт хүрээлэн, эртний пирамидууд, Луксорын сүм хийдүүд - энэ бүхэн таныг хүлээж байна.",
        location: "Шарм Эль Шейх, Египет",
        rating: 4.9,
        reviews: 128,
        images: [
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=1200&q=80",
        ],
        itinerary: [
            {
                day: "ӨДӨР-1",
                title: "УБ - Астана",
                items: [
                    { time: "🌅 Өглөө", desc: "Аялал эхлэх өдөр /УБ-Астана 07:30-09:00/", detail: "Аялагчид өглөө 04:30 цагт Хөшигийн хөндийн нисэх онгоцны буудал дээр ирж бүртгэлдээ орно. 07:30 цагт УБ-с нисэж 09:00 цагт Астана хотод буух болно." },
                    { time: "☀️ Өдөр", desc: "Дараагийн нислэг хүртэл 24 цаг гаруй хүлээлгэтэй тул хоол болон бусад зардал аялагчид өөрсдөө хариуцах болно." }
                ]
            },
            {
                day: "ӨДӨР-2",
                title: "Астана - Шарм Эл Шэйх (Египет)",
                items: []
            },
            {
                day: "ӨДӨР-3",
                title: "Шарм Эль Шэйх - Рас Мохаммед руу цагаан арлын аялал",
                items: [
                    { time: "🍳 Өглөө", desc: "Өглөөний цайны дараа Рас Мохаммед үндэсний цэцэрлэгт хүрээлэн рүү аялал эхэлнэ." },
                    { time: "🍜 Өдөр", desc: "Цагаан элсэн дээр амрах, шумбах, далайн амьтдыг ажиглах." }
                ]
            },
            {
                day: "ӨДӨР-4",
                title: "Шарм Эль Шэйх - Каир - Луксор",
                items: [
                    { time: "🍜 Өдөр", desc: "Каир хотоор зорчиж, пирамидуудыг үзэх. Луксор хотод очиж эртний сүм хийдүүдтэй танилцах." }
                ]
            },
            {
                day: "ӨДӨР-5",
                title: "Луксор - Шарм Эль Шейх",
                items: [
                    { time: "🍳 Өглөө", desc: "Луксорын сүм хийдүүдээр аялах." },
                    { time: "🍜 Өдөр", desc: "Шарм Эль Шейх хотод буцаж ирэх." }
                ]
            },
            {
                day: "ӨДӨР-6",
                title: "Шарм Эль Шейх (Чөлөөт өдөр)",
                items: [
                    { time: "🍳 Өглөө", desc: "Чөлөөт цаг. Далайн эрэг дээр амрах, нэмэлт аялалууд хийх боломжтой." }
                ]
            },
            {
                day: "ӨДӨР-7",
                title: "Шарм Эль Шейх (Чөлөөт өдөр)",
                items: [
                    { time: "🍳 Өглөө", desc: "Чөлөөт цаг. Сүүлийн өдрийг далайн эрэг дээр өнгөрүүлэх." }
                ]
            },
            {
                day: "ӨДӨР-8",
                title: "Аяллын сүүлийн өдөр Шарм Эль Шейх хотоос УБ-руу буцах",
                items: []
            }
        ],
        included: [
            "Агаарын тийз",
            "Зочид буудлын байр",
            "Өдөрт 3 хоол",
            "Хөтөчийн үйлчилгээ",
            "Тээврийн хэрэгсэл",
            "Даатгал",
            "Визний дэмжлэг"
        ],
        additionalInfo: [
            "Агаарын тийз, зочид буудлын байр, хоолны үйлчилгээ",
            "Мэргэжлийн хөтөчийн үйлчилгээ",
            "Даатгал, визний дэмжлэг",
            "Бүх татвар, хураамжууд багтсан"
        ]
    },
    // Add more tours here...
];