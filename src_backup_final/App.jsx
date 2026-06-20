import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { useProgress, Html } from '@react-three/drei'
import Scene from './components/Scene'

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '14px',
        color: '#333', fontSize: '13px', letterSpacing: '0.2em',
      }}>
        <div style={{
          width: '44px', height: '44px',
          border: '2px solid rgba(0,0,0,0.1)',
          borderTop: '2px solid #333',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
        }} />
        <span>{Math.round(progress)}%</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
      </div>
    </Html>
  )
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {/* UI overlay */}
      <div style={{
        position: 'absolute', top: '32px', left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10, textAlign: 'center', pointerEvents: 'none',
      }}>
        <h1 style={{
          color: '#111', fontSize: '22px', fontWeight: '500',
          letterSpacing: '0.3em', textTransform: 'uppercase',
        }}>
          Nail Art Specimen
        </h1>
        <p style={{
          color: '#666', fontSize: '11px',
          letterSpacing: '0.2em', marginTop: '6px',
        }}>
          HOVER TO INSPECT · CLICK TO ZOOM · DRAG TO ROTATE
        </p>
      </div>

      <Canvas
        camera={{ position: [0, 2, 7], fov: 50 }}
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#ffffff' }}
      >
        <Suspense fallback={<Loader />}>
          <Scene />
        </Suspense>
      </Canvas>
    </div>
  )
}
