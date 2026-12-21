"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./SplitFlap.module.css";

// Airport-board headline: cycles real MOP places and designs (Morro Bay is home, Palm Springs
// is a stockist, the rest are the animal / coast designs in the catalog).
const WORDS = ["MORRO BAY", "PALM SPRINGS", "PELICAN", "GULF COAST", "ALPACA", "RABBIT"];
const COLS = 12;
const HOLD_MS = 2600;
const STEP_MS = 75;
const ALPHA = "ABCDEFGHIJKLMNOPRSTUVWY";

const pad = (w: string) => {
  const left = Math.floor((COLS - w.length) / 2);
  return (" ".repeat(left) + w).padEnd(COLS, " ").split("");
};

function Tile({ target, delay, animate }: { target: string; delay: number; animate: boolean }) {
  const [cur, setCur] = useState(target);
  const [prev, setPrev] = useState(target);
  const [flip, setFlip] = useState(0);
  const curRef = useRef(target);

  useEffect(() => {
    if (target === curRef.current) return;
    if (!animate) {
      curRef.current = target;
      setCur(target);
      setPrev(target);
      return;
    }
    const seq: string[] = [];
    const n = target === " " ? 1 : 2;
    for (let i = 0; i < n; i++) seq.push(ALPHA[Math.floor(Math.random() * ALPHA.length)]);
    seq.push(target);
    const timers: ReturnType<typeof setTimeout>[] = [];
    seq.forEach((ch, i) => {
      timers.push(
        setTimeout(() => {
          setPrev(curRef.current);
          curRef.current = ch;
          setCur(ch);
          setFlip((f) => f + 1);
        }, delay + i * STEP_MS * 2),
      );
    });
    return () => timers.forEach(clearTimeout);
  }, [target, delay, animate]);

  const show = (c: string) => (c === " " ? " " : c);
  const blank = cur === " " && prev === " ";
  return (
    <span className={`${styles.tile} ${blank ? styles.blank : ""}`} aria-hidden="true">
      <span className={`${styles.half} ${styles.top}`}><i>{show(cur)}</i></span>
      <span className={`${styles.half} ${styles.bottom}`}><i>{show(flip ? prev : cur)}</i></span>
      {flip > 0 && (
        <>
          <span key={`t${flip}`} className={`${styles.half} ${styles.top} ${styles.flapTop}`}><i>{show(prev)}</i></span>
          <span key={`b${flip}`} className={`${styles.half} ${styles.bottom} ${styles.flapBottom}`}><i>{show(cur)}</i></span>
        </>
      )}
    </span>
  );
}

export default function SplitFlap() {
  const [idx, setIdx] = useState(0);
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return; // static first word, never flips
    setAnimate(true);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      timer = setTimeout(() => {
        setIdx((i) => (i + 1) % WORDS.length);
        tick();
      }, HOLD_MS + 1100);
    };
    const onVis = () => {
      clearTimeout(timer);
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVis);
    if (!document.hidden) tick();
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const chars = pad(WORDS[idx]);
  return (
    <div className={styles.board}>
      <span className={styles.sr}>Designs from {WORDS.map((w) => w.toLowerCase()).join(", ")}</span>
      <div className={styles.row} aria-hidden="true">
        {chars.map((c, i) => (
          <Tile key={i} target={c} delay={i * 35} animate={animate} />
        ))}
      </div>
    </div>
  );
}
