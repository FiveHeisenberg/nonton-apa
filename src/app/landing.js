"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Instrument_Serif } from "next/font/google";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400" });

const card =
  "absolute left-1/2 top-0 -ml-[12rem] h-[36rem] w-[24rem] origin-bottom rounded-[1.35rem] border transition-transform duration-500 ease-out motion-reduce:transition-none";

const COPY_FADE_DURATION = 300;
const BUTTON_SLIDE_DURATION = 400;
const ROLL_HANDOFF_DELAY = 200;

function Icon({ children, className = "h-6 w-6" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

export default function Landing({ onRoll, onMerged, error, rolling }) {
  const [merged, setMerged] = useState(false);
  const [entered, setEntered] = useState(false);
  const spread = entered && !merged;
  const notifiedRef = useRef(false);
  const mergeTimerRef = useRef(null);

  function notifyMerged() {
    if (notifiedRef.current) return;
    notifiedRef.current = true;
    mergeTimerRef.current = setTimeout(() => onMerged?.(), ROLL_HANDOFF_DELAY);
  }
  const [copyMounted, setCopyMounted] = useState(true);
  const [copyVisible, setCopyVisible] = useState(true);
  const copyTimerRef = useRef(null);
  const rollButtonRef = useRef(null);
  const buttonAnimRef = useRef(null);
  const prevButtonTopRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setEntered(true), 200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!rolling) {
      if (error) {
        setMerged(false);
        notifiedRef.current = false;
      }
      return;
    }

    setMerged(true);

    let timer;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      notifyMerged();
      return;
    }

    timer = setTimeout(notifyMerged, 500);

    return () => clearTimeout(timer);
  }, [rolling, onMerged]);

  useEffect(() => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }

    if (rolling) {
      setCopyVisible(false);
      copyTimerRef.current = setTimeout(
        () => setCopyMounted(false),
        COPY_FADE_DURATION
      );
      return () => {
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      };
    }

    setCopyMounted(true);
    let frame2;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => setCopyVisible(true));
    });
    return () => {
      cancelAnimationFrame(frame1);
      if (frame2) cancelAnimationFrame(frame2);
    };
  }, [rolling]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (mergeTimerRef.current) clearTimeout(mergeTimerRef.current);
      buttonAnimRef.current?.cancel();
    };
  }, []);

  useLayoutEffect(() => {
    const button = rollButtonRef.current;
    if (!button) return;

    const visualTop = button.getBoundingClientRect().top;
    buttonAnimRef.current?.cancel();
    const layoutTop = button.getBoundingClientRect().top;
    const prevTop = prevButtonTopRef.current;
    prevButtonTopRef.current = layoutTop;

    const startTop =
      prevTop != null && Math.abs(prevTop - layoutTop) >= 1 ? prevTop : visualTop;
    const delta = startTop - layoutTop;
    if (Math.abs(delta) < 1) return;

    buttonAnimRef.current = button.animate(
      [{ transform: `translateY(${delta}px)` }, { transform: "translateY(0)" }],
      { duration: BUTTON_SLIDE_DURATION, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }, [copyMounted]);

  const copyStyle = {
    opacity: copyVisible ? 1 : 0,
    transition: `opacity ${COPY_FADE_DURATION}ms ease`,
  };

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-start px-[2rem] text-center">
      <div className="mt-[8.2rem] h-[2.25rem] shrink-0" aria-hidden="true" />
      {/* Tiga kartu tertutup: filmnya belum ketahuan */}
      <button
        type="button"
        onClick={onRoll}
        disabled={rolling}
        aria-label="Roll a random movie"
        className="group relative mt-[2.05rem] h-[36rem] w-[24rem] shrink-0 cursor-pointer"
      >
        <span
          onTransitionEnd={(e) => {
            if (e.target !== e.currentTarget) return;
            if (!["transform", "translate", "rotate"].includes(e.propertyName)) return;
            if (merged && !notifiedRef.current) {
              notifyMerged();
            }
          }}
          className={`${card} ${
            spread
              ? "-translate-x-[9rem] -rotate-[11deg] group-hover:-translate-x-[11rem] group-hover:-rotate-[15deg]"
              : "translate-x-0 rotate-0"
          } border-white/10 bg-[#5c0e16]`} />
        <span className={`${card} ${
          spread
            ? "translate-x-[9rem] rotate-[11deg] group-hover:translate-x-[11rem] group-hover:rotate-[15deg]"
            : "translate-x-0 rotate-0"
        } border-white/10 bg-[#2a0a0c]`} />
        <span className={`${card} flex items-center justify-center border-white/25 bg-gradient-to-b from-[#6a1118] to-[#1d0809] shadow-2xl ${
          merged ? "" : "group-hover:-translate-y-[1rem]"
        }`}>
          <span className={`${serif.className} text-[13rem] leading-none text-[#f8dcda]`}>?</span>
        </span>
      </button>

      {copyMounted && (
        <h2 className={`${serif.className} mt-[4rem] text-[5.2rem] leading-[5.4rem] text-[#f8dcda]`} style={copyStyle}>
          Can’t decide?
          <br />
          Let the dice pick.
        </h2>
      )}

      {copyMounted && (
        <p className="mt-[1.6rem] max-w-[30rem] text-[1.4rem] leading-[2.1rem] text-[#e9bcb9]" style={copyStyle}>
          One roll gives you one movie, with its rating, runtime, and story.
        </p>
      )}

      <button
        ref={rollButtonRef}
        type="button"
        onClick={onRoll}
        disabled={rolling}
        className="mt-[2.8rem] flex h-[4.6rem] w-[13.6rem] shrink-0 cursor-pointer items-center justify-center gap-3 rounded-[1rem] bg-[#f8dcda] text-[1.4rem] font-semibold text-[#2a0a0c] shadow-lg transition-colors duration-200 hover:bg-[#c81e2c] hover:text-[#f8dcda]"
      >
        <Icon>
            <rect x="3" y="3" width="18" height="18" rx="2"/>
            <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" strokeWidth="3" />
        </Icon>
        Lets Roll!
      </button>

      {error && (
        <p role="alert" className="mt-[1.2rem] text-[1.1rem] text-red-300">
          {error}. Coba roll lagi.
        </p>
      )}
    </section>
  );
}
