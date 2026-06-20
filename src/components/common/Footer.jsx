import React from 'react'

export default function Footer() {
  return (
    <footer style={{
      position: 'absolute',
      bottom: '32px',
      right: '32px',
      zIndex: 10,
      fontFamily: 'var(--font-sans)',
      fontSize: '11px',
      fontWeight: '500',
      letterSpacing: '-0.04em', /* Enforced exact Figma -4% spacing */
      textTransform: 'uppercase',
      opacity: 0.8,
      pointerEvents: 'none',
      userSelect: 'none',
      transition: 'var(--theme-transition)',
    }}>
      ©2026 SPECIMEN ALL RIGHTS RESERVED.
    </footer>
  )
}
