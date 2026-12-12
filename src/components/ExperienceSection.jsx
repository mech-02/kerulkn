import { useEffect, useRef, useState } from 'react';
import { PhysicsDropBox } from './PhysicsDropBox';

const PROJECTS = [
  {
    num: '01',
    title: 'Logistics & Transport App',
    role: 'UI/UX & Mobile Development',
    summary:
      'Cross-platform Flutter workflows covering delivery receipts, billing, and transport operations—digitising paper & spreadsheet processes.',
    tags: ['Flutter', 'Dart', 'UI/UX', 'REST API'],
  },
  {
    num: '02',
    title: 'AI-Powered Campaign Platform',
    role: 'Full-Stack & AI Automation',
    summary:
      'End-to-end contest submission platform with AI receipt verification. Processed 4,000+ submissions from 2,000 participants, automating 81% of approvals.',
    tags: ['Laravel', 'Python', 'AI Automation', 'MySQL'],
  },
  {
    num: '03',
    title: 'Attendance + WhatsApp System',
    role: 'Full-Stack & Messaging Integration',
    summary:
      'Automated attendance tracking integrated with WhatsApp notifications and real-time status updates across web and mobile.',
    tags: ['Laravel', 'Flutter', 'React', 'Twilio'],
  },
  {
    num: '04',
    title: 'Palm Oil Mill Management System',
    role: 'Full-Stack Web System',
    summary:
      'Centralised workforce management system for attendance, task assignments, work progress, payslips, and commission tracking.',
    tags: ['Laravel', 'PHP', 'MySQL', 'Web App'],
  },
  {
    num: '05',
    title: 'Photoshop-Style CV Prototype',
    role: 'Computer Vision · Python',
    summary:
      'Desktop image-editing prototype built with PyQt6 and computer vision pipelines for interactive filters, masking, and pixel processing.',
    tags: ['Python', 'PyQt6', 'Computer Vision'],
  },
  {
    num: '06',
    title: 'AI Data Analysis & Modelling',
    role: 'Data Science · RStudio',
    summary:
      'Exploratory data analysis, statistical modelling, and visualisation workflows built in RStudio for artificial intelligence coursework.',
    tags: ['RStudio', 'R', 'Data Analysis', 'AI'],
  },
  {
    num: '07',
    title: 'FPS Monster Shooter Game',
    role: 'Browser Game Development',
    summary:
      'First-person monster shooter built from scratch in the browser with custom enemy waves, hit detection, and HUD mechanics.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Game Dev'],
  },
  {
    num: '08',
    title: 'STEM Virtual Lab Application',
    role: 'Mobile App · University Project',
    summary:
      'Interactive Flutter app with virtual science laboratory simulations so students can explore experiments without physical lab equipment.',
    tags: ['Flutter', 'Dart', 'Simulation', 'HCI'],
  },
  {
    num: '09',
    title: 'Custom WordPress Websites',
    role: 'Web Design & Deployment',
    summary:
      'Delivered multiple responsive business and portfolio websites—handling custom layouts, plugins, cPanel hosting, and maintenance.',
    tags: ['WordPress', 'Elementor', 'PHP', 'cPanel'],
  },
];

/**
 * Sticky horizontal-scroll engineering showcase: pins the viewport while
 * vertical scroll glides horizontally through all 4 projects, followed by
 * the interactive 2D gravity PhysicsDropBox.
 */
export function ExperienceSection({ sectionRef }) {
  const pinRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [translateX, setTranslateX] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const pin = pinRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!pin || !viewport || !track) return;

      const rect = pin.getBoundingClientRect();
      const totalScroll = Math.max(1, pin.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, Math.min(totalScroll, -rect.top));
      const p = scrolled / totalScroll;
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);

      setProgress(p);
      setTranslateX(-p * maxShift);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="exp-section"
      id="work"
      aria-labelledby="exp-heading"
    >
      <div ref={pinRef} className="exp-pin-outer">
        <div className="exp-pin-inner">
          <div
            className="exp-watermark"
            aria-hidden="true"
            style={{
              transform: `translate3d(${(-progress * 18).toFixed(2)}%, -50%, 0)`,
            }}
          >
            SYSTEMS // APPS // AI
          </div>
          <img
            src="/assets/pixels/star.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-star"
            style={{
              transform: `translate3d(${(progress * 42).toFixed(1)}px, ${(progress * -18).toFixed(1)}px, 0) rotate(${(progress * 18).toFixed(1)}deg)`,
            }}
          />
          <img
            src="/assets/pixels/chat.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-chat"
            style={{
              transform: `translate3d(${(-progress * 36).toFixed(1)}px, ${(progress * 20).toFixed(1)}px, 0) rotate(${(-progress * 12).toFixed(1)}deg)`,
            }}
          />
          <img
            src="/assets/pixels/heart.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-heart"
            style={{
              transform: `translate3d(${(progress * 28).toFixed(1)}px, ${(progress * 22).toFixed(1)}px, 0)`,
            }}
          />
          <div className="exp-container">
            <div className="exp-header">
              <div>
                <span className="exp-pill">SOFTWARE ENGINEERING · WHAT I BUILD</span>
                <h2 id="exp-heading">
                  Systems &amp; <span className="exp-accent">Experience</span>
                </h2>
              </div>
              <div className="exp-header-right">
                <p className="exp-sub">
                  Scroll to glide horizontally through shipped web platforms,
                  Flutter apps, and AI-powered automation.
                </p>
                <div className="exp-progress-bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress})` }} />
                  <img
                    src="/assets/pixels/cursor.svg"
                    alt=""
                    className="exp-progress-cursor"
                    style={{ left: `${(progress * 100).toFixed(2)}%` }}
                  />
                </div>
              </div>
            </div>

            <div ref={viewportRef} className="exp-scroll-viewport">
              <div
                ref={trackRef}
                className="exp-scroll-track"
                style={{ transform: `translate3d(${translateX.toFixed(1)}px, 0, 0)` }}
              >
                {PROJECTS.map((proj) => (
                  <article key={proj.title} className="exp-card">
                    <div className="exp-card-top">
                      <span className="exp-role">{proj.role}</span>
                      <span className="exp-num">{proj.num}</span>
                    </div>
                    <h3>{proj.title}</h3>
                    <p>{proj.summary}</p>
                    <div className="exp-tags">
                      {proj.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="exp-container exp-physics-container">
        <PhysicsDropBox />
      </div>
    </section>
  );
}
