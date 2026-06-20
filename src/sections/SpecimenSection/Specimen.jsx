import { useRef, useState, useEffect } from 'react'
import { gsap } from 'gsap'

const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v))
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

/* ─────────────────────────────────────────────────────────────
   Theme image maps
───────────────────────────────────────────────────────────── */
const THEMES = {
  rock: {
    bgs: [
      '/specimen/bg/bg_rock/bg_rock_01.png',
      '/specimen/bg/bg_rock/bg_rock_02.png',
      '/specimen/bg/bg_rock/bg_rock_03.png',
      '/specimen/modelshot/modelshot_rock.png',
    ],
    handshots: [
      '/specimen/handshot/handshot_rock/handshot_rock_01.png',
      '/specimen/handshot/handshot_rock/handshot_rock_02.png',
      '/specimen/handshot/handshot_rock/handshot_rock_03.png',
    ],
  },
  crystal: {
    bgs: [
      '/specimen/bg/bg_crystal/bg_crystal_01.png',
      '/specimen/bg/bg_crystal/bg_crystal_02.png',
      '/specimen/bg/bg_crystal/bg_crystal_03.png',
      '/specimen/modelshot/modelshot_crystal.png',
    ],
    handshots: [
      '/specimen/handshot/handshot_crystal/handshot_crystal_01.png',
      '/specimen/handshot/handshot_crystal/handshot_crystal_02.png',
      '/specimen/handshot/handshot_crystal/handshot_crystal_03.png',
    ],
  },
  leaf: {
    bgs: [
      '/specimen/bg/bg_leaf/bg_leaf_01.png',
      '/specimen/bg/bg_leaf/bg_leaf_02.png',
      '/specimen/bg/bg_leaf/bg_leaf_03.png',
      '/specimen/modelshot/modelshot_leaf.png',
    ],
    handshots: [
      '/specimen/handshot/handshot_leaf/handshot_leaf_01.png',
      '/specimen/handshot/handshot_leaf/handshot_leaf_02.png',
      '/specimen/handshot/handshot_leaf/handshot_leaf_03.png',
    ],
  },
}

/* ─────────────────────────────────────────────────────────────
   Slides data
───────────────────────────────────────────────────────────── */
const SLIDES = [
  {
    bgIdx: 0, type: 'title',
    line1: 'IDENTIFYING THE PHENOMENON', line2: ': 현상의 발견',
  },
  {
    bgIdx: 0, type: 'quote',
    enText: 'WE WALK OVER COUNTLESS TEXTURES AND TOUCH THEM EVERY DAY,\nYET WE RARELY LOOK INTO THE DEPTH OF THEIR SURFACES.',
    koText: '우리는 매일 수많은 질감 위를 걷고, 그것들을 만지며 살아가고 있습니다.\n하지만 그 표면의 깊이를 찬찬히 들여다보는 일은 드뭅니다.',
  },
  {
    bgIdx: 1, type: 'quote',
    enText: 'THE THINGS THAT HAVE BECOME INVISIBLE, WORN AWAY BY THE SPEED OF DAILY LIFE: THE CRACKS OF RUGGED ROCK,\nTHE HUMIDITY OF MOSS, THE FRAGMENTS OF ANCIENT TREES STILL EXIST ALL AROUND US.',
    koText: '일상의 속도에 마모되어 보이지 않게 된 것들인 거친 암석의 균열, 이끼의 습도,\n고목의 파편은 우리 주변에 여전히 실재하고 있습니다.',
  },
  {
    bgIdx: 2, type: 'title',
    line1: 'SHIFTING THE PERSPECTIVE', line2: ': 관찰의 전이',
  },
  {
    bgIdx: 2, type: 'handshot-reveal',
    specimenEn: 'SPECIMEN COLLECTS THESE INSIGNIFICANT FRAGMENTS OF NATURE,\nREFINES THEM WITH PRECISION, AND BRINGS THEM TO THE CLOSEST POINT OF OBSERVATION:\nTHE FINGERTIPS. WE DEFINE IT AS AN OBSERVABLE ARTISTIC OBJECT AND A SPECIMEN ATTACHED TO YOUR BODY.',
    specimenKo: 'SPECIMEN은 이 사소한 자연의 파편들을 수집하고,\n정교하게 가공하여 손끝이라는 가장 가까운 관찰 지점으로 옮겨옵니다.\n즉, 관찰 가능한 예술적 오브제이자 자연 질감의 표본입니다.',
  },
  {
    bgIdx: 3, type: 'title',
    line1: 'REDEFINING THE ESSENCE', line2: ': 가치의 재인식',
  },
  {
    bgIdx: 3, type: 'quote',
    enText: 'THROUGH THIS OBJECT, YOU FINALLY COME TO SEE THE TEXTURES THAT WERE ONCE INVISIBLE.\nTHE SUBTLE WONDER OF NATURE RESTING AT YOUR FINGERTIPS LEADS YOU TO A TEMPORARY STATE OF PAUSE,\nALLOWING YOU TO RE-PERCEIVE FAMILIAR PHENOMENA FROM AN ENTIRELY NEW PERSPECTIVE.',
    koText: '정교하게 설계된 이 오브제를 통해, 비로소 보이지 않던 질감을 보게 됩니다.\n손끝에 머무는 자연의 경이로움은 당신을 일시적인 정지 상태로 이끌고,\n익숙했던 현상을 전혀 새로운 시각으로 재인식하게 만듭니다.',
  },
]

/* ─────────────────────────────────────────────────────────────
   Individual Slide Renderer
───────────────────────────────────────────────────────────── */
function SlideContent({ slide, textColor = '#ffffff' }) {
  const base = { color: textColor, userSelect: 'none', pointerEvents: 'none' }

  const titleStyle = {
    fontFamily: 'var(--font-en)', fontSize: 'clamp(22px, 2.6vw, 42px)',
    fontStyle: 'normal', fontWeight: '400', letterSpacing: '-0.04em', lineHeight: 1.1,
  }
  const subtitleStyle = {
    fontFamily: 'var(--font-ko)', fontSize: 'clamp(14px, 1.6vw, 26px)',
    fontWeight: '500', letterSpacing: '-0.04em', marginTop: '10px', opacity: 0.85,
  }
  const enStyle = {
    fontFamily: 'var(--font-en)', fontSize: '24px', fontWeight: '400',
    lineHeight: 1.3, letterSpacing: '-0.04em', whiteSpace: 'pre-line',
  }
  const koStyle = {
    fontFamily: 'var(--font-ko)', fontSize: '20px', fontWeight: '400',
    lineHeight: 1.4, letterSpacing: '-0.04em', opacity: 0.85,
    whiteSpace: 'pre-line', marginTop: '12px',
  }

  if (slide.type === 'title') return (
    <div style={{ ...base, position: 'absolute', bottom: '72px', left: '60px' }}>
      <div style={titleStyle}>{slide.line1}</div>
      <div style={subtitleStyle}>{slide.line2}</div>
    </div>
  )

  if (slide.type === 'quote' || slide.type === 'handshot-reveal') return (
    <div style={{ ...base, position: 'absolute', bottom: '72px', left: '60px', maxWidth: '50%' }}>
      <div style={enStyle}>{slide.enText || slide.specimenEn}</div>
      <div style={koStyle}>{slide.koText || slide.specimenKo}</div>
    </div>
  )

  return null
}

/* ─────────────────────────────────────────────────────────────
   Main Specimen Component
───────────────────────────────────────────────────────────── */
export default function Specimen({ theme = 'rock', onDarkModeChange, initialReveal = false }) {
  const themeData = THEMES[theme] || THEMES.rock

  const containerRef = useRef(null)
  const bgContainerRef = useRef(null)

  // N stacked BG layers — one per themeData.bgs entry, rendered once (no src swap)
  const bgLayerRefs = useRef([])  // div wrapper refs → opacity control
  const bgScaleRefs = useRef([])  // inner scale-wrapper div refs → zoom control

  // Text refs
  const textRefs = useRef([])

  // Handshot refs
  const hsLayerRef = useRef(null)
  const hs1Ref     = useRef(null)
  const hs2Ref     = useRef(null)
  const hs3Ref     = useRef(null)

  // Custom cursor ref
  const lensRef = useRef(null)

  const [isZoomed, _setIsZoomed] = useState(false)
  const isZoomedRef = useRef(false)
  const setIsZoomed = (val) => {
    isZoomedRef.current = val
    _setIsZoomed(val)
  }

  const [primaryIndex, setPrimaryIndex] = useState(0)
  const [showTopButton, setShowTopButton] = useState(false)

  // Returns the src string for a given slide index (handles crystal override)
  const getBG = (index) => {
    const slideObj = SLIDES[index]
    if (theme === 'crystal') {
      if (index <= 2) return themeData.bgs[0]
      if (index <= 4) return themeData.bgs[1]
      return themeData.bgs[3]
    }
    return themeData.bgs[slideObj.bgIdx]
  }

  // Maps slide index → themeData.bgs array index
  const getBGIndex = (slideIndex) => themeData.bgs.indexOf(getBG(slideIndex))

  /* ── Continuous Scroll Interpolation (60fps) ── */
  const handleScroll = () => {
    const container = containerRef.current
    if (!container) return

    const scrollTop = container.scrollTop
    const maxScroll = container.scrollHeight - container.clientHeight
    const ratio = maxScroll > 0 ? scrollTop / maxScroll : 0

    if (lensRef.current) lensRef.current.style.opacity = '0'

    if (isZoomedRef.current) {
      setIsZoomed(false)
      if (bgContainerRef.current) {
        gsap.to(bgContainerRef.current, { scale: 1, x: 0, y: 0, duration: 0.45, ease: 'power3.out' })
      }
    }

    const N = SLIDES.length
    const idx = ratio * (N - 1)
    const primary   = clamp(0, Math.floor(idx), N - 1)
    const secondary = clamp(0, primary + 1, N - 1)
    const p = idx - primary

    if (primaryIndex !== primary) setPrimaryIndex(primary)

    // ── 1. N-Layer BG: Scale-Link Cross-Dissolve ───────────────
    //
    // Each unique background image lives in its own permanent div layer.
    // z-index = layer index + 1  →  later images sit on top of earlier ones.
    //
    // For any given transition (outgoing = bgIdx1, incoming = bgIdx2):
    //   • Layers below bgIdx1  : opacity 1 — covered by bgIdx1, compositing cost minimal
    //   • Layer bgIdx1 (front) : opacity 1, scale 1 → 1.5   (zoom-in while fading behind incoming)
    //   • Layer bgIdx2 (back)  : opacity 0 → 1, scale 0.9 → 1  (fades in & zooms to natural size)
    //   • Layers above bgIdx2  : opacity 0  (not yet reached)
    //
    // Because bgIdx2 > bgIdx1 always (images are ordered), bgIdx2 sits on top (higher z-index).
    // The composite gives a clean 50/50 cross-dissolve at p = 0.5:
    //   0.5 × bg2(scale 0.95)  +  0.5 × bg1(scale 1.25)  — no black flash, no seam.
    // ──────────────────────────────────────────────────────────

    const bgIdx1  = getBGIndex(primary)
    const bgIdx2  = getBGIndex(secondary)
    const easedP  = easeOutCubic(p)
    const isSameBG = bgIdx1 === bgIdx2
    const numLayers = themeData.bgs.length

    for (let i = 0; i < numLayers; i++) {
      const layerEl = bgLayerRefs.current[i]
      const scaleEl = bgScaleRefs.current[i]
      if (!layerEl || !scaleEl) continue

      if (isSameBG && i === bgIdx1) {
        // No transition — full image, no mask
        layerEl.style.opacity = '1'
        scaleEl.style.transform = 'scale(1)'
        scaleEl.style.webkitMaskImage = 'none'
        scaleEl.style.maskImage = 'none'
      } else if (!isSameBG && i === bgIdx1) {
        // Outgoing: stays opaque, zooms from 1→1.5 — edges feather progressively as it scales beyond fill
        const inner = 100 - easedP * 55   // 100% → 45%
        const outer = 105 - easedP * 27   // 105% → 78%
        layerEl.style.opacity = '1'
        scaleEl.style.transform = `scale(${1 + 0.5 * easedP})`
        if (easedP <= 0.02) {
          scaleEl.style.webkitMaskImage = 'none'
          scaleEl.style.maskImage = 'none'
        } else {
          const mask = `radial-gradient(ellipse farthest-corner at 50% 50%, black ${inner}%, transparent ${outer}%)`
          scaleEl.style.webkitMaskImage = mask
          scaleEl.style.maskImage = mask
        }
      } else if (!isSameBG && i === bgIdx2) {
        // Incoming: feathered edges at start (easedP=0), mask removed when fully fills screen (easedP=1)
        const inner = easedP * easedP * 100 // 0% → 100%
        const outer = 70 + easedP * 35      // 70% → 105%

        layerEl.style.opacity = `${easedP}`
        scaleEl.style.transform = `scale(${0.9 + 0.1 * easedP})`

        if (easedP >= 0.98) {
          scaleEl.style.webkitMaskImage = 'none'
          scaleEl.style.maskImage = 'none'
        } else {
          const mask = `radial-gradient(ellipse farthest-corner at 50% 50%, black ${inner}%, transparent ${outer}%)`
          scaleEl.style.webkitMaskImage = mask
          scaleEl.style.maskImage = mask
        }
      } else if (i < bgIdx1) {
        // Past — covered by higher z-index layer
        layerEl.style.opacity = '1'
        scaleEl.style.transform = 'scale(1)'
        scaleEl.style.webkitMaskImage = 'none'
        scaleEl.style.maskImage = 'none'
      } else {
        // Future — hidden
        layerEl.style.opacity = '0'
        scaleEl.style.transform = 'scale(1)'
        scaleEl.style.webkitMaskImage = 'none'
        scaleEl.style.maskImage = 'none'
      }
    }

    // ── 2. Text: independent of BG layers, bottom → top parallax ──
    //
    // Each text is active within a ±HALF slide-unit window around its target ratio.
    // Direction: enters from below (+y), exits to above (−y).
    // Asymmetric easing: slow entry (ease-in), fast exit (ease-out cubic).
    // Zero text overlap between adjacent slides — they cross cleanly at the boundary.
    // ──────────────────────────────────────────────────────────

    for (let i = 0; i < N; i++) {
      const targetRatio = i / (N - 1)
      const diff   = ratio - targetRatio
      const factor = diff * (N - 1)

      const HALF = 0.5
      const nf = factor < 0
        ? clamp(-1, factor / HALF, 0)   // incoming: maps [–0.5, 0] → [–1, 0]
        : clamp(0,  factor / HALF, 1)   // outgoing: maps [0,  0.5] → [ 0, 1]

      // Asymmetric easing: ease-in from below, ease-out cubic to above
      const easedFactor = nf < 0
        ? nf * Math.abs(nf)   // slow start rising from bottom
        : nf * nf * nf        // fast exit decelerating near top

      const ty = -easedFactor * window.innerHeight

      // Opacity: full at center, fades at the edges of the active window
      const op = clamp(0, 1 - nf * nf, 1)

      const textEl = textRefs.current[i]
      if (textEl) {
        textEl.style.opacity = `${op}`
        textEl.style.transform = `translate3d(0, ${ty}px, 0)`
        textEl.style.pointerEvents = op > 0.1 ? 'auto' : 'none'
      }
    }

    // ── 3. Handshot Reveal Parallax ────────────────────────────
    const enterSp = clamp(0, (ratio - 0.5) / 0.1667, 1)
    const exitSp  = clamp(0, (ratio - 0.6667) / 0.1667, 1)
    const hsOpacity = enterSp * (1 - exitSp)

    if (hsLayerRef.current) {
      hsLayerRef.current.style.opacity = ratio > 0.45 && ratio < 0.85 ? '1' : '0'
    }

    const travel1 = 215
    const travel2 = 150
    const travel3 = 90
    const exitTravel = 150

    if (hs1Ref.current) {
      const ty1 = (1 - enterSp) * travel1 - exitSp * exitTravel
      hs1Ref.current.style.transform = `translate3d(0, ${ty1}vh, 0)`
      hs1Ref.current.style.opacity = `${hsOpacity}`
    }
    if (hs2Ref.current) {
      const ty2 = (1 - enterSp) * travel2 - exitSp * exitTravel
      hs2Ref.current.style.transform = `translate3d(0, ${ty2}vh, 0)`
      hs2Ref.current.style.opacity = `${hsOpacity}`
    }
    if (hs3Ref.current) {
      const ty3 = (1 - enterSp) * travel3 - exitSp * exitTravel
      hs3Ref.current.style.transform = `translate3d(0, ${ty3}vh, 0)`
      hs3Ref.current.style.opacity = `${hsOpacity}`
    }

    // ── 4. TOP button ──────────────────────────────────────────
    setShowTopButton(scrollTop > 50)
  }

  useEffect(() => {
    handleScroll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Entrance animation when arriving from HOME transition
  useEffect(() => {
    if (!initialReveal || !textRefs.current[0]) return
    gsap.fromTo(
      textRefs.current[0],
      { y: 55, opacity: 0 },
      {
        y: 0, opacity: 1,
        duration: 1.1, ease: 'power3.out', delay: 0.35,
        onComplete: () => gsap.set(textRefs.current[0], { clearProps: 'y,opacity' }),
      }
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const isBright = theme === 'crystal' && primaryIndex >= 5
    if (onDarkModeChange) onDarkModeChange(!isBright)
  }, [theme, primaryIndex, onDarkModeChange])

  const onMouseMove = (e) => {
    const container = containerRef.current
    if (!container || !lensRef.current) return
    const rect   = container.getBoundingClientRect()
    const x      = e.clientX - rect.left
    const y      = e.clientY - rect.top
    const radius = 16
    const isOverInteractive = e.target.closest('button, a, .interactive-element')
    lensRef.current.style.opacity = isOverInteractive ? '0' : '1'
    lensRef.current.style.transform = `translate3d(${x - radius}px, ${y - radius}px, 0)`
  }

  const onMouseLeave = () => {
    if (lensRef.current) lensRef.current.style.opacity = '0'
  }

  const handleContainerClick = (e) => {
    if (e.target.closest('button, a, .interactive-element')) return
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    if (isZoomedRef.current) {
      setIsZoomed(false)
      if (bgContainerRef.current) {
        gsap.to(bgContainerRef.current, { scale: 1, x: 0, y: 0, duration: 0.45, ease: 'power3.out' })
      }
    } else {
      setIsZoomed(true)
      if (bgContainerRef.current) {
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        gsap.set(bgContainerRef.current, { transformOrigin: `${x}px ${y}px` })
        gsap.to(bgContainerRef.current, {
          scale: 2.5, x: centerX - x, y: centerY - y,
          duration: 0.45, ease: 'power3.out'
        })
      }
    }
  }

  const scrollToTop = () => {
    const container = containerRef.current
    if (!container) return
    gsap.to(container, { scrollTop: 0, duration: 1.5, ease: 'power3.inOut', onUpdate: handleScroll })
  }

  const isBright = theme === 'crystal' && primaryIndex >= 5

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onClick={handleContainerClick}
      style={{
        position: 'absolute',
        inset: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        backgroundColor: '#000',
        scrollBehavior: 'smooth',
        cursor: 'none'
      }}
    >
      {/* Scroll track: 1400vh gives ~200vh per slide */}
      <div style={{ position: 'relative', width: '100%', height: '1400vh' }}>

        {/* Sticky viewport — all visual content locked at top: 0 */}
        <div style={{ position: 'sticky', top: 0, left: 0, width: '100%', height: '100vh', overflow: 'hidden' }}>

          {/* ── BG LAYERS CONTAINER (Zoomable) ─────────────────── */}
          <div
            ref={bgContainerRef}
            style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', willChange: 'transform' }}
          >
            {/*
              Render every unique BG image as a permanent stacked layer.
              z-index = i + 1 → later images naturally sit above earlier ones.
              Opacity & scale are driven by handleScroll — no src swapping.
            */}
            {themeData.bgs.map((src, i) => (
              <div
                key={src}
                ref={(el) => { bgLayerRefs.current[i] = el }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: i + 1,
                  opacity: i === 0 ? 1 : 0,
                  willChange: 'opacity',
                  pointerEvents: 'none',
                }}
              >
                {/* Scale wrapper — scroll-driven zoom applied here */}
                <div
                  ref={(el) => { bgScaleRefs.current[i] = el }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transformOrigin: 'center center',
                    willChange: 'transform',
                  }}
                >
                  {/*
                    Vignette mask: center is fully opaque, edges fade to transparent.
                    Transparent edges reveal the black container background (#000).
                    Ellipse is wider than tall to match landscape screen proportions —
                    corners (farthest from center) fade out most naturally.
                  */}
                  <img
                    src={src}
                    alt=""
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* ── BOTTOM GRADIENT OVERLAY ─────────────────────────── */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 6,
            background: 'linear-gradient(to bottom, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)',
            pointerEvents: 'none'
          }} />

          {/* ── TEXT SLIDES ─────────────────────────────────────── */}
          {/*
            All slide texts are stacked in a shared absolute container.
            Each text is independently translated (top→bottom) and faded
            by handleScroll. They are completely independent of BG layers.
          */}
          <div
            style={{
              position: 'absolute', inset: 0, zIndex: 7,
              pointerEvents: 'none',
              transition: 'opacity 0.45s ease',
              opacity: isZoomed ? 0 : 1
            }}
          >
            {SLIDES.map((slide, i) => {
              const isSlideBright = theme === 'crystal' && i >= 5
              return (
                <div
                  key={i}
                  ref={(el) => { textRefs.current[i] = el }}
                  style={{
                    position: 'absolute', inset: 0,
                    willChange: 'transform, opacity',
                    opacity: i === 0 ? 1 : 0,
                    pointerEvents: i === 0 ? 'auto' : 'none'
                  }}
                >
                  <SlideContent
                    slide={slide}
                    textColor={isSlideBright ? '#111111' : '#ffffff'}
                  />
                </div>
              )
            })}
          </div>

          {/* ── HANDSHOT OVERLAY ────────────────────────────────── */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 5,
            pointerEvents: 'none',
            transition: 'opacity 0.45s ease',
            opacity: isZoomed ? 0 : 1
          }}>
            <div ref={hsLayerRef} style={{ position: 'absolute', inset: 0, opacity: 0, pointerEvents: 'none', overflow: 'hidden' }}>
              <div ref={hs1Ref} style={{ position: 'absolute', left: '58.5%', top: '0%', width: '15.3%', height: 'clamp(230px, 22vw, 350px)', overflow: 'hidden', transform: 'translateY(215vh)', opacity: 0 }}>
                <img src={themeData.handshots[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} draggable={false} />
              </div>
              <div ref={hs2Ref} style={{ position: 'absolute', left: '17%', bottom: '27%', width: 'clamp(170px, 16vw, 250px)', height: 'auto', overflow: 'hidden', transform: 'translateY(150vh)', opacity: 0 }}>
                <img src={themeData.handshots[1]} alt="" style={{ width: '100%', height: 'auto', display: 'block' }} draggable={false} />
              </div>
              <div ref={hs3Ref} style={{ position: 'absolute', left: '73.8%', top: '73%', width: 'clamp(170px, 16vw, 250px)', height: 'clamp(230px, 22vw, 340px)', overflow: 'hidden', transform: 'translateY(90vh)', opacity: 0 }}>
                <img src={themeData.handshots[2]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} draggable={false} />
              </div>
            </div>
          </div>

          {/* ── CUSTOM MOUSE CURSOR ─────────────────────────────── */}
          <div
            ref={lensRef}
            style={{
              position: 'absolute', left: 0, top: 0,
              width: '32px', height: '32px',
              borderRadius: '50%',
              border: isBright ? '1px solid rgba(0,0,0,0.25)' : '1px solid rgba(255,255,255,0.45)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              backdropFilter: 'blur(4px)',
              backgroundColor: isBright ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
              pointerEvents: 'none', opacity: 0, zIndex: 9,
              transition: 'opacity 0.25s ease, border-color 0.5s ease, background-color 0.5s ease',
              willChange: 'transform, opacity',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
              style={{ color: isBright ? '#111111' : '#ffffff', transition: 'color 0.5s ease' }}>
              {!isZoomed ? (
                <>
                  <line x1="6" y1="2" x2="6" y2="10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="2" y1="6" x2="10" y2="6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </>
              ) : (
                <line x1="2" y1="6" x2="10" y2="6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              )}
            </svg>
          </div>

          {/* ── TOP BUTTON ──────────────────────────────────────── */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0,
            width: '100%', height: '90px', zIndex: 10,
            pointerEvents: 'auto',
            display: 'flex', justifyContent: 'center', alignItems: 'center'
          }}>
            <button
              onClick={scrollToTop}
              className="interactive-element"
              style={{
                border: 'none', backgroundColor: 'transparent',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer',
                transition: 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1), opacity 0.4s cubic-bezier(0.25, 1, 0.5, 1)',
                transform: showTopButton ? 'translateY(-12px)' : 'translateY(60px)',
                opacity: showTopButton ? 1 : 0,
                pointerEvents: showTopButton ? 'auto' : 'none',
                outline: 'none', padding: 0, gap: '4px'
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke={isBright ? '#111111' : '#ffffff'}
                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
              <span style={{
                fontFamily: 'var(--font-sans)', fontSize: '9px', fontWeight: '500',
                letterSpacing: '0.08em',
                color: isBright ? '#111111' : '#ffffff',
                textTransform: 'uppercase'
              }}>TOP</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
