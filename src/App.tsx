import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initCartonScene } from './carton3d';
import {
  ALL_BULLES_CIRCLES,
  FLAVOURS,
  INTRO_LINES,
  RAINBOW_CLASSES,
  RING_ANGLES,
  STORY_CARDS,
  WIPE_BLOBS,
} from './constants';

gsap.registerPlugin(ScrollTrigger);

function renderRainbowText(lines: string[], colorize: boolean) {
  let colorIdx = 0;
  return lines.map((line, lineIdx) => (
    <span className="line" key={lineIdx}>
      {Array.from(line).map((ch, charIdx) => {
        if (ch === ' ') {
          return (
            <span className="lettre" key={charIdx}>
              {'\u00A0'}
            </span>
          );
        }
        const cls = colorize
          ? `lettre ${RAINBOW_CLASSES[colorIdx++ % RAINBOW_CLASSES.length]}`
          : 'lettre';
        return (
          <span className={cls} key={charIdx}>
            {ch}
          </span>
        );
      })}
    </span>
  ));
}

function CardIcon({ id }: { id: number }) {
  if (id === 0) {
    return (
      <svg className="cardIcon" viewBox="0 0 200 200" aria-hidden="true">
        <g transform="translate(70 110) rotate(-22)">
          <g className="grainAnim d1">
            <ellipse cx="0" cy="0" rx="26" ry="52" fill="currentColor" />
            <line
              x1="0"
              y1="-40"
              x2="0"
              y2="40"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g transform="translate(128 70) rotate(18)">
          <g className="grainAnim d2">
            <ellipse cx="0" cy="0" rx="26" ry="52" fill="currentColor" />
            <line
              x1="0"
              y1="-40"
              x2="0"
              y2="40"
              stroke="#ffffff"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g transform="translate(138 150) rotate(64)">
          <g className="grainAnim d3">
            <ellipse cx="0" cy="0" rx="22" ry="44" fill="currentColor" />
            <line
              x1="0"
              y1="-33"
              x2="0"
              y2="33"
              stroke="#ffffff"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </g>
      </svg>
    );
  }
  if (id === 1) {
    return (
      <svg className="cardIcon" viewBox="0 0 200 200" aria-hidden="true">
        <g className="wigAnim">
          <rect
            x="52"
            y="52"
            width="96"
            height="96"
            rx="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
          />
          <path
            d="M78 104 l16 16 30-36"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    );
  }
  if (id === 2) {
    return (
      <svg className="cardIcon" viewBox="0 0 200 200" aria-hidden="true">
        <g className="wigAnim">
          <path
            d="M100 172 C40 140 36 70 100 22 C164 70 160 140 100 172Z"
            fill="currentColor"
          />
          <path
            d="M100 160 V52 M100 108 L74 84 M100 132 L128 104"
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }
  return (
    <svg className="cardIcon" viewBox="0 0 200 200" aria-hidden="true">
      <path
        d="M42 84 h116 v28 a58 58 0 0 1 -116 0z"
        fill="currentColor"
      />
      <path
        d="M158 96 h10 a18 18 0 0 1 0 36 h-14"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M84 104 c0 -10 16 -10 16 0 c0 -10 16 -10 16 0 c0 12 -16 20 -16 20 c0 0 -16 -8 -16 -20z"
        fill="#ffffff"
      />
      <path
        className="steamAnim s1"
        d="M80 66 q-10 -14 0 -28 q10 -14 0 -28"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        className="steamAnim s2"
        d="M112 66 q-10 -14 0 -28 q10 -14 0 -28"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainCanvasRef = useRef<HTMLDivElement>(null);
  const bullesRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const initW = window.innerWidth;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const isMobile = W <= 600;
    const isTouch =
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(hover: none), (pointer: coarse)').matches;
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mainCanvasEl = mainCanvasRef.current;
    const bullesEl = bullesRef.current;
    const rootEl = rootRef.current;
    if (!mainCanvasEl || !bullesEl || !rootEl) return;

    const introEl = rootEl.querySelector('#intro') as HTMLElement | null;
    const wipeEl = rootEl.querySelector('#wipe') as HTMLElement | null;
    const headerEl = rootEl.querySelector('.header') as HTMLElement;
    const headerGaucheEl = rootEl.querySelector('.header .gauche') as HTMLElement;
    const wheelEl = rootEl.querySelector('.wheel.lotties') as HTMLElement;
    const wheelSteps = Array.from(rootEl.querySelectorAll('.wheel .step')) as HTMLElement[];
    const arrowsEl = rootEl.querySelector('.arrows') as HTMLElement;
    const nextBtn = rootEl.querySelector('.heroNext') as HTMLButtonElement;
    const prevBtn = rootEl.querySelector('.heroPrev') as HTMLButtonElement;
    const pillWrapEl = rootEl.querySelector('.pillWrap') as HTMLElement;
    const btnOmbreEl = rootEl.querySelector('.btnOmbre') as HTMLAnchorElement;
    const pillFaceEl = rootEl.querySelector('.pillFace') as HTMLElement;
    const pillGhostEl = rootEl.querySelector('.pillGhost') as HTMLElement;
    const pillTextEl = rootEl.querySelector('.pillText') as HTMLElement;
    const part1El = rootEl.querySelector('.part1') as HTMLElement;
    const sectionCercleEl = rootEl.querySelector('.sectionCercle') as HTMLElement;
    const arcEl = rootEl.querySelector('.arc') as SVGSVGElement;
    const ringEl = rootEl.querySelector('.ring.innerCercleCartes') as HTMLElement;
    const allBullesEl = rootEl.querySelector('.allBulles') as SVGSVGElement | null;

    document.body.dataset.flavour = '0';

    const cartonCtrl = initCartonScene(mainCanvasEl);
    mainCanvasEl.style.width = `${cartonCtrl.size}px`;
    bullesEl.setAttribute('viewBox', `0 0 ${cartonCtrl.size} ${H}`);

    // Create 9 reusable bubble circles for spout burst
    const bubbleCircles: SVGCircleElement[] = [];
    for (let k = 0; k < 9; k++) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('r', String(4 + Math.random() * 10));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#1E2A3A');
      c.setAttribute('stroke-width', '1.6');
      c.style.opacity = '0';
      bullesEl.appendChild(c);
      bubbleCircles.push(c);
    }

    let lenis: Lenis | null = null;
    let lenisTickerFn: ((time: number) => void) | null = null;
    if (!isTouch && !isReduced) {
      lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
      lenis.stop();
      lenis.on('scroll', ScrollTrigger.update);
      lenisTickerFn = (t: number) => {
        lenis?.raf(t * 1000);
      };
      gsap.ticker.add(lenisTickerFn);
    }
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(cartonCtrl.render);

    // Track state
    let currentSlide = 0;
    let currentStep = 0;
    let rotationHome = 0;
    let isSwitching = false;
    let storyActive = false;
    let bubblesPlayed = false;
    let flyOffTl: gsap.core.Timeline | null = null;
    let autoplayCall: gsap.core.Tween | null = null;
    const delayedTimeouts: number[] = [];
    const ctx = gsap.context(() => {}, rootEl);

    const buildStepFlyOff = (stepIdx: number) => {
      if (flyOffTl) {
        flyOffTl.scrollTrigger?.kill();
        flyOffTl.kill();
        flyOffTl = null;
      }
      if (isMobile || isReduced) return;
      const stepEl = wheelSteps[stepIdx];
      if (!stepEl) return;
      const halfG = stepEl.querySelector('.half.g');
      const halfD = stepEl.querySelector('.half.d');
      if (!halfG || !halfD) return;
      flyOffTl = gsap.timeline({
        scrollTrigger: {
          trigger: part1El,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      });
      flyOffTl.to(halfG, { xPercent: -50, yPercent: -80, rotation: -20, ease: 'none' }, 0);
      flyOffTl.to(halfD, { xPercent: 50, yPercent: -80, rotation: 20, ease: 'none' }, 0);
    };

    const armAutoplay = (delaySec: number) => {
      if (isReduced) return;
      autoplayCall?.kill();
      autoplayCall = gsap.delayedCall(delaySec, () => {
        if (!document.hidden && !isSwitching && window.scrollY <= window.innerHeight * 0.15) {
          updateCan(1);
          armAutoplay(3.6);
        } else {
          armAutoplay(2.0);
        }
      });
    };

    const updateCan = (dir: number) => {
      if (isSwitching) return;
      isSwitching = true;
      gsap.delayedCall(1.0, () => {
        isSwitching = false;
      });

      currentSlide = (((currentSlide + dir) % 4) + 4) % 4;
      const nextFlavour = FLAVOURS[currentSlide];

      // Pill morph
      const oldW = pillFaceEl.offsetWidth;
      const oldBg = getComputedStyle(pillFaceEl).backgroundColor;
      pillGhostEl.textContent = nextFlavour.name;
      pillTextEl.textContent = nextFlavour.name;
      document.body.dataset.flavour = String(currentSlide);
      btnOmbreEl.setAttribute('aria-label', `Explore ${nextFlavour.name} story`);

      if (!isReduced) {
        gsap.killTweensOf(pillFaceEl);
        gsap.killTweensOf(pillTextEl);
        gsap.from(pillFaceEl, {
          width: oldW,
          backgroundColor: oldBg,
          duration: 0.5,
          ease: 'power4.inOut',
          clearProps: 'width,backgroundColor',
        });
        gsap.fromTo(
          pillTextEl,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.2, delay: 0.2, ease: 'power2.in' }
        );
      }

      // Carton spin & texture swap
      if (isReduced) {
        cartonCtrl.setFlavourTextures(currentSlide);
        cartonCtrl.render();
      } else {
        gsap.killTweensOf(cartonCtrl.carton.rotation);
        gsap.killTweensOf(cartonCtrl.carton.position);
        cartonCtrl.carton.rotation.y = 0;
        cartonCtrl.carton.position.x = 0;

        const canTl = gsap.timeline({
          onComplete: () => {
            cartonCtrl.carton.rotation.y = 0;
          },
        });
        canTl.to(cartonCtrl.carton.rotation, {
          y: 0.6 * Math.PI * dir,
          duration: 0.3,
          ease: 'power2.in',
        });
        canTl.to(cartonCtrl.carton.rotation, {
          y: 2 * Math.PI * dir,
          duration: 1.3,
          ease: 'elastic.out(0.34, 0.26)',
        });

        gsap.to(cartonCtrl.carton.position, {
          x: -3 * dir,
          duration: 0.5,
          yoyo: true,
          repeat: 1,
          ease: 'power1.inOut',
        });

        gsap.delayedCall(0.3, () => {
          cartonCtrl.setFlavourTextures(currentSlide);
        });
      }

      // Wheel rotation & step tracking
      rotationHome -= 45 * dir;
      const prevStep = wheelSteps[currentStep];
      if (prevStep) {
        prevStep.classList.remove('playing');
        const oldG = prevStep.querySelector('.half.g');
        const oldD = prevStep.querySelector('.half.d');
        if (oldG && oldD) {
          gsap.killTweensOf([oldG, oldD]);
          gsap.set([oldG, oldD], { clearProps: 'x,y,xPercent,yPercent,rotation' });
        }
      }

      currentStep = (((currentStep + dir) % 8) + 8) % 8;
      const newStep = wheelSteps[currentStep];
      if (newStep && !isTouch && !isMobile && !isReduced && !storyActive) {
        newStep.classList.add('playing');
      }
      buildStepFlyOff(currentStep);

      if (isReduced) {
        gsap.set(wheelEl, { rotation: rotationHome });
      } else {
        gsap.killTweensOf(wheelEl);
        const wheelTl = gsap.timeline();
        wheelTl.to(wheelEl, {
          rotation: rotationHome + 30 * dir,
          duration: 0.4,
          ease: 'power2.in',
        });
        wheelTl.to(wheelEl, {
          rotation: rotationHome,
          duration: 1.2,
          ease: 'elastic.out(0.34, 0.26)',
        });
      }
    };

    const playSpoutBubbles = () => {
      const spout = cartonCtrl.getSpoutScreenPos();
      bubbleCircles.forEach((circle, k) => {
        gsap.killTweensOf(circle);
        circle.setAttribute('cx', String(spout.x));
        circle.setAttribute('cy', String(spout.y));
        const dx = (Math.random() * 2 - 1) * 80;
        const dy = -(90 + Math.random() * 190);
        const dur = 1.1 + Math.random() * 0.9;
        const delay = 0.1 + 0.08 * k;

        gsap.fromTo(
          circle,
          { x: 0, y: 0, scale: 0.3, opacity: 0, transformOrigin: 'center' },
          {
            x: dx,
            y: dy,
            scale: 1,
            opacity: 1,
            duration: dur,
            delay,
            ease: 'power2.out',
            onComplete: () => {
              gsap.to(circle, { opacity: 0, duration: 0.35 });
            },
          }
        );
      });
    };

    // Arrow handlers
    const onNextClick = () => {
      updateCan(1);
      armAutoplay(3.6);
    };
    const onPrevClick = () => {
      updateCan(-1);
      armAutoplay(3.6);
    };
    nextBtn.addEventListener('click', onNextClick);
    prevBtn.addEventListener('click', onPrevClick);

    // Anchor scroll handlers
    const anchorLinks = Array.from(
      rootEl.querySelectorAll('a[href^="#"]')
    ) as HTMLAnchorElement[];
    const onAnchorClick = (e: Event) => {
      e.preventDefault();
      const target = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
      const scrollYTarget = target === '#story' ? part1El.offsetHeight : 0;
      if (lenis) {
        lenis.scrollTo(scrollYTarget);
      } else {
        window.scrollTo({
          top: scrollYTarget,
          behavior: isReduced ? 'auto' : 'smooth',
        });
      }
    };
    anchorLinks.forEach((a) => a.addEventListener('click', onAnchorClick));

    // Mouse follow (desktop non-touch)
    let onMouseMove: ((e: MouseEvent) => void) | null = null;
    if (!isTouch && !isReduced) {
      const qx = gsap.quickTo(cartonCtrl.groupMouse.position, 'x', {
        duration: 0.6,
        ease: 'power3',
      });
      const qy = gsap.quickTo(cartonCtrl.groupMouse.position, 'y', {
        duration: 0.6,
        ease: 'power3',
      });
      const qry = gsap.quickTo(cartonCtrl.groupMouse.rotation, 'y', {
        duration: 0.6,
        ease: 'power3',
      });
      const qrx = gsap.quickTo(cartonCtrl.groupMouse.rotation, 'x', {
        duration: 0.6,
        ease: 'power3',
      });
      const qrz = gsap.quickTo(cartonCtrl.groupMouse.rotation, 'z', {
        duration: 0.6,
        ease: 'power3',
      });

      onMouseMove = (e: MouseEvent) => {
        const nx = e.clientX / W - 0.5;
        const ny = e.clientY / H - 0.5;
        qx(2 * nx);
        qy(-4 * ny);
        qry(nx / 2);
        qrx((ny * Math.PI) / 12);
        qrz(nx / 10);
      };
      window.addEventListener('mousemove', onMouseMove);
    }

    // Reload on width change > 80px
    const onResize = () => {
      if (Math.abs(window.innerWidth - initW) > 80) {
        window.location.reload();
      }
    };
    window.addEventListener('resize', onResize);

    // Header hide/show on scroll direction
    if (!isReduced) {
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (self.direction === 1 && window.scrollY > 40) {
            gsap.to(headerGaucheEl, {
              y: -100,
              duration: 0.3,
              ease: 'power3.in',
              overwrite: 'auto',
            });
          } else if (self.direction === -1) {
            gsap.to(headerGaucheEl, {
              y: 0,
              duration: 0.3,
              ease: 'power3.out',
              overwrite: 'auto',
            });
          }
        },
      });
    }

    // Set up ScrollTrigger scenes
    const setupScrollScenes = () => {
      if (!isMobile) {
        if (!isReduced) {
          const targetCanvasY = Math.min(
            0.58 * cartonCtrl.size + cartonCtrl.margin,
            0.5 * H - 0.1 * cartonCtrl.size
          );

          const tumbleTl = gsap.timeline({
            scrollTrigger: {
              trigger: part1El,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
            defaults: { ease: 'power1.inOut' },
          });
          tumbleTl.to(
            cartonCtrl.group.rotation,
            { x: 1.12 * Math.PI, y: -Math.PI, z: -Math.PI },
            0
          );
          tumbleTl.to(mainCanvasEl, { y: targetCanvasY }, 0);
          tumbleTl.to(cartonCtrl.group.position, { z: 20 }, 0);
          tumbleTl.to(cartonCtrl.camera.position, { y: 8 }, 0);

          buildStepFlyOff(currentStep);

          gsap.to(pillWrapEl, {
            yPercent: 260,
            duration: 0.4,
            ease: 'power4.in',
            scrollTrigger: {
              trigger: part1El,
              start: `${H} top`,
              toggleActions: 'play none reverse none',
            },
          });

          gsap.to(arrowsEl, {
            xPercent: 140,
            duration: 0.4,
            ease: 'power4.in',
            scrollTrigger: {
              trigger: part1El,
              start: `${H} top`,
              toggleActions: 'play none reverse none',
            },
          });

          gsap.to(arcEl, {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionCercleEl,
              start: `top bottom-=${0.06 * W}`,
              end: 'top top',
              scrub: true,
            },
          });
        } else {
          // Reduced motion desktop: position carton low on story
          const targetCanvasY = Math.min(
            0.58 * cartonCtrl.size + cartonCtrl.margin,
            0.5 * H - 0.1 * cartonCtrl.size
          );
          const tumbleTl = gsap.timeline({
            scrollTrigger: {
              trigger: part1El,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          });
          tumbleTl.to(
            cartonCtrl.group.rotation,
            { x: 1.12 * Math.PI, y: -Math.PI, z: -Math.PI },
            0
          );
          tumbleTl.to(mainCanvasEl, { y: targetCanvasY }, 0);
          tumbleTl.to(cartonCtrl.group.position, { z: 20 }, 0);
          tumbleTl.to(cartonCtrl.camera.position, { y: 8 }, 0);
        }

        const dist = 1.8 * W;
        const ringSt = ScrollTrigger.create({
          trigger: sectionCercleEl,
          start: 'top top',
          end: `+=${dist}`,
          scrub: true,
          pin: true,
          anticipatePin: 1,
          animation: gsap.to(ringEl, {
            rotation: -130,
            ease: 'power1.inOut',
          }),
          onEnter: () => {
            storyActive = true;
            sectionCercleEl.classList.add('inView');
            wheelSteps[currentStep]?.classList.remove('playing');
            if (!isReduced) {
              gsap.to(cartonCtrl.openState, {
                p: 1,
                duration: 0.7,
                delay: 0.1,
                ease: 'elastic.out(1, 0.75)',
              });
              if (W > 768 && !bubblesPlayed) {
                bubblesPlayed = true;
                playSpoutBubbles();
              }
            } else {
              cartonCtrl.openState.p = 1;
              cartonCtrl.render();
            }
          },
          onLeaveBack: () => {
            storyActive = false;
            bubblesPlayed = false;
            sectionCercleEl.classList.remove('inView');
            if (!isTouch && !isMobile && !isReduced) {
              wheelSteps[currentStep]?.classList.add('playing');
            }
            if (!isReduced) {
              gsap.to(cartonCtrl.openState, {
                p: 0,
                duration: 0.5,
                delay: 0.1,
                ease: 'power4.in',
              });
            } else {
              cartonCtrl.openState.p = 0;
              cartonCtrl.render();
            }
          },
          onLeave: () => {
            sectionCercleEl.classList.remove('inView');
          },
          onEnterBack: () => {
            sectionCercleEl.classList.add('inView');
          },
        });

        gsap.to(cartonCtrl.carton.rotation, {
          y: 2 * Math.PI,
          ease: 'power1.inOut',
          scrollTrigger: {
            trigger: sectionCercleEl,
            start: 'top top',
            end: `+=${dist}`,
            scrub: true,
          },
        });

        if (allBullesEl && !isReduced) {
          gsap.fromTo(
            allBullesEl,
            { xPercent: 20, yPercent: -50 },
            {
              xPercent: 0,
              yPercent: -50,
              ease: 'power1.out',
              scrollTrigger: {
                start: () => ringSt.start + dist / 2,
                end: () => ringSt.start + dist,
                scrub: true,
              },
            }
          );
        }
      } else {
        // Mobile <= 600px
        gsap.set(arcEl, { scaleY: 1 });
        ScrollTrigger.create({
          trigger: sectionCercleEl,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            sectionCercleEl.classList.toggle('inView', self.isActive);
          },
        });

        if (!isReduced) {
          const cards = Array.from(
            rootEl.querySelectorAll('.etapeBenefice .data')
          ) as HTMLElement[];
          cards.forEach((card) => {
            const x1 = gsap.utils.random(-20, 20);
            const r1 = gsap.utils.random(-5, 5);
            const x2 = gsap.utils.random(-20, 20);
            const r2 = gsap.utils.random(-5, 5);
            gsap.fromTo(
              card,
              { yPercent: 40, x: x1, rotation: r1 },
              {
                yPercent: 0,
                x: x2,
                rotation: r2,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom 30%',
                  scrub: true,
                },
              }
            );
          });
        }
      }
    };

    // Initial transforms
    if (isReduced) {
      if (introEl) introEl.style.display = 'none';
      if (wipeEl) wipeEl.style.display = 'none';
      gsap.set(headerEl, { yPercent: 0 });
      gsap.set(arrowsEl, { xPercent: 0 });
      gsap.set(pillWrapEl, { xPercent: -50, yPercent: 0 });
      gsap.set(mainCanvasEl, { xPercent: -50, y: 0 });
      gsap.set(arcEl, { scaleY: 1 });
      if (allBullesEl) gsap.set(allBullesEl, { xPercent: 0, yPercent: -50 });
      document.body.classList.remove('locked');
      cartonCtrl.render();
      Promise.all([
        document.fonts.ready,
        document.fonts.load('700 30px "Baloo 2"').catch(() => []),
      ]).then(() => {
        cartonCtrl.redrawSideTextures();
      });
      setupScrollScenes();
    } else {
      gsap.set(headerEl, { yPercent: -100 });
      gsap.set(arrowsEl, { xPercent: 140 });
      gsap.set(pillWrapEl, { xPercent: -50, yPercent: 260 });
      gsap.set(mainCanvasEl, { xPercent: -50, y: H });
      gsap.set(arcEl, { scaleY: isMobile ? 1 : 0 });
      if (allBullesEl) gsap.set(allBullesEl, { xPercent: 20, yPercent: -50 });
      cartonCtrl.group.rotation.set(0.3 * Math.PI, 2 * Math.PI, 0.2 * Math.PI);
      gsap.set('.introG', { xPercent: -100, rotation: -40 });
      gsap.set('.introD', { xPercent: 100, rotation: 40 });

      // Position wipe blobs with viewport diagonal
      const diag = Math.hypot(W, H);
      const blobEls = Array.from(rootEl.querySelectorAll('.wipeBlob')) as HTMLElement[];
      blobEls.forEach((blob, idx) => {
        const [x, y, s] = WIPE_BLOBS[idx];
        const d = diag * s;
        blob.style.left = `${x * 100}%`;
        blob.style.top = `${y * 100}%`;
        blob.style.width = `${d}px`;
        blob.style.height = `${d}px`;
        gsap.set(blob, { xPercent: -50, yPercent: -50, scale: 0 });
      });

      // Position 12 sparkles randomly across 10%-90%
      const etoiles = Array.from(rootEl.querySelectorAll('.etoile')) as HTMLElement[];
      etoiles.forEach((star) => {
        star.style.left = `${10 + Math.random() * 80}%`;
        star.style.top = `${10 + Math.random() * 80}%`;
      });

      const startIntro = () => {
        ctx.add(() => {
          const letters = Array.from(
            rootEl.querySelectorAll('#intro .lettre')
          ) as HTMLElement[];
          const rainbowSeq = [...RAINBOW_CLASSES, 'ink'];

          letters.forEach((letter, i) => {
            const tStart = 0.8 + 0.07 * i;
            gsap.to(letter, {
              scale: 1,
              duration: 0.6,
              ease: 'elastic.out(2, 0.5)',
              delay: tStart,
            });
            rainbowSeq.forEach((cls, stepIdx) => {
              const id = window.setTimeout(() => {
                letter.classList.remove(...RAINBOW_CLASSES, 'ink');
                letter.classList.add(cls);
              }, (tStart + stepIdx * 0.07) * 1000);
              delayedTimeouts.push(id);
            });
          });

          gsap.to('#intro .sideTags span', {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: 'elastic.out(0.8, 0.35)',
            stagger: 0.1,
            delay: 1.7,
          });

          etoiles.forEach((star, k) => {
            gsap.fromTo(
              star,
              {
                y: 200,
                rotation: gsap.utils.random(-360, 360),
                scale: 0.5,
                opacity: 0,
              },
              {
                y: 0,
                rotation: 0,
                scale: 1 - Math.random() * 0.4,
                opacity: 1,
                duration: 1.5,
                ease: 'elastic.out(0.8, 0.35)',
                delay: 2.0 + 0.1 * k,
              }
            );
          });

          gsap.to(blobEls, {
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
            stagger: 0.035,
            delay: 3.4,
          });

          // Hand-off at 4.30s
          gsap.delayedCall(4.3, () => {
            if (introEl) introEl.style.display = 'none';

            // Hero entrance (7.2)
            gsap.to(cartonCtrl.group.rotation, {
              x: 0,
              y: 0,
              z: 0,
              duration: 1.1,
              ease: 'power2.out',
              delay: 0.3,
            });

            gsap.to(mainCanvasEl, {
              y: 0,
              duration: 1.1,
              ease: 'elastic.out(1, 0.75)',
              delay: 0.3,
              onComplete: () => {
                document.body.classList.remove('locked');
                lenis?.start();
                setupScrollScenes();
                ScrollTrigger.refresh();
                armAutoplay(2.0);
              },
            });

            gsap.to(['.introG', '.introD'], {
              xPercent: 0,
              rotation: 0,
              duration: 1.2,
              ease: 'elastic.out(0.8, 0.75)',
              stagger: 0.1,
              delay: 0.8,
              onStart: () => {
                if (!isTouch && !isMobile) {
                  wheelSteps[0]?.classList.add('playing');
                }
              },
            });

            gsap.to(headerEl, {
              yPercent: 0,
              duration: 0.6,
              ease: 'elastic.out(1.1, 0.75)',
              delay: 1.1,
            });

            gsap.to(arrowsEl, {
              xPercent: 0,
              duration: 0.6,
              ease: 'elastic.out(1.1, 0.75)',
              delay: 1.1,
            });

            gsap.to(pillWrapEl, {
              yPercent: 0,
              duration: 0.6,
              ease: 'elastic.out(1.1, 0.75)',
              delay: 1.1,
            });

            if (wipeEl) {
              gsap.to(wipeEl, {
                opacity: 0,
                duration: 0.25,
                onComplete: () => {
                  wipeEl.remove();
                },
              });
            }
          });
        });
      };

      let cancelled = false;
      Promise.all([
        document.fonts.ready,
        document.fonts.load('700 30px "Baloo 2"').catch(() => []),
        document.fonts.load('800 45px "Baloo 2"').catch(() => []),
        document.fonts.load('300 48px "Inter Tight"').catch(() => []),
      ]).then(() => {
        if (!cancelled) {
          cartonCtrl.redrawSideTextures();
          startIntro();
        }
      });

      return () => {
        cancelled = true;
        delayedTimeouts.forEach((id) => window.clearTimeout(id));
        autoplayCall?.kill();
        flyOffTl?.scrollTrigger?.kill();
        flyOffTl?.kill();
        ctx.revert();
        ScrollTrigger.getAll().forEach((st) => st.kill());
        if (onMouseMove) window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('resize', onResize);
        nextBtn.removeEventListener('click', onNextClick);
        prevBtn.removeEventListener('click', onPrevClick);
        anchorLinks.forEach((a) => a.removeEventListener('click', onAnchorClick));
        gsap.ticker.remove(cartonCtrl.render);
        if (lenisTickerFn) gsap.ticker.remove(lenisTickerFn);
        lenis?.destroy();
        cartonCtrl.dispose();
        document.body.classList.remove('locked');
      };
    }

    return () => {
      delayedTimeouts.forEach((id) => window.clearTimeout(id));
      autoplayCall?.kill();
      flyOffTl?.scrollTrigger?.kill();
      flyOffTl?.kill();
      ctx.revert();
      ScrollTrigger.getAll().forEach((st) => st.kill());
      if (onMouseMove) window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      nextBtn.removeEventListener('click', onNextClick);
      prevBtn.removeEventListener('click', onPrevClick);
      anchorLinks.forEach((a) => a.removeEventListener('click', onAnchorClick));
      gsap.ticker.remove(cartonCtrl.render);
      if (lenisTickerFn) gsap.ticker.remove(lenisTickerFn);
      lenis?.destroy();
      cartonCtrl.dispose();
      document.body.classList.remove('locked');
    };
  }, []);

  return (
    <div ref={rootRef}>
      <h1 className="sr-only">Moo-Moo oat milk</h1>

      {/* 5.1 Intro overlay */}
      <div id="intro" aria-hidden="true">
        <div className="rainbow rainbowDebut">
          {renderRainbowText(INTRO_LINES, false)}
        </div>
        <div className="sideTags">
          <span>OAT</span>
          <span>MILK</span>
        </div>
        <div className="innerEtoiles">
          {Array.from({ length: 12 }).map((_, k) => (
            <div className="etoile" key={k}>
              {k % 3 === 0 ? (
                <svg viewBox="0 0 40 40">
                  <path
                    d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0Z"
                    fill="currentColor"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 40 40">
                  <circle
                    cx="20"
                    cy="20"
                    r="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                  />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5.2 Wipe layer */}
      <div id="wipe" aria-hidden="true">
        {WIPE_BLOBS.map((_, idx) => (
          <div className="wipeBlob" key={idx} />
        ))}
      </div>

      {/* 5.3 Header */}
      <header className="header">
        <div className="gauche">
          <a href="#top">MOO-MOO</a>
        </div>
        <nav className="droite" aria-label="Primary navigation">
          <a href="#top" className="navPill">
            Flavours
          </a>
          <a href="#story" className="navPill">
            Our oats
          </a>
        </nav>
      </header>

      {/* Main content */}
      <main className="homeFond" id="top">
        {/* 5.4 Hero */}
        <section className="part1" aria-label="Moo-Moo oat milk flavours">
          <div className="wheel lotties" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => {
              const flavour = FLAVOURS[i % 4];
              const artStyle = { backgroundImage: `url("${flavour.artUrl}")` };
              return (
                <div
                  className="step"
                  key={i}
                  style={{ transform: `rotate(${45 * i}deg)` }}
                >
                  <div className="stepChild">
                    <div className="half g">
                      {i === 0 ? (
                        <div className="introG">
                          <div className="art" style={artStyle} />
                        </div>
                      ) : (
                        <div className="art" style={artStyle} />
                      )}
                    </div>
                    <div className="half d">
                      {i === 0 ? (
                        <div className="introD">
                          <div className="art" style={artStyle} />
                        </div>
                      ) : (
                        <div className="art" style={artStyle} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mainCanvas" ref={mainCanvasRef} aria-hidden="true">
            <svg className="bulles" ref={bullesRef} />
          </div>

          <div className="sliderNav">
            <div className="arrows">
              <button
                type="button"
                className="btnRond heroNext"
                aria-label="Next flavour"
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 12h15M13 6l6 6-6 6"
                    stroke="#1E2A3A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="btnRond heroPrev"
                aria-label="Previous flavour"
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="M20 12H5M11 6l-6 6 6 6"
                    stroke="#1E2A3A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className="pillWrap">
              <a
                href="#story"
                className="btnOmbre"
                aria-label="Explore Oat Original story"
              >
                <span className="pillFace">
                  <span className="pillGhost" aria-hidden="true">
                    Oat Original
                  </span>
                  <span className="pillText">Oat Original</span>
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* 5.5 Story */}
        <section className="sectionCercle" id="story" aria-label="Our oats story">
          <svg
            className="arc"
            viewBox="0 0 1440 87"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 87 C 360 -29 1080 -29 1440 87 Z" fill="#F7FAFF" />
          </svg>

          <div className="ring innerCercleCartes">
            {/* Step 1: Headline */}
            <div
              className="cercle"
              style={{ transform: `rotate(${RING_ANGLES[0]}deg)` }}
            >
              <div className="etape etapeText">
                <h2>
                  Moo-Moo? Oat milk?
                  <br />
                  What is all the fuss?
                </h2>
                <p>(creamy, no cows involved)</p>
              </div>
            </div>

            {/* Steps 2-5: 4 Feature cards */}
            {STORY_CARDS.map((card, idx) => (
              <div
                className="cercle"
                key={card.id}
                style={{ transform: `rotate(${RING_ANGLES[idx + 1]}deg)` }}
              >
                <div className="etape etapeBenefice">
                  <div className="data">
                    <div className="haut">{card.band}</div>
                    <div className="bas">
                      <p>{card.body}</p>
                      <CardIcon id={card.id} />
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Step 6: Finale */}
            <div
              className="cercle"
              style={{ transform: `rotate(${RING_ANGLES[5]}deg)` }}
            >
              <div className="etape etapeSpe">
                <div className="rainbow rainbowFinal">
                  {renderRainbowText(['OAT SO', 'GOOD.'], true)}
                </div>
                <svg
                  className="allBulles"
                  viewBox="0 0 1400 600"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {ALL_BULLES_CIRCLES.map(([cx, cy, r], idx) => (
                    <circle
                      key={idx}
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="none"
                      stroke="#1E2A3A"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
