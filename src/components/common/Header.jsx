import React from 'react'

export default function Header({ onLogoClick }) {
  return (
    <header style={{
      position: 'absolute',
      top: '32px',
      left: 0,
      width: '100%',
      padding: '0 32px',
      zIndex: 10,
      display: 'flex',
      alignItems: 'flex-start',
      pointerEvents: 'none',
      transition: 'var(--theme-transition)',
    }}>
      {/* 1. Left Section: Technical System Name */}
      <div style={{
        flex: '1',
        fontSize: '11px',
        fontWeight: '500',
        letterSpacing: '-0.04em',
        textTransform: 'uppercase',
        fontFamily: 'var(--font-sans)',
        pointerEvents: 'auto',
      }}>
        [ SPECIMEN® / OBS-SYSTEM v.1.0 ]
      </div>

      {/* 2. Center Section: Optima Serif Logo */}
      <div 
        onClick={onLogoClick}
        style={{
          position: 'absolute',
          left: '50%',
          transform: 'translateX(-50%)',
          top: '-4px',
          fontSize: '30px',
          fontWeight: 'normal',
          fontFamily: 'var(--font-logo)',
          letterSpacing: '0.015em',
          textTransform: 'uppercase',
          pointerEvents: 'auto',
          userSelect: 'none',
          cursor: 'pointer',
        }}
        className="interactive-element"
      >
        SPECIMEN
      </div>

      {/* 3. Grid Column 3 Section: SEC_01 (Aligned EXACTLY to Grid Line v3 @ 76%) */}
      <div style={{
        position: 'absolute',
        left: '73.8%',
        fontSize: '11px',
        lineHeight: '1.4',
        letterSpacing: '-0.04em',
        fontFamily: 'var(--font-sans)',
        pointerEvents: 'auto',
        textTransform: 'uppercase',
      }}>
        <div style={{ fontWeight: '500' }}>SEC_01</div>
        <div style={{ fontWeight: '500' }}>STATUS:OBSERVED</div>
      </div>

      {/* 4. Far Right Section: Slogan */}
      <div style={{
        flex: '1',
        display: 'flex',
        justifyContent: 'flex-end',
        fontSize: '11px',
        fontWeight: '500',
        letterSpacing: '-0.04em',
        textTransform: 'uppercase',
        fontFamily: 'var(--font-sans)',
        pointerEvents: 'auto',
      }}>
        INVISIBLES TO VISIBLES
      </div>
    </header>
  )
}
