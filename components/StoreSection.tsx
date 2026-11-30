import { stores, mapsHref } from "@/lib/stores";
import InViewVideo from "./InViewVideo";
import styles from "./StoreSection.module.css";

// "Find MOP in stores": two columns on a computer, stacked on a phone. Both clips load
// nothing until scrolled near (InViewVideo: preload none + poster), so the page stays light.
export default function StoreSection() {
  return (
    <section className={styles.section} aria-labelledby="find-mop">
      <h2 id="find-mop" className={styles.heading}>Find MOP in stores</h2>
      <div className={styles.cards}>
        {stores.map((s) => (
          <article key={s.id} className={styles.card} data-store={s.id}>
            <InViewVideo src={s.video} poster={s.poster} width={s.videoSize.width} height={s.videoSize.height} style={{ width: "100%", maxWidth: 300, borderRadius: 12, margin: "0 auto", display: "block" }} />
            {s.edition && <p className={styles.edition}>{s.edition}</p>}
            <h3 className={styles.name}>{s.name}</h3>
            <p className={styles.address}>
              {s.street}
              <br />
              {s.cityLine}
            </p>
            <p className={styles.carries}>{s.carries}</p>
            <p className={styles.links}>
              <a className={styles.directions} href={mapsHref(s.mapsQuery)} target="_blank" rel="noopener noreferrer">
                Get directions
              </a>
              {s.site && (
                <a className={styles.site} href={s.site.href} target="_blank" rel="noopener noreferrer">
                  Visit {s.site.label}
                </a>
              )}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
