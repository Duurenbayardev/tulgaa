import { Playfair_Display, Jost } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin", "cyrillic"],
  weight: "500",
  variable: "--font-display",
});

const jost = Jost({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500"],
  variable: "--font-body",
});

export default function Home() {
  return (
    <div
      className={`${playfair.variable} ${jost.variable} flex min-h-screen flex-1 items-center justify-center px-6 py-24 text-[#fefcfb]`}
      style={{
        background:
          "radial-gradient(130% 150% at 50% -20%, #034078 0%, #001f54 50%, #00143a 100%)",
      }}
    >
      <main className="flex w-full max-w-md flex-col items-center text-center">
        <p
          className="mb-12 text-4xl uppercase tracking-[0.2em] text-[#fefcfb]/55 opacity-0"
          style={{
            fontFamily: "var(--font-body)",
            animation: "fadeUp 0.9s ease forwards",
          }}
        >
          Tulga Tour
        </p>

        <h1
          className="mb-7 text-4xl leading-tight sm:text-5xl opacity-0"
          style={{
            fontFamily: "var(--font-display)",
            fontWeight: 500,
            animation: "fadeUp 1s ease 0.15s forwards",
          }}
        >
          Сайт засвартай.
        </h1>

        <span
          className="mb-7 h-px w-8 bg-[#1282a2] opacity-0"
          style={{ animation: "fadeUp 1s ease 0.3s forwards" }}
        />

        <p
          className="text-sm leading-relaxed text-[#fefcfb]/60 opacity-0"
          style={{
            fontFamily: "montsterrat",
            fontWeight: 300,
            animation: "fadeUp 1s ease 0.45s forwards",
          }}
        >
          Удахгүй эргэн ирнэ.
        </p>
      </main>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; }
        }
      `}</style>
    </div>
  );
}