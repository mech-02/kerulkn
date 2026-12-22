import { HalftoneReveal } from './reactbits/HalftoneReveal';
import { PatternWaves } from './reactbits/PatternWaves';
import { TechCarousel } from './TechCarousel';

/**
 * Blue & yellow About section featuring a PatternWaves backdrop,
 * HalftoneReveal cutout portrait, software developer focus, doodle hobby note,
 * and interactive tech stack carousel.
 */
export function AboutSection({ sectionRef, progress = 0 }) {
  return (
    <section
      ref={sectionRef}
      className="about-section"
      id="about"
      aria-labelledby="about-heading"
      style={{ '--about-enter': Math.min(1, Math.max(0, (progress - 0.12) / 0.65)) }}
    >
      <PatternWaves dotColor="#2454F4" accentColor="#1F1E1A" spacing={28} />

      <div className="about-container">
        <header className="about-top">
          <span>SOFTWARE DEVELOPER · DOODLE HOBBYIST</span>
          <span>SABAH, MALAYSIA</span>
        </header>

        <div className="about-grid">
          <div className="about-portrait-col">
            <div className="about-portrait-card">
              <HalftoneReveal
                src="/assets/kai-cutout.webp"
                alt="Portrait of Kai (Kerul) with interactive halftone reveal"
                dotSize={7}
                revealRadius={96}
              />
            </div>
          </div>

          <div className="about-copy-col">
            <div className="about-pill">ABOUT ME</div>
            <h2 id="about-heading">
              Hello! <span className="about-name">I’m Kai</span>
            </h2>
            <p className="about-lead">
              I’m a <strong>software developer</strong> from Sabah, Malaysia—building
              responsive web apps, mobile experiences, and backend systems from sketch
              to production.
            </p>
            <div className="about-hobby-card">
              <span className="about-hobby-tag">CREATIVE HOBBY · 4+ YEARS</span>
              <p>
                Outside of code, I love <strong>doodle art &amp; illustration</strong>—turning
                local culture, places, and stories into Sampul Raya, T-shirts,
                packaging, and book covers.
              </p>
            </div>
          </div>
        </div>

        <TechCarousel />

        <footer className="about-footer">
          <a href="mailto:kerulkn02@gmail.com">kerulkn02@gmail.com</a>
          <a href="tel:+60177210810">+60 17 721 0810</a>
          <span>Kota Kinabalu · Sandakan · Sabah</span>
        </footer>
      </div>
    </section>
  );
}
