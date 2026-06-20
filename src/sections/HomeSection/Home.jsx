import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

// Global variable tracking if this is the user's first visit to the Home section during this session
let isFirstVisit = true;

export default function Home({ videoUrl, onComplete }) {
  const videoRef = useRef(null)
  const webcamRef = useRef(null)
  const canvasRef = useRef(null)

  // High-performance RAM-based video blob caching
  const [blobUrl, setBlobUrl] = useState('')

  // Tracking state refs for smooth seek operations
  const smoothOpennessRef = useRef(0)
  const isSeekingRef = useRef(false)
  const pendingTimeRef = useRef(null)

  const cameraInstanceRef = useRef(null)
  const handsInstanceRef = useRef(null)
  const completedRef = useRef(false)
  const completionTimerRef = useRef(null)
  const wheelOpennessRef = useRef(0)
  const containerRef = useRef(null)

  // Scripts ready state
  const [scriptsReady, setScriptsReady] = useState(false)

  // Popup state
  const [showPopup, setShowPopup] = useState(isFirstVisit)
  const [popupOpacity, setPopupOpacity] = useState(isFirstVisit ? 1 : 0)
  const scriptsReadyRef = useRef(false)

  // 1. Fetch Video as Blob for Butter-Smooth Instantaneous RAM Seeking
  useEffect(() => {
    let active = true

    const loadVideoAsBlob = async () => {
      try {
        const response = await fetch(videoUrl)
        const blob = await response.blob()
        const localUrl = URL.createObjectURL(blob)
        if (active) {
          setBlobUrl(localUrl)
        }
      } catch (err) {
        console.warn('Failed to load video as Blob, falling back to direct stream:', err)
        if (active) {
          setBlobUrl(videoUrl)
        }
      }
    }

    loadVideoAsBlob()

    return () => {
      active = false
      if (blobUrl && blobUrl.startsWith('blob:')) {
        URL.revokeObjectURL(blobUrl)
      }
    }
  }, [videoUrl])

  // 1. Dynamic Script Loading for MediaPipe with Race Condition Prevention
  useEffect(() => {
    let active = true

    const waitForGlobals = () => {
      return new Promise((resolve) => {
        const check = () => {
          if (window.Hands && window.Camera && window.drawConnectors) {
            resolve()
          } else {
            setTimeout(check, 50)
          }
        }
        check()
      })
    }

    const loadMediaPipe = async () => {
      try {
        if (!window.Camera || !window.Hands || !window.drawConnectors) {
          const scripts = [
            'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js',
            'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js',
            'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js'
          ]

          for (const url of scripts) {
            if (!document.querySelector(`script[src="${url}"]`)) {
              await new Promise((resolve, reject) => {
                const script = document.createElement('script')
                script.src = url
                script.crossOrigin = 'anonymous'
                script.onload = resolve
                script.onerror = reject
                document.head.appendChild(script)
              })
            }
          }
        }
        
        // Wait until variables are fully executed and bound to window
        await waitForGlobals()
        
        if (active) {
          scriptsReadyRef.current = true
          setScriptsReady(true)
        }
      } catch (err) {
        console.error('Failed to load MediaPipe scripts:', err)
      }
    }

    loadMediaPipe()

    return () => {
      active = false
      // Clean up webcam and tracking resources on unmount
      if (cameraInstanceRef.current) {
        try {
          cameraInstanceRef.current.stop()
        } catch (e) {
          console.warn('Error stopping camera:', e)
        }
        cameraInstanceRef.current = null
      }
      if (handsInstanceRef.current) {
        try {
          handsInstanceRef.current.close()
        } catch (e) {
          console.warn('Error closing hands instance:', e)
        }
        handsInstanceRef.current = null
      }
      if (completionTimerRef.current) {
        clearTimeout(completionTimerRef.current)
        completionTimerRef.current = null
      }
    }
  }, [])

  // 3. Proven Seek Throttle Logic (Match Midterm exactly to prevent decoder buffer buildup)
  const seekTo = (t) => {
    const video = videoRef.current
    if (!video) return

    // Round target time to 2 decimal places (10ms resolution)
    // This dramatically reduces CPU/GPU sub-frame interpolation overhead during seeks
    const roundedTime = Math.round(t * 100) / 100

    if (isSeekingRef.current) {
      pendingTimeRef.current = roundedTime // Keep only the latest value
    } else {
      video.currentTime = roundedTime
      isSeekingRef.current = true
    }
  }

  // Bind seeked event listener to release the seeking lock
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleSeeked = () => {
      isSeekingRef.current = false
      if (pendingTimeRef.current !== null) {
        const nextTime = pendingTimeRef.current
        pendingTimeRef.current = null
        isSeekingRef.current = true
        video.currentTime = nextTime
      }
    }

    video.addEventListener('seeked', handleSeeked)
    return () => {
      video.removeEventListener('seeked', handleSeeked)
    }
  }, [blobUrl]) // Bind to blobUrl changes

  // Auto-dismiss popup after 1.5s if it is first visit
  useEffect(() => {
    if (!isFirstVisit) {
      setShowPopup(false)
      return
    }

    const fadeTimer = setTimeout(() => {
      setPopupOpacity(0)
      setTimeout(() => {
        setShowPopup(false)
        isFirstVisit = false
      }, 600)
    }, 1500)
    return () => clearTimeout(fadeTimer)
  }, [])

  // Initialize MediaPipe Tracking only when scripts are ready and popup is dismissed
  useEffect(() => {
    if (!showPopup && scriptsReady) {
      initializeTracking()
    }
  }, [showPopup, scriptsReady])

  // 4. Initialize MediaPipe Tracking (Match Midterm Callback Rhythm)
  const initializeTracking = () => {
    const webcamEl = webcamRef.current
    const canvasEl = canvasRef.current
    const videoEl = videoRef.current

    if (!webcamEl || !canvasEl || !videoEl) return

    const ctx = canvasEl.getContext('2d')
    const dist2d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

    const computeOpenness = (lms) => {
      const refLen = dist2d(lms[0], lms[9]) || 0.001
      const fingers = [
        [5, 8],
        [9, 12],
        [13, 16],
        [17, 20],
      ]
      let total = 0
      for (const [mcp, tip] of fingers) {
        total += Math.max(0, (lms[mcp].y - lms[tip].y) / refLen)
      }
      return Math.min(1, (total / fingers.length) * 2)
    }

    // Apply openness immediately on the MediaPipe callback frame (15-20fps)
    const applyOpenness = (raw) => {
      const ALPHA = 0.25 // Smooth and responsive EMA factor
      smoothOpennessRef.current += ALPHA * (raw - smoothOpennessRef.current)
      const o = smoothOpennessRef.current

      if (videoEl.duration && isFinite(videoEl.duration)) {
        // Skip the very first frame (0.08s offset) to bypass H.264 GOP keyframe delay or fade-in compression noise
        const START_OFFSET = 0.08
        const targetTime = START_OFFSET + o * (videoEl.duration - START_OFFSET)
        seekTo(targetTime)
      }

      // Detect completion: hand must stay fully open for 2s before transitioning
      if (!completedRef.current) {
        if (o > 0.92) {
          if (!completionTimerRef.current) {
            completionTimerRef.current = setTimeout(() => {
              if (!completedRef.current) {
                completedRef.current = true
                onComplete?.()
              }
            }, 1500)
          }
        } else {
          // Hand dropped below threshold — reset the hold timer
          if (completionTimerRef.current) {
            clearTimeout(completionTimerRef.current)
            completionTimerRef.current = null
          }
        }
      }
    }

    // MediaPipe Hands setup
    const hands = new window.Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    })

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.72,
      minTrackingConfidence: 0.6,
    })

    hands.onResults((results) => {
      if (canvasEl.offsetWidth !== canvasEl.width || canvasEl.offsetHeight !== canvasEl.height) {
        canvasEl.width = canvasEl.offsetWidth
        canvasEl.height = canvasEl.offsetHeight
      }

      ctx.clearRect(0, 0, canvasEl.width, canvasEl.height)

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const lms = results.multiHandLandmarks[0]

        // Mirror connections with elegant light colors matching the original midterm evaluation
        window.drawConnectors(ctx, lms, window.HAND_CONNECTIONS, {
          color: 'rgba(255, 255, 255, 0.4)',
          lineWidth: 1.8
        })
        
        // Draw landmarks
        window.drawLandmarks(ctx, lms, {
          color: 'rgba(255, 255, 255, 0.85)',
          lineWidth: 1,
          radius: 2.5
        })

        applyOpenness(computeOpenness(lms))
      }
    })

    handsInstanceRef.current = hands

    // MediaPipe Camera setup
    const camera = new window.Camera(webcamEl, {
      onFrame: async () => {
        if (webcamEl.readyState >= 2) {
          await hands.send({ image: webcamEl })
        }
      },
      width: 640,
      height: 480,
    })

    camera.start().catch((err) => {
      console.warn('Webcam initialization failed or permission denied:', err)
    })

    cameraInstanceRef.current = camera
  }

  // Scroll wheel → video scrub (alternative to hand tracking)
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleWheel = (e) => {
      e.preventDefault()
      wheelOpennessRef.current = Math.max(0, Math.min(1, wheelOpennessRef.current + e.deltaY * 0.003))
      const o = wheelOpennessRef.current

      const video = videoRef.current
      if (video && video.duration && isFinite(video.duration)) {
        const START_OFFSET = 0.08
        seekTo(START_OFFSET + o * (video.duration - START_OFFSET))
      }

      if (!completedRef.current) {
        if (o > 0.92) {
          if (!completionTimerRef.current) {
            completionTimerRef.current = setTimeout(() => {
              if (!completedRef.current) {
                completedRef.current = true
                onComplete?.()
              }
            }, 1500)
          }
        } else {
          clearTimeout(completionTimerRef.current)
          completionTimerRef.current = null
        }
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  return (
    <div ref={containerRef} style={{
      width: '100%',
      height: '100%',
      position: 'absolute',
      top: 0,
      left: 0,
      overflow: 'hidden',
      backgroundColor: '#ffffff',
    }}>
      {/* Pristine, Crisp Fullscreen Background Video using in-memory Blob URL */}
      <video
        ref={videoRef}
        src={blobUrl || videoUrl}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
          transform: 'translate3d(0, 0, 0)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
        muted
        playsInline
        preload="auto"
      />

      {/* Interaction Start Popup — rendered via portal to cover all UI */}
      {showPopup && createPortal(
        <>
          <style>{`
            @keyframes breathe {
              0%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
              50% { opacity: 0.45; transform: translate(-50%, -50%) scale(0.97); }
            }
          `}</style>
          {/* Blur + dark overlay */}
          <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9998,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            backdropFilter: 'blur(6.6px)',
            WebkitBackdropFilter: 'blur(6.6px)',
            opacity: popupOpacity,
            transition: 'opacity 0.6s ease',
          }} />
          {/* Image above blur layer */}
          <img
            src="/main_alert.png"
            alt=""
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              zIndex: 9999,
              animation: 'breathe 1.5s ease-in-out infinite',
              userSelect: 'none',
              pointerEvents: 'none',
              opacity: popupOpacity,
              transition: 'opacity 0.6s ease',
            }}
          />
        </>,
        document.body
      )}

      {/* Webcam Screen - Bottom-Right */}
      <div style={{
        position: 'absolute',
        bottom: '64px',
        right: '32px',
        width: '220px',
        height: '165px',
        borderRadius: '14px',
        overflow: 'hidden',
        border: '1.5px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 4px 30px rgba(0, 0, 0, 0.6)',
        backgroundColor: '#000000',
        zIndex: 10,
      }}>
        <video
          ref={webcamRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)', // Mirror feed
          }}
          autoPlay
          playsInline
          muted
        />
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            transform: 'scaleX(-1)', // Mirror landmarks to match mirrored feed
            zIndex: 2,
          }}
        />
      </div>
    </div>
  )
}
