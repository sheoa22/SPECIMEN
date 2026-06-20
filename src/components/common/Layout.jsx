import React from 'react'
import Header from './Header'
import Footer from './Footer'

export default function Layout({ 
  children, 
  darkMode = false, 
  activeSection = 'HOME', 
  onSectionChange 
}) {
  const navItems = ['HOME', 'SPECIMEN', 'SHOWCASE']

  return (
    <div className={`layout-container ${darkMode ? 'dark-theme' : ''}`}>
      {/* 1. Dotted Guideline Blueprint Overlay */}
      <div className="grid-overlay" style={activeSection === 'SHOWCASE' ? { zIndex: 1 } : {}}>
        <div className="grid-line v1" />
        <div className="grid-line v2" />
        <div className="grid-line v3" />
        <div className="grid-line h1" />
      </div>

      {/* 2. Common Header */}
      <Header onLogoClick={() => onSectionChange && onSectionChange('HOME')} />

      {/* 3. Children (Main Content: 3D Scene or empty space) */}
      <main style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        zIndex: 2,
      }}>
        {children}
      </main>

      {/* 4. Common Sidebar Navigation (Right Middle) */}
      <nav style={{
        position: 'absolute',
        right: '32px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        alignItems: 'flex-end',
        fontFamily: 'var(--font-sans)',
        pointerEvents: 'auto',
      }}>
        {navItems.map((item) => {
          const isActive = activeSection === item
          return (
            <div 
              key={item} 
              onClick={() => onSectionChange && onSectionChange(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '120px',
                cursor: 'pointer',
                fontSize: '11px',
                fontWeight: '500',
                letterSpacing: '-0.04em', /* Enforced exact Figma -4% spacing */
                opacity: isActive ? 1 : 0.5,
                transition: 'opacity 0.25s ease',
                userSelect: 'none',
              }}
              className="interactive-element"
            >
              <span style={{ textAlign: 'left' }}>{item}</span>
              {/* Solid black square (active) or hollow square (inactive) */}
              <div style={{
                width: '7px',
                height: '7px',
                border: `1px solid var(--text-color)`,
                backgroundColor: isActive ? 'var(--nav-active-bg)' : 'transparent',
                transition: 'var(--theme-transition)',
              }} />
            </div>
          )
        })}
      </nav>

      {/* 5. Common Footer */}
      <Footer />
    </div>
  )
}
