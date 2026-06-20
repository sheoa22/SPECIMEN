import { useRef, useState, useCallback, useMemo, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls, Environment, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import NailModel from './NailModel'
import Tooltip from './Tooltip'

// Asset imports — Vite resolves these at build time
import boxUrl    from '../../asset/box.glb?url'
import foamUrl   from '../../asset/foam.glb?url'
import honeyUrl  from '../../asset/honey.glb?url'
import iceUrl    from '../../asset/ice.glb?url'
import leafUrl   from '../../asset/leaf.glb?url'
import moldUrl   from '../../asset/mold.glb?url'
import octopusUrl from '../../asset/octopus.glb?url'
import rockUrl   from '../../asset/rock.glb?url'
import silverUrl from '../../asset/silver.glb?url'

const MODELS = [
  { url: foamUrl,    name: 'Foam' },
  { url: honeyUrl,   name: 'Honey' },
  { url: iceUrl,     name: 'Ice' },
  { url: leafUrl,    name: 'Leaf' },
  { url: moldUrl,    name: 'Mold' },
  { url: octopusUrl, name: 'Octopus' },
  { url: rockUrl,    name: 'Rock' },
  { url: silverUrl,  name: 'Silver' },
]

const RADIUS = 4.0        // circle radius
const Y_BASE = 0          // base height
// The box max Y is 1.72. So we place the nail tip right on top.
const BOX_HEIGHT = 1.72    

function computeCirclePositions(count, radius) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2
    return {
      position: [Math.cos(angle) * radius, Y_BASE, Math.sin(angle) * radius],
      // Rotate 180 degrees from the inward direction (-angle - Math.PI/2 + Math.PI)
      rotation: [0, -angle + Math.PI / 2, 0],
      angle,
    }
  })
}

const layout = computeCirclePositions(MODELS.length, RADIUS)

// Zoom-in target: slightly in front of the model, toward the center
function getZoomTarget(index) {
  const { position, angle } = layout[index]
  const dist = 2.2 // Horizontal distance
  // To look from the outside in, and slightly top-down
  return {
    x: position[0] + Math.cos(angle) * dist * RADIUS * 0.45,
    y: position[1] + BOX_HEIGHT + 2.8, // Place camera significantly higher
    z: position[2] + Math.sin(angle) * dist * RADIUS * 0.45,
  }
}

function Stand({ position, rotation }) {
  const { scene } = useGLTF(boxUrl)
  const clonedScene = useMemo(() => {
    const s = scene.clone(true)
    s.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
    return s
  }, [scene])

  return (
    <group position={position} rotation={rotation}>
      <primitive object={clonedScene} />
    </group>
  )
}

export default function Scene() {
  const { camera } = useThree()
  const controlsRef = useRef()
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(null)

  const handleHover = useCallback((index) => {
    setHoveredIndex(index)
    document.body.style.cursor = index !== null ? 'pointer' : 'default'
  }, [])

  const handleClick = useCallback((index) => {
    // If already selected, zoom back out to default view
    if (selectedIndex === index) {
      setSelectedIndex(null)
      
      gsap.to(camera.position, {
        x: 0, y: 4, z: 10,
        duration: 1.2,
        ease: 'power3.inOut',
        onUpdate: () => {
          if (controlsRef.current) {
            controlsRef.current.target.set(0, 0, 0)
            controlsRef.current.update()
          }
        },
      })
      
      return
    }

    setSelectedIndex(index)
    const target = getZoomTarget(index)
    const modelPos = layout[index].position

    // Animate camera to zoom in on the selected model
    gsap.to(camera.position, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: 1.4,
      ease: 'power3.inOut',
      onUpdate: () => {
        if (controlsRef.current) {
          // Look at the middle/lower part of the nail tip to create a top-down angle
          controlsRef.current.target.set(modelPos[0], modelPos[1] + BOX_HEIGHT + 0.6, modelPos[2])
          controlsRef.current.update()
        }
      },
    })
  }, [camera, selectedIndex])

  return (
    <>
      {/* Pure white background for the scene */}
      <color attach="background" args={['#ffffff']} />

      {/* Ambient + directional lighting */}
      <ambientLight intensity={0.9} />
      
      {/* Main light that also casts a slightly angled shadow */}
      <directionalLight 
        position={[2, 10, 2]} 
        intensity={1.2} 
        castShadow 
        shadow-mapSize={[2048, 2048]} 
        shadow-bias={-0.0005}
        shadow-radius={6} // Super cheap native blur for softer shadows
      />
      
      {/* HDRI environment for reflections */}
      <Environment preset="city" />

      {/* Orbit controls */}
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={2}
        maxDistance={15}
        maxPolarAngle={Math.PI / 2 - 0.05} // prevent going below the floor
      />

      {/* Circular arrangement of nail models */}
      {MODELS.map((model, i) => {
        const { position, rotation } = layout[i]
        const nailPosition = [position[0], position[1] + BOX_HEIGHT, position[2]]
        const tooltipPos = [nailPosition[0], nailPosition[1] + 1.2, nailPosition[2]]
        
        return (
          <group key={model.url}>
            <Stand position={position} rotation={rotation} />
            <NailModel
              url={model.url}
              position={nailPosition}
              rotation={rotation}
              index={i}
              onHover={handleHover}
              onClick={handleClick}
              isSelected={selectedIndex === i}
            />
            <Tooltip
              position={tooltipPos}
              name={model.name}
              visible={hoveredIndex === i}
            />
          </group>
        )
      })}

      {/* White floor to hide environment bottom half and reflect light. toneMapped={false} ensures it stays pure #ffffff */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>

      {/* Invisible shadow receiver to overlay shadows on the pure white floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.25} toneMapped={false} />
      </mesh>
    </>
  )
}
