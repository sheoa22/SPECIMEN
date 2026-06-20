import { Suspense, useState, useRef, useEffect, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress, Html } from '@react-three/drei'
import Scene from './components/Scene'
import Layout from './components/common/Layout'
import Home from './sections/HomeSection/Home'
import Specimen from './sections/SpecimenSection/Specimen'
import ShowcaseDetail from './sections/ShowcaseSection/ShowcaseDetail'

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '14px',
        color: 'var(--text-color)', fontSize: '11px', letterSpacing: '-0.04em',
        fontFamily: 'var(--font-sans)',
        fontWeight: '500',
      }}>
        <div style={{
          width: '32px', height: '32px',
          border: '1px solid var(--border-color)',
          borderTop: '1px solid var(--text-color)',
          borderRadius: '50%',
          animation: 'spin 1.2s linear infinite',
        }} />
        <span>LOADING {Math.round(progress)}%</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    </Html>
  )
}

export default function App() {
  const [activeSection, setActiveSection] = useState('HOME')
  const [specimenDarkMode, setSpecimenDarkMode] = useState(true)

  // HOME→SPECIMEN seamless transition overlay
  const [showHomeOverlay, setShowHomeOverlay] = useState(false)
  const [homeOverlayFading, setHomeOverlayFading] = useState(false)

  const handleHomeComplete = useCallback(() => {
    setShowHomeOverlay(true)
    setActiveSection('SPECIMEN')
    setTimeout(() => {
      setHomeOverlayFading(true)
      setTimeout(() => {
        setShowHomeOverlay(false)
        setHomeOverlayFading(false)
      }, 1200)
    }, 80)
  }, [])
  
  // Swatch configuration mapping
  const SWATCHES = [
    { id: 'rock', label: 'SPCM_01 STONE', name: 'Dark Stone', color: '#232427', video: 'video/main_interaction_rock.mp4', icon: '/icon/icon_rock.png' },
    { id: 'crystal', label: 'SPCM_02 ICE', name: 'Ice/Marble', color: '#eaecee', video: 'video/main_interaction_crystal.mp4', icon: '/icon/icon_crystal.png' },
    { id: 'leaf', label: 'SPCM_03 LEAF', name: 'Jade/Leaf', color: '#d8e5d6', video: 'video/main_interaction_leaf.mp4', icon: '/icon/icon_leaf.png' }
  ]
  const [activeSwatchIndex, setActiveSwatchIndex] = useState(0)
  const [hoveredSwatchIndex, setHoveredSwatchIndex] = useState(null)
  const activeSwatch = SWATCHES[activeSwatchIndex]

  // Studio theme toggle (Bright/Dark studio, active in SHOWCASE)
  const [studioDarkMode, setStudioDarkMode] = useState(false)

  // Showcase split-panel state
  const [selectedIndex, setSelectedIndex] = useState(null)
  const [dotIndex, setDotIndex] = useState(0)

  // 착용샷(dotIndex > 0) 뷰에서는 항상 dark 모드(흰색 텍스트/버튼)로 override
  const effectiveShowcaseDark = selectedIndex !== null && dotIndex > 0 ? true : studioDarkMode

  // Sub images for each model (index matches MODELS array order in Scene.jsx)
  const SUB_IMAGES = [
    '/showcase/sub/sea foam_sub.png',   // 0: Sea Foam
    '/showcase/sub/honeycomb_sub.png',  // 1: Honeycomb
    '/showcase/sub/ice_sub.png',        // 2: Ice Crystal
    '/showcase/sub/leaf_sub.png',       // 3: Vein Leaf
    '/showcase/sub/mold_sub.png',       // 4: Mold
    '/showcase/sub/octopus_sub.png',    // 5: Octopus Sucker
    '/showcase/sub/rock_sub.png',       // 6: Rugged Rock
    '/showcase/sub/silver_sub.png',     // 7: Silver Hairtail
  ]

  // Floating mouse-following tooltip tracking
  const tooltipRef = useRef(null)
  const swipeStartXRef = useRef(null)
  const canvasAreaRef = useRef(null)

  // Pure direct DOM manipulation for maximum 60fps hover performance (0-React-Renders)
  const handleModelHover = useCallback((hoverData) => {
    const el = tooltipRef.current
    if (!el) return
    if (hoverData) {
      // Direct DOM updates prevent React Virtual DOM diffing & 3D Canvas re-rendering
      const noEl = el.querySelector('[data-tooltip-no]')
      const nameEl = el.querySelector('[data-tooltip-name]')
      if (noEl) noEl.textContent = `No.${hoverData.number}`
      if (nameEl) nameEl.textContent = hoverData.name
      
      el.style.display = 'flex'
      // Trigger a browser layout reflow to make the transition work
      void el.offsetHeight
      el.style.opacity = '1'
      el.style.visibility = 'visible'
    } else {
      el.style.opacity = '0'
      el.style.visibility = 'hidden'
      // Wait for opacity transition to finish before display: none
      setTimeout(() => {
        if (el.style.opacity === '0') {
          el.style.display = 'none'
        }
      }, 150)
    }
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      const el = tooltipRef.current
      if (el && el.style.display !== 'none') {
        el.style.transform = `translate(${e.clientX + 16}px, ${e.clientY + 16}px)`
      }
    }
    if (activeSection === 'SHOWCASE') {
      window.addEventListener('mousemove', handleMouseMove)
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [activeSection])

  // Reset sub-image view whenever a different model is selected
  useEffect(() => {
    setDotIndex(0)
  }, [selectedIndex])

  useEffect(() => {
    const el = canvasAreaRef.current
    if (!el || selectedIndex === null) return
    const onDown = (e) => { swipeStartXRef.current = e.clientX ?? e.touches?.[0]?.clientX }
    const onUp = (e) => {
      if (swipeStartXRef.current === null) return
      const endX = e.clientX ?? e.changedTouches?.[0]?.clientX
      const delta = endX - swipeStartXRef.current
      if (Math.abs(delta) > 40) {
        setDotIndex(prev => delta < 0 ? Math.min(3, prev + 1) : Math.max(0, prev - 1))
      }
      swipeStartXRef.current = null
    }
    el.addEventListener('mousedown', onDown)
    el.addEventListener('mouseup', onUp)
    el.addEventListener('touchstart', onDown, { passive: true })
    el.addEventListener('touchend', onUp, { passive: true })
    return () => {
      el.removeEventListener('mousedown', onDown)
      el.removeEventListener('mouseup', onUp)
      el.removeEventListener('touchstart', onDown)
      el.removeEventListener('touchend', onUp)
    }
  }, [selectedIndex])

  return (
    <Layout 
      darkMode={activeSection === 'SPECIMEN' ? specimenDarkMode : activeSection === 'SHOWCASE' ? effectiveShowcaseDark : false}
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <div style={{ width: '100%', height: '100%', position: 'relative' }}>
        
        {/* ==========================================================================
           GLOBAL COMMON SWATCH PANEL - Only displayed on HOME section matching user request
           ========================================================================== */}
        {activeSection === 'HOME' && (
          <div style={{
            position: 'absolute',
            left: '32px',
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 5,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            fontFamily: 'var(--font-sans)',
          }}>
            <span style={{
              fontSize: '11px',
              fontWeight: '500',
              letterSpacing: '-0.04em', /* Enforced exact Figma -4% spacing */
              textTransform: 'uppercase',
              opacity: 0.9,
            }}>
              {activeSwatch.label}
            </span>
            {/* Swatch Icons */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {SWATCHES.map((swatch, index) => {
                const isActive = index === activeSwatchIndex
                const isHovered = index === hoveredSwatchIndex
                return (
                  <div
                    key={swatch.id}
                    onClick={() => setActiveSwatchIndex(index)}
                    onMouseEnter={() => setHoveredSwatchIndex(index)}
                    onMouseLeave={() => setHoveredSwatchIndex(null)}
                    className="interactive-element"
                    title={swatch.name}
                    style={{
                      width: '32px',
                      height: '32px',
                      cursor: 'pointer',
                      opacity: isActive || isHovered ? 1 : 0.3,
                      transform: isActive ? 'scale(1.08)' : 'scale(1)',
                      transition: 'all 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
                      border: '1px solid rgba(255, 255, 255, 0.35)',
                      borderRadius: '2px',
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={swatch.icon}
                      alt={swatch.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* ==========================================================================
           2. HOME SECTION — also rendered as fading overlay during transition
           ========================================================================== */}
        {(activeSection === 'HOME' || showHomeOverlay) && (
          <div style={{
            position: 'absolute',
            inset: 0,
            zIndex: showHomeOverlay ? 5 : 1,
            opacity: homeOverlayFading ? 0 : 1,
            transition: homeOverlayFading ? 'opacity 1.2s ease' : 'none',
            pointerEvents: showHomeOverlay ? 'none' : 'auto',
          }}>
            <Home
              videoUrl={activeSwatch.video}
              onComplete={!showHomeOverlay ? handleHomeComplete : undefined}
            />
          </div>
        )}

        {activeSection === 'SPECIMEN' && (
          <Specimen
            theme={activeSwatch.id}
            onDarkModeChange={setSpecimenDarkMode}
            initialReveal={showHomeOverlay}
          />
        )}

        {/* ==========================================================================
           3D SHOWCASE SECTION (Only rendered when activeSection is 'SHOWCASE')
           ========================================================================== */}
        {activeSection === 'SHOWCASE' && (
          <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative' }}>

            {/* STUDIO THEME TOGGLE (Bottom Left) — hide when model selected */}
            {selectedIndex === null && (
              <div style={{
                position: 'absolute',
                bottom: '32px',
                left: '32px',
                zIndex: 5,
              }}>
                <button
                  onClick={() => setStudioDarkMode(v => !v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 16px',
                    background: effectiveShowcaseDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                    border: effectiveShowcaseDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.08)',
                    borderRadius: '0px',
                    cursor: 'pointer',
                    color: 'var(--text-color)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11px',
                    fontWeight: '500',
                    letterSpacing: '-0.04em',
                    backdropFilter: 'blur(8px)',
                    transition: 'all 0.3s ease',
                    outline: 'none',
                  }}
                  className="interactive-element"
                >
                  {/* Small indicator */}
                  <div style={{
                    width: '6px', height: '6px',
                    borderRadius: '50%',
                    background: effectiveShowcaseDark ? '#ffffff' : '#111111',
                    transition: 'background 0.3s',
                  }} />
                  <span>{studioDarkMode ? 'DARK STUDIO' : 'BRIGHT STUDIO'}</span>
                </button>
              </div>
            )}

            {/* BACK button — 밝은 캔버스 위 → 검정 고정 */}
            {selectedIndex !== null && (
              <button
                onClick={() => setSelectedIndex(null)}
                style={{
                  position: 'absolute', bottom: '56px', left: '60px', zIndex: 10,
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'var(--font-sans)', fontSize: '11px', fontWeight: '500',
                  letterSpacing: '-0.04em', color: effectiveShowcaseDark ? '#ffffff' : '#111111',
                  display: 'flex', alignItems: 'center', gap: '6px', padding: 0,
                }}
                className="interactive-element"
              >
                ← BACK
              </button>
            )}

            {/* Canvas — shrinks to left 50% when model selected */}
            <div
              ref={canvasAreaRef}
              style={{
                width: selectedIndex !== null ? '50%' : '100%',
                height: '100%',
                flexShrink: 0,
                transition: 'width 0.7s cubic-bezier(0.25, 1, 0.5, 1)',
                position: 'relative',
              }}
            >
              <Canvas
                camera={{ position: [0, 4.8, 12], fov: 50 }}
                shadows
                gl={{ antialias: true, alpha: true }}
                style={{ background: 'transparent' }}
              >
                <Suspense fallback={<Loader />}>
                  <Scene darkMode={effectiveShowcaseDark} onModelHover={handleModelHover} selectedIndex={selectedIndex} onSelectChange={setSelectedIndex} />
                </Suspense>
              </Canvas>

              {/* Sub image overlay — fades in when dotIndex > 0 */}
              {selectedIndex !== null && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: dotIndex > 0 ? 1 : 0,
                  transition: 'opacity 0.45s cubic-bezier(0.25, 1, 0.5, 1)',
                  pointerEvents: 'none',
                }}>
                  <img
                    src={SUB_IMAGES[selectedIndex]}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', display: 'block' }}
                    draggable={false}
                  />
                </div>
              )}

              {/* Arrow navigation — overlaid on left panel when model selected */}
              {selectedIndex !== null && (() => {
                const arrowColor = effectiveShowcaseDark ? '#ffffff' : '#111111'
                const arrowBorder = effectiveShowcaseDark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.15)'
                const arrowBg    = effectiveShowcaseDark ? 'rgba(0,0,0,0.35)'       : 'rgba(255,255,255,0.45)'
                const btnBase = {
                  position: 'absolute', top: '50%', transform: 'translateY(-50%)',
                  zIndex: 10, width: '40px', height: '40px', borderRadius: '50%',
                  border: `1px solid ${arrowBorder}`, background: arrowBg,
                  backdropFilter: 'blur(8px)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'opacity 0.3s ease',
                  outline: 'none', padding: 0,
                }
                return (
                  <>
                    {/* ← 왼쪽 화살표: 착용샷 → 3D 캔버스로 복귀 */}
                    <button
                      className="interactive-element"
                      onClick={() => setDotIndex(0)}
                      style={{
                        ...btnBase,
                        left: '20px',
                        opacity: dotIndex > 0 ? 1 : 0,
                        pointerEvents: dotIndex > 0 ? 'auto' : 'none',
                      }}
                    >
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M9 4H1" stroke={arrowColor} strokeWidth="1.2" strokeLinecap="round"/>
                        <path d="M4 1L1 4L4 7" stroke={arrowColor} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>

                    {/* → 오른쪽 화살표: 3D 캔버스 → 착용샷 */}
                    <button
                      className="interactive-element"
                      onClick={() => setDotIndex(1)}
                      style={{
                        ...btnBase,
                        right: '20px',
                        opacity: dotIndex === 0 ? 1 : 0,
                        pointerEvents: dotIndex === 0 ? 'auto' : 'none',
                      }}
                    >
                      <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                        <path d="M1 4H9" stroke={arrowColor} strokeWidth="1.2" strokeLinecap="round"/>
                        <path d="M6 1L9 4L6 7" stroke={arrowColor} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </>
                )
              })()}
            </div>

            {/* ShowcaseDetail — flex child, right 50% */}
            {selectedIndex !== null && (
              <div style={{ flex: 1, height: '100%' }}>
                <ShowcaseDetail modelIndex={selectedIndex} />
              </div>
            )}

            {/* Mouse-following Tooltip overlay — only shown when no model selected */}
            {selectedIndex === null && (
              <div
                ref={tooltipRef}
                style={{
                  position: 'fixed',
                  left: 0,
                  top: 0,
                  transform: 'translate(-100px, -100px)',
                  display: 'none',
                  alignItems: 'center',
                  gap: '10px',
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                  userSelect: 'none',
                  zIndex: 9999,
                  willChange: 'transform',
                  opacity: 0,
                  visibility: 'hidden',
                  transition: 'opacity 0.15s ease-out, visibility 0.15s ease-out',
                }}
              >
                {/* Text block */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  lineHeight: 1.3,
                }}>
                  <span
                    data-tooltip-no
                    style={{
                      fontSize: '13px',
                      fontWeight: '400',
                      letterSpacing: '-0.02em',
                      color: effectiveShowcaseDark ? '#ffffff' : '#111111',
                      fontFamily: 'var(--font-sans)',
                    }}
                  />
                  <span
                    data-tooltip-name
                    style={{
                      fontSize: '13px',
                      fontWeight: '400',
                      letterSpacing: '-0.02em',
                      color: effectiveShowcaseDark ? '#ffffff' : '#111111',
                      fontFamily: 'var(--font-sans)',
                    }}
                  />
                </div>

                {/* Circle arrow */}
                <div style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  border: `1px solid ${effectiveShowcaseDark ? '#ffffff' : '#111111'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <svg width="9" height="7" viewBox="0 0 9 7" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 3.5H8" stroke={effectiveShowcaseDark ? '#ffffff' : '#111111'} strokeWidth="1" strokeLinecap="round"/>
                    <path d="M5 1L8 3.5L5 6" stroke={effectiveShowcaseDark ? '#ffffff' : '#111111'} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </Layout>
  )
}
