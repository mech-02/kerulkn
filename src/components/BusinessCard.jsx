import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Interactive 3D acrylic business card with 5-second auto-flip,
 * pointer tilt/gloss tracking, and smooth lift physics.
 */
export function BusinessCard() {
  const cardRef = useRef(null);
  const areaRef = useRef(null);
  const [autoFlip, setAutoFlip] = useState(false);
  const [hoverFlip, setHoverFlip] = useState(false);
  const [focusFlip, setFocusFlip] = useState(false);
  const [tapFlip, setTapFlip] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipping, setIsFlipping] = useState(false);
  const [assetsReady, setAssetsReady] = useState(true);

  const hoverTimerRef = useRef(null);
  const autoTimerRef = useRef(null);
  const pulseTimerRef = useRef(null);
  const lastFlippedRef = useRef(false);
  const loadedCountRef = useRef(0);

  const flipped = autoFlip !== (hoverFlip || focusFlip || tapFlip);

  const scheduleAuto = useCallback(() => {
    clearTimeout(autoTimerRef.current);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || document.hidden || hoverFlip || focusFlip) return;
    autoTimerRef.current = setTimeout(() => {
      setAutoFlip((prev) => !prev);
    }, 5000);
  }, [hoverFlip, focusFlip]);

  useEffect(() => {
    if (flipped !== lastFlippedRef.current) {
      lastFlippedRef.current = flipped;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        setIsFlipping(true);
        clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = setTimeout(() => setIsFlipping(false), 480);
      }
    }
  }, [flipped]);

  useEffect(() => {
    scheduleAuto();
    const onVisibility = () => {
      if (document.hidden) clearTimeout(autoTimerRef.current);
      else scheduleAuto();
    };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = () => {
      if (motion.matches) {
        clearTimeout(autoTimerRef.current);
        setIsFlipping(false);
      } else {
        scheduleAuto();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', onMotion);
    return () => {
      clearTimeout(autoTimerRef.current);
      clearTimeout(hoverTimerRef.current);
      clearTimeout(pulseTimerRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onMotion);
    };
  }, [scheduleAuto, autoFlip]);

  const checkImages = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    const images = [...card.querySelectorAll('img')];
    const ready = images.every((img) => img.complete && img.naturalWidth > 0);
    setAssetsReady(ready);
    if (ready && areaRef.current && images[0]) {
      areaRef.current.style.setProperty(
        '--card-ratio',
        `${images[0].naturalWidth}/${images[0].naturalHeight}`
      );
    }
  }, []);

  useEffect(() => {
    checkImages();
  }, [checkImages]);

  const handlePointerEnter = (event) => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (event.pointerType !== 'mouse' || !fine) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsHovered(true);
    clearTimeout(autoTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setHoverFlip(true);
    }, reduced ? 0 : 120);
  };

  const handlePointerMove = (event) => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || event.pointerType !== 'mouse' || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width) * 2 - 1));
    const y = Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height) * 2 - 1));
    cardRef.current.style.setProperty('--tilt-x', `${-y * 10}deg`);
    cardRef.current.style.setProperty('--tilt-y', `${x * 10}deg`);
    cardRef.current.style.setProperty('--shine-x', `${50 + x * 40}%`);
  };

  const handlePointerLeave = () => {
    clearTimeout(hoverTimerRef.current);
    setHoverFlip(false);
    setIsHovered(false);
    if (cardRef.current) {
      cardRef.current.style.setProperty('--tilt-x', '0deg');
      cardRef.current.style.setProperty('--tilt-y', '0deg');
      cardRef.current.style.setProperty('--shine-x', '30%');
    }
  };

  const handleFocus = () => {
    if (cardRef.current?.matches(':focus-visible')) {
      clearTimeout(autoTimerRef.current);
      setFocusFlip(true);
    }
  };

  const handleBlur = () => {
    setFocusFlip(false);
    setTapFlip(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      clearTimeout(hoverTimerRef.current);
      setFocusFlip((prev) => !(prev || tapFlip));
      setTapFlip(false);
      setHoverFlip(false);
      scheduleAuto();
    }
  };

  const handleClick = (event) => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const pointerType = event.nativeEvent?.pointerType;
    if (pointerType === 'touch' || pointerType === 'pen' || !fine) {
      setTapFlip((prev) => !prev);
      setFocusFlip(false);
      scheduleAuto();
      return;
    }
    window.open('https://www.linkedin.com/in/mohdkahirul', '_blank', 'noopener,noreferrer');
  };

  const sceneClass = [
    'card-scene',
    assetsReady ? 'assets-ready' : '',
    isHovered ? 'is-hovered' : '',
    isFlipping ? 'is-flipping' : '',
    flipped ? 'is-flipped' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="card-assembly">
      <aside ref={areaRef} className="card-area" aria-label="Kerul’s business card">
        <div className="card-ground" aria-hidden="true" />
        <div className="card-float">
          <div
            ref={cardRef}
            className={sceneClass}
            id="business-card"
            role="button"
            tabIndex={0}
            aria-label="Business card, press to flip"
            aria-pressed={flipped}
            aria-describedby="card-hint"
            onPointerEnter={handlePointerEnter}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onClick={handleClick}
          >
            <div className="card-tilt" hidden={!assetsReady}>
              <div className="card-inner">
                <div className="card-face front" aria-hidden={flipped}>
                  <img
                    className="face"
                    src="/assets/card-acrylic-front-1200.webp"
                    decoding="async"
                    alt="Front of Kerul’s glossy yellow acrylic card, with KERUL.KN, ART + CODE and die-cut stickers"
                    onLoad={() => {
                      loadedCountRef.current += 1;
                      checkImages();
                    }}
                    onError={checkImages}
                  />
                  <span className="card-gloss" aria-hidden="true" />
                </div>
                <div className="card-face back" aria-hidden={!flipped}>
                  <img
                    className="face"
                    src="/assets/card-acrylic-back-1200.webp"
                    decoding="async"
                    alt="Back of Kerul’s glossy blue acrylic card, with cream KN monogram, Sabah location and @kerul.kn"
                    onLoad={() => {
                      loadedCountRef.current += 1;
                      checkImages();
                    }}
                    onError={checkImages}
                  />
                  <span className="card-gloss" aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="asset-pending" hidden={assetsReady}>
              <span>BUSINESS CARD / ASSETS PENDING</span>
              <p>
                Your two original card images
                <br />
                will appear here.
              </p>
              <small>card-front.png + card-back.png</small>
            </div>
          </div>
        </div>
        <div className="card-hint" id="card-hint">
          <span>a little curious?</span>
          <small>hover to flip</small>
          <svg viewBox="0 0 100 60" aria-hidden="true">
            <path d="M5 50C60 60 94 30 80 7m-10 9L80 5l11 10" />
          </svg>
        </div>
      </aside>
    </div>
  );
}
