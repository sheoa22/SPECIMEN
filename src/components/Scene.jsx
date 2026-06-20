import { useRef, useState, useCallback, useMemo, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls, Environment, useGLTF, MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import NailModel from './NailModel'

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
  { url: foamUrl,    name: 'Sea Foam',        number: 5, normalScale: 0.001, roughness: 0.9, metalness: 0.1, envMapIntensity: 0.2 },
  { url: honeyUrl,   name: 'Honeycomb',       number: 4, yOffset: -0.04},
  { url: iceUrl,     name: 'Ice Crystal',     number: 3 },
  { url: leafUrl,    name: 'Vein Leaf',       number: 2 },
  { url: moldUrl,    name: 'Mold',            number: 1 },
  { url: octopusUrl, name: 'Octopus Sucker',  number: 8 },
  { url: rockUrl,    name: 'Rugged Rock',     number: 7, yOffset: -0.05 },
  { url: silverUrl,  name: 'Silver Hairtail', number: 6 },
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

function PinLight({ position }) {
  const lightRef = useRef()
  const targetRef = useRef()

  useEffect(() => {
    if (lightRef.current && targetRef.current) {
      lightRef.current.target = targetRef.current
    }
  }, [])

  const targetPos = [position[0], Y_BASE + BOX_HEIGHT + 0.8, position[2]]

  return (
    <>
      <spotLight
        ref={lightRef}
        position={[position[0], 9, position[2]]}
        intensity={130}
        angle={0.22}
        penumbra={0.35}
        distance={14}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.001}
        color="#ffffff"
      />
      <object3D ref={targetRef} position={targetPos} />
    </>
  )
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

  // 원본 상자의 재질을 추출하여 노멀맵(스크래치 텍스처)을 가져옵니다.
  const boxMat = useMemo(() => {
    let mat = null
    clonedScene.traverse((child) => {
      if (child.isMesh && !mat) mat = child.material
    })
    return mat
  }, [clonedScene])

  // 박스의 실제 가로세로 길이 (스케일 적용된 정확한 수치)
  const BOX_WIDTH = 1.726

  return (
    <group position={position} rotation={rotation}>
      <primitive object={clonedScene} />
      
      {/* 레이어 1 (하단): 왜곡이 전혀 일어나지 않는 순수 고해상도 사틴 거울 반사판 (normalMap을 제거하여 반사 위치 정확히 접지) */}
      <mesh position={[0, BOX_HEIGHT + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BOX_WIDTH, BOX_WIDTH]} />
        <MeshReflectorMaterial
          blur={[512, 512]}        /* 512px 실크 블러 필터 적용 */
          resolution={512}        /* 연산 최적화와 반사 선명도를 잡는 512px 해상도 */
          mixBlur={1.0}           /* 블러를 100% 혼합하여 사틴/아크릴 표면 처리 */
          mixStrength={0.8}       /* 너무 쨍하지 않고 부드러운 반사 세기 */
          roughness={0.12}        /* 명품 쇼케이스 사틴 아크릴의 부드러운 거칠기 */
          metalness={0.2}         /* 실감나는 마찰 금속감을 위한 메탈 설정 */
          color="#d5d5d5"         /* 차가운 유리를 대체하는 은은한 사틴 반사 플레이트 조율 */
          mirror={0.8}            /* 네일팁 반사상을 완전히 쨍하지 않고 블러하게 투영 */
          depthScale={0}
        />
      </mesh>

      {/* 레이어 2 (상단): 미세 스크래치 질감만을 표현하는 투명 아크릴 스크래치 플레이트 (반사 위치에 전혀 간섭하지 않음) */}
      <mesh position={[0, BOX_HEIGHT + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BOX_WIDTH, BOX_WIDTH]} />
        <meshStandardMaterial
          transparent={true}
          opacity={0.12}          /* 아래 반사상이 투명하게 비치도록 오퍼시티 조율 */
          roughness={0.15}        /* 미세 거칠기 */
          metalness={0.3}         /* 조명 반사를 잡아주기 위한 메탈성 */
          color="#ffffff"
          normalMap={boxMat?.normalMap || null} /* 스크래치 헤어라인 단독 주입 */
          normalScale={new THREE.Vector2(0.012, 0.012)} /* 빛을 받을 때 스크래치가 입체적으로 잡히도록 정렬 */
          depthWrite={false}      /* 투명 렌더링 글리치 방지 */
        />
      </mesh>
    </group>
  )
}

export default function Scene({ darkMode = false, onModelHover, selectedIndex, onSelectChange }) {
  const { camera } = useThree()
  const controlsRef = useRef()
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const hasZoomedInRef = useRef(false)

  useEffect(() => {
    if (selectedIndex !== null) {
      hasZoomedInRef.current = true
    }
    if (selectedIndex === null && hasZoomedInRef.current) {
      gsap.to(camera.position, {
        x: 0, y: 4.8, z: 12,
        duration: 1.2, ease: 'power3.inOut',
        onUpdate: () => {
          if (controlsRef.current) {
            controlsRef.current.target.set(0, 0, 0)
            controlsRef.current.update()
          }
        },
      })
    }
  }, [selectedIndex])

  const handleHover = useCallback((index) => {
    setHoveredIndex(index)
    document.body.style.cursor = index !== null ? 'pointer' : 'default'
    if (onModelHover) {
      if (index !== null) {
        const model = MODELS[index]
        onModelHover({ name: model.name, number: model.number })
      } else {
        onModelHover(null)
      }
    }
  }, [onModelHover])

  const handleClick = useCallback((index) => {
    if (selectedIndex === index) {
      onSelectChange(null)
      return
    }
    onSelectChange(index)
    const target = getZoomTarget(index)
    const modelPos = layout[index].position
    gsap.to(camera.position, {
      x: target.x, y: target.y, z: target.z,
      duration: 1.4, ease: 'power3.inOut',
      onUpdate: () => {
        if (controlsRef.current) {
          controlsRef.current.target.set(modelPos[0], modelPos[1] + BOX_HEIGHT + 0.6, modelPos[2])
          controlsRef.current.update()
        }
      },
    })
  }, [camera, selectedIndex, onSelectChange])

  return (
    <>

      {darkMode ? (
        <>
          {/* Dark studio: dim ambient + neutral env at very low intensity + pin lights */}
          <ambientLight intensity={0.3} />
          <Environment preset="studio" environmentIntensity={0.15} />
          {MODELS.map((_, i) => (
            <PinLight key={i} position={layout[i].position} />
          ))}
        </>
      ) : (
        <>
          {/* Bright studio: ambient + directional */}
          <ambientLight intensity={0.9} />
          <directionalLight
            position={[2, 10, 2]}
            intensity={1.2}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0005}
            shadow-radius={6}
          />
          <Environment preset="city" />
        </>
      )}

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
        
        return (
          <group key={model.url}>
            <Stand position={position} rotation={rotation} />
            <NailModel
              url={model.url}
              position={nailPosition}
              rotation={rotation}
              index={i}
              yOffset={model.yOffset} /* 전달된 바리에이션 고유 오프셋 적용 */
              onHover={handleHover}
              onClick={handleClick}
              isSelected={selectedIndex === i}
              normalScale={model.normalScale}
              roughness={model.roughness}
              metalness={model.metalness}
              envMapIntensity={model.envMapIntensity}
            />
          </group>
        )
      })}


      {/* Invisible shadow receiver to overlay shadows on the pure white floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.25} toneMapped={false} />
      </mesh>
    </>
  )
}
