"use client";

import { useEffect, useState } from "react";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";

const sans = Instrument_Sans({ subsets: ["latin"] });
const serif = Instrument_Serif({ subsets: ["Latin"], weight: "400" });

const scaleCSS = `
  html {font-size: min(calc(100vw / 111), calc(100dvh / 89.75)); }
  html, body { margin: 0; overflow: hidden; }
`;

const background = `
  radial-gradient(ellipse 36% 44% at 72% 21%, rgba(106, 17, 24, 0.95), transparent 100%),
  radial-gradient(ellipse 34% 40% at 30% 74%, rgba(92, 14, 22, 0.95), transparent 100%),
  linear-gradient(135deg, #170a09 0%, #330609 25%, #48090e 50%, #33070a 75%, #180a09 100%) 
`;

function Icon({ children, className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

const title = "NONTON APA?";

function TypewriterTitle() {
  const [text, setText] = useState("");

  useEffect(() => {
    let index = 0;
    let timer;

    const type = () => {
      setText(title.slice(0, index + 1));
      index += 1;

      if (index < title.length) {
        timer = setTimeout(type, 100);
      } else {
        timer = setTimeout(() => {
          index = 0;
          setText("");
          type();
        }, 3000);
      }
    };
    type();
    return () => clearTimeout(timer);
  }, []);

  return (
    <h1 className="font-grime text-[2rem] tracking-tight text-second [-webkit-text-stroke:1px_var(--third)]">
      {text}
      <span className="animate-pulse"></span>
    </h1>
  );
}

export default function Home() {
  return (
    <>
    <style>{scaleCSS}</style>

    <main className={`${sans.className} flex h-dvh w-full flex-col items-center overflow-hidden text-[#f8dcda]`} style={{ background }}>
      {/* HEADER */}
      <header className="mt-[1.7rem] flex h-[3.3rem] w-full shrink-0 items-center justify-between px-[4.75rem]">
        <div className="flex items-center gap-3">
          <TypewriterTitle />
        </div>

        <button className="flex h-[3.3rem] items-center gap-3 rounded-full border border-white/15 bg-black/20 pl-6 pr-[1.4rem] text-[1.15rem] font-medium">
          <Icon className="h-[1.4rem] w-[1.4rem]">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="10" r="3" />
            <path d="M6.5 19c1-2.5 3-3.5 5.5-3.5s4.5 1 5.5 3.5" />
          </Icon>
          Watchlist 
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c81e2c] text-base text-third">2</span>
        </button>
      </header>

      <p className="mt-[8.2rem] shrink-0 text-[1.6rem] font-semibold leading-[2.25rem] text-[#e9bcb9]">You get...</p>

      <div className="mt-[2.05rem] h-[22.5rem] shrink-0 rounded-[1.35rem] border border-white/15 bg-black/60" />

      <h2 className={`${serif.className} mt-[2.2rem] shrink-0 text-[4.4rem] leading-[4.5rem] text-third`}>Interstellah</h2>

      <div className="mt-[0.95rem] flex h-[2.2rem] shrink-0 items-center text-[1.05rem] font-medium">
        <span className="flex h-full items-center gap-2 rounded-full border border-white/10 bg-white/10 px-[0.8rem]">
          <span className="text-[1.2rem] text-yellow-400">★</span>
          8.4
        </span>
        <span className="mx-[1.1rem] text-[#e9bcb9]">2024 • 1h 58m</span>
        <div className="flex h-full gap-[0.4rem]">
          {["Sci-Fi", "Thriller"].map((genre) => (
            <span key={genre} className="flex items-center rounded-full border border-white/10 bg-white/10 px-[0.8rem]">
              {genre}
            </span>
          ))}
        </div>
      </div>

      <p className="mt-[0.85rem] shrink-0 text-center text-[1.2rem] leading-[1.8rem] text-[#e9bcb9]">
        An orbital communications engineer intercepts a distress signal from her own station—twelve hours before it is scheduled to be sent.
      </p>

      <div className="mt-[1.1rem] flex shrink-0 gap-3 text-[1.3rem] font-semibold">
        <button className="flex h-[3.3rem] w-[15rem] items-center justify-center gap-3 rounded-full border border-white/15 bg-white/10">
          <Icon>
            <circle cx="12" cy="12" r="9"/>
            <path d="M10 8.5v7l5.5-3.5z" fill="currentColor" />
          </Icon>
          Watch Trailer
        </button>
        <button className="flex h-[3.3rem] w-[17.6rem] items-center justify-center gap-3 rounded-full border border-white/15 bg-black/20">
          <Icon>
            <path d="M13 4H6v17l6-4 6 4V11M18 2v6M15 5h6"/>
          </Icon>
          Save to Watchlist
        </button>
      </div>

      <button className="mt-[2.8rem] flex h-[4.6rem] w-[13.6rem] shrink-0 items-center justify-center gap-3 rounded-[1rem] bg-third text-[1.3rem] font-semibold text-[#2a0a0c] shadow-lg">
        <Icon>
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" strokeWidth="3" />
        </Icon>
        Lets Roll!
      </button>
    </main>
    </>
  );
}