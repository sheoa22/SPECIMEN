import { Html } from '@react-three/drei'

export default function Tooltip({ position, name, visible }) {
  if (!visible) return null
  return (
    <Html position={position} center distanceFactor={8}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.9)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        color: '#111',
        padding: '6px 14px',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: '500',
        letterSpacing: '0.08em',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        backdropFilter: 'blur(8px)',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        transform: 'translateY(-8px)',
      }}>
        {name}
      </div>
    </Html>
  )
}
