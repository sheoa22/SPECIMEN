import { useRef, useState, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function NailModel({ url, position, rotation, index, yOffset, onHover, onClick, isSelected, normalScale, roughness, metalness, envMapIntensity }) {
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

        const overrideMaterial = (mat) => {
          // Skip the base material
          if (!mat || mat.name === 'Material.005') return mat

          // Clone material if we need to modify its properties
          if (normalScale !== undefined || roughness !== undefined || metalness !== undefined || envMapIntensity !== undefined) {
            const newMat = mat.clone()
            
            if (normalScale !== undefined && newMat.normalMap) {
              newMat.normalScale.setScalar(normalScale)
            }
            if (roughness !== undefined) {
              newMat.roughness = roughness
            }
            if (metalness !== undefined) {
              newMat.metalness = metalness
            }
            if (envMapIntensity !== undefined) {
              newMat.envMapIntensity = envMapIntensity
            }
            return newMat
          }
          return mat
        }

        if (Array.isArray(child.material)) {
          let hasChanges = false
          const newMats = child.material.map(mat => {
            const newMat = overrideMaterial(mat)
            if (newMat !== mat) hasChanges = true
            return newMat
          })
          if (hasChanges) child.material = newMats
        } else {
          const newMat = overrideMaterial(child.material)
          if (newMat !== child.material) child.material = newMat
        }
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
