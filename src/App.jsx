import { useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BusinessCard } from './components/BusinessCard';
import { ClientWebsitesSection } from './components/ClientWebsitesSection';
import { DriftWallSection } from './components/DriftWallSection';
import { ExperienceSection } from './components/ExperienceSection';
import { JourneySection } from './components/JourneySection';
import { MobileAppsSection } from './components/MobileAppsSection';
import { BlurText } from './components/reactbits/BlurText';
import { ClickSpark } from './components/reactbits/ClickSpark';
import { Magnet } from './components/reactbits/Magnet';
import { RotatingText } from './components/reactbits/RotatingText';
import { SplitText } from './components/reactbits/SplitText';
import { useWorkspaceScene } from './hooks/useWorkspaceScene';

const ROLES = ['DOODLE ARTIST', 'UI DESIGNER', 'CREATIVE CODER'];
const WHATSAPP_URL =
  'https://wa.me/601160812294?text=Hi%20Kai%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20work%20with%20you!';

export default function App() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const ringRef = useRef(null);
  const aboutRef = useRef(null);
  const artworkRef = useRef(null);
  const appsRef = useRef(null);
  const workRef = useRef(null);
  const clientsRef = useRef(null);
  const storyRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeNav, setActiveNav] = useState('home');

  useWorkspaceScene(stageRef, canvasRef, ringRef);

  // Prevent casual image saving, dragging, and right-click context menu on images/canvases
  useEffect(() => {
    const blockMediaAction = (event) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('img, canvas, .drift-card, .app-phone-frame, .rb-halftone-frame')) {
        event.preventDefault();
      }
    };
    document.addEventListener('contextmenu', blockMediaAction);
    document.addEventListener('dragstart', blockMediaAction);
    return () => {
      document.removeEventListener('contextmenu', blockMediaAction);
      document.removeEventListener('dragstart', blockMediaAction);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const span = Math.max(360, window.innerHeight * 0.72);
      const p = Math.min(1, Math.max(0, window.scrollY / span));
      setScrollProgress(p);

      const artTop = artworkRef.current?.getBoundingClientRect().top ?? Infinity;
      const appsTop = appsRef.current?.getBoundingClientRect().top ?? Infinity;
      const workTop = workRef.current?.getBoundingClientRect().top ?? Infinity;
      const clientsTop = clientsRef.current?.getBoundingClientRect().top ?? Infinity;
      const storyTop = storyRef.current?.getBoundingClientRect().top ?? Infinity;
      if (storyTop <= window.innerHeight * 0.45) setActiveNav('story');
      else if (clientsTop <= window.innerHeight * 0.45) setActiveNav('clients');
      else if (workTop <= window.innerHeight * 0.45) setActiveNav('work');
      else if (appsTop <= window.innerHeight * 0.45) setActiveNav('apps');
      else if (artTop <= window.innerHeight * 0.45) setActiveNav('artwork');
      else if (p > 0.45) setActiveNav('about');
      else setActiveNav('home');
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const scrollToSection = (id) => {
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (id === 'artwork') {
      artworkRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (id === 'apps') {
      appsRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (id === 'work') {
      workRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (id === 'clients') {
      clientsRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (id === 'story') {
      storyRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    aboutRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className="page-shell"
      style={{
        '--scroll-p': scrollProgress,
        backgroundColor: scrollProgress > 0.35 ? '#FFE14D' : 'var(--paper)',
      }}
    >
      <main ref={stageRef} className="workspace" id="home">
        <canvas ref={canvasRef} id="grid" aria-hidden="true" />
        <div className="hero-container">
          <header className="masthead">
            <span className="edition">
              PERSONAL PORTFOLIO <span className="edition-year">© 2026</span>
            </span>
            <span className="location">
              <span className="location-dot" /> SABAH, MALAYSIA{' '}
              <span className="timezone">UTC +08</span>
            </span>
          </header>

          <section className="intro" aria-labelledby="intro-heading">
            <div className="eyebrow">
              <span className="mini-star">✳</span>{' '}
              <RotatingText texts={ROLES} interval={3200} /> × SOFTWARE DEVELOPER
            </div>
            <h1 id="intro-heading">
              <span className="headline-line">
                <span className="name-first">
                  <SplitText text="KERUL" delay={40} initialDelay={40} />
                  <span className="name-dot">
                    <SplitText text="." delay={40} initialDelay={240} />
                  </span>
                </span>
                <span className="name-last">
                  <SplitText text="KN" delay={40} initialDelay={280} />
                </span>
              </span>
            </h1>
          </section>

          <div className="hero-body">
            <div className="intro-bottom">
              <BlurText delay={220}>
                <p>
                  From a sketch to a working screen.
                  <br />
                  I’m Kerul, an <strong>artist and software developer</strong>
                  <br className="desktop-break" /> from Sabah, Malaysia. Always curious.
                  <br className="desktop-break" /> Always making something better.
                </p>
              </BlurText>
              <div className="intro-action">
                <Magnet padding={52} strength={0.26}>
                  <a
                    className="contact-button"
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Work with me{' '}
                    <svg className="arrow-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M7 17L17 7M9 7h8v8"
                      />
                    </svg>
                  </a>
                </Magnet>
                <span className="intro-note">Let’s turn that idea into something.</span>
              </div>
            </div>

            <BusinessCard />
          </div>
        </div>

        <div className="pixel-sprites" aria-hidden="true">
          <span className="sprite sprite-heart" />
          <span className="sprite sprite-star" />
          <span className="sprite sprite-cursor" />
          <span className="sprite sprite-bubble" />
          <span className="sprite sprite-star sprite-star-small" />
        </div>

        <div ref={ringRef} className="cursor-ring" id="cursor-ring" aria-hidden="true" />
      </main>

      <AboutSection sectionRef={aboutRef} progress={scrollProgress} />
      <DriftWallSection sectionRef={artworkRef} />
      <MobileAppsSection sectionRef={appsRef} />
      <ExperienceSection sectionRef={workRef} />
      <ClientWebsitesSection sectionRef={clientsRef} />
      <JourneySection sectionRef={storyRef} />

      <nav className="floating-nav" aria-label="Main navigation">
        <button
          type="button"
          className={activeNav === 'home' ? 'nav-home' : ''}
          aria-current={activeNav === 'home' ? 'page' : undefined}
          onClick={() => scrollToSection('home')}
        >
          Home
        </button>
        <button
          type="button"
          className={activeNav === 'about' ? 'nav-home' : ''}
          aria-current={activeNav === 'about' ? 'page' : undefined}
          onClick={() => scrollToSection('about')}
        >
          About
        </button>
        <button
          type="button"
          className={activeNav === 'artwork' ? 'nav-home' : ''}
          aria-current={activeNav === 'artwork' ? 'page' : undefined}
          onClick={() => scrollToSection('artwork')}
        >
          Artwork
        </button>
        <button
          type="button"
          className={activeNav === 'apps' ? 'nav-home' : ''}
          aria-current={activeNav === 'apps' ? 'page' : undefined}
          onClick={() => scrollToSection('apps')}
        >
          Apps
        </button>
        <button
          type="button"
          className={activeNav === 'work' ? 'nav-home' : ''}
          aria-current={activeNav === 'work' ? 'page' : undefined}
          onClick={() => scrollToSection('work')}
        >
          Work
        </button>
        <button
          type="button"
          className={activeNav === 'clients' ? 'nav-home' : ''}
          aria-current={activeNav === 'clients' ? 'page' : undefined}
          onClick={() => scrollToSection('clients')}
        >
          Clients
        </button>
        <button
          type="button"
          className={activeNav === 'story' ? 'nav-home' : ''}
          aria-current={activeNav === 'story' ? 'page' : undefined}
          onClick={() => scrollToSection('story')}
        >
          Story
        </button>
        <Magnet padding={26} strength={0.18}>
          <a
            className="contact-button"
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Work with me{' '}
            <svg className="arrow-icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 17L17 7M9 7h8v8"
              />
            </svg>
          </a>
        </Magnet>
      </nav>

      <ClickSpark />
    </div>
  );
}
