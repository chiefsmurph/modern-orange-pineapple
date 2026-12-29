"use client";
import Image from "next/image";
import { useState } from "react";
import type { GiftDesign } from "@/lib/gift-pages";
import { LIMITS } from "@/lib/gift-pages";
import styles from "./GiftForm.module.css";

// The gift page: featured shirt, a few others, one form. Nothing here goes to analytics or into a URL.
export default function GiftForm({ slug, featured, others }: { slug: string; featured: GiftDesign; others: GiftDesign[] }) {
  const all = [featured, ...others];
  const [key, setKey] = useState(featured.key);
  const design = all.find((d) => d.key === key) ?? featured;
  const [size, setSize] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const pick = (d: GiftDesign) => {
    setKey(d.key);
    if (!d.sizes.includes(size)) setSize("");
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (!size) return setError("Please pick a size.");
    if (!name.trim()) return setError("Please enter your name.");
    if (address.trim().length < 10) return setError("Please enter your full mailing address.");
    setBusy(true);
    try {
      const r = await fetch("/api/gift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, design: key, size, name, address, note, website }),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (r.ok && j.ok) setDone(true);
      else setError(j.error || "Something went wrong. Please try again.");
    } catch {
      setError("We could not reach the site. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <section className={styles.thanks} role="status" aria-live="polite">
        <h2 className={styles.h2}>Thank you</h2>
        <p className={styles.line}>We got your request for the {design.label}, size {size}. We will mail it to the address you gave us.</p>
        <p className={styles.line}>That is all you need to do. We only used your address for this one shirt.</p>
        <p className={styles.line}>And if you&apos;d ever want to make a shirt together, I&apos;d love to send you some ideas.</p>
        <p className={styles.line}>John</p>
      </section>
    );
  }

  return (
    <>
      <section className={styles.featured} aria-label="Your shirt">
        <p className={styles.kicker}>We picked this one for you</p>
        <Image src={featured.image} alt={featured.alt} width={800} height={800} sizes="(max-width: 600px) 92vw, 460px" priority className={styles.big} />
        <h2 className={styles.h2}>{featured.label}</h2>
      </section>

      <section aria-label="Other shirts" className={styles.others}>
        <p className={styles.kicker}>Or pick a different one</p>
        <div className={styles.grid}>
          {all.map((d) => (
            <button type="button" key={d.key} className={`${styles.tile} ${d.key === key ? styles.on : ""}`} aria-pressed={d.key === key} onClick={() => pick(d)}>
              <Image src={d.image} alt={d.alt} width={400} height={400} sizes="(max-width: 600px) 30vw, 140px" />
              <span>{d.key === featured.key ? "Our pick" : d.label}</span>
            </button>
          ))}
        </div>
      </section>

      <form className={styles.form} onSubmit={submit} noValidate>
        <p className={styles.chosen}>Your shirt: <b>{design.label}</b></p>
        <label className={styles.label}>
          Size
          <select value={size} onChange={(e) => setSize(e.target.value)} className={styles.input} required>
            <option value="">Choose a size</option>
            {design.sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className={styles.label}>
          Name
          <input className={styles.input} value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className={styles.label}>
          Mailing address
          <textarea className={styles.input} rows={4} value={address} maxLength={LIMITS.address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" />
        </label>
        <label className={styles.label}>
          A note, if you like (optional)
          <textarea className={styles.input} rows={3} value={note} maxLength={LIMITS.note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <input className={styles.hp} tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="submit" className={styles.send} disabled={busy}>{busy ? "Sending..." : "Send me the shirt"}</button>
        <ul className={styles.terms}>
          <li>It is free. You do not have to buy anything.</li>
          <li>You do not have to post about it or do anything in return.</li>
          <li>We use your address only to mail you this shirt.</li>
        </ul>
      </form>
    </>
  );
}
