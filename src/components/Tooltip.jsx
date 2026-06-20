import { Html } from '@react-three/drei'

export default function Tooltip({ position, name, number, visible, darkMode }) {
  if (!visible) return null
  const color = darkMode ? '#ffffff' : '#111111'
  return (
    <Html position={position}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        pointerEvents: 'none',
        whiteSpace: 'nowrap',
        userSelect: 'none',
      }}>
        {/* Text block */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          lineHeight: 1.3,
        }}>
          <span style={{
            fontSize: '13px',
            fontWeight: '400',
            letterSpacing: '-0.02em',
            color,
            fontFamily: 'var(--font-sans)',
          }}>
            No.{number}
          </span>
          <span style={{
            fontSize: '13px',
            fontWeight: '400',
            letterSpacing: '-0.02em',
            color,
            fontFamily: 'var(--font-sans)',
          }}>
            {name}
          </span>
        </div>

        {/* Circle arrow */}
        <div style={{
          width: '22px',
          height: '22px',
          borderRadius: '50%',
          border: `1px solid ${color}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <svg width="9" height="7" viewBox="0 0 9 7" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 3.5H8" stroke={color} strokeWidth="1" strokeLinecap="round"/>
            <path d="M5 1L8 3.5L5 6" stroke={color} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </Html>
  )
}
