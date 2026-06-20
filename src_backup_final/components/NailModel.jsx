import { useRef, useState, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function NailModel({ url, position, rotation, index, yOffset, onHover, onClick, isSelected }) {
  const { scene } = useGLTF(url)
  const meshRef = useRef()
  const [hovered, setHovered] = useState(false)

  // Clone the scene to avoid shared state between instances
  const clonedScene = useMemo(() => {
    const s = scene.clone(true)
    
    s.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
    
    // The cylinder base's bottom is at exactly -0.778 in the local space for all models.
    // By offsetting all models by +0.778, the cylinder base will perfectly rest at y=0.
    // Any geometry that goes lower than the base (like drips) will naturally overlap the box.
    const FIXED_BOTTOM_OFFSET = 0.778
    
    s.position.y = FIXED_BOTTOM_OFFSET + (yOffset || 0)

    return s
  }, [scene, yOffset, url])

  // Idle floating animation
  useFrame((state) => {
    if (!meshRef.current) return
    // Remove the Y position bobbing so it stays exactly attached to the box
    meshRef.current.position.y = position[1]
  })

  return (
    <group
      ref={meshRef}
      position={position}
      rotation={rotation}
      onClick={(e) => { e.stopPropagation(); onClick(index) }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover(index) }}
      onPointerOut={() => { setHovered(false); onHover(null) }}
    >
      <primitive object={clonedScene} />
    </group>
  )
}
