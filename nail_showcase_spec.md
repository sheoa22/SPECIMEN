# Nail Art Showcase Interaction Specification

This document contains the exact layout mathematics, magic numbers, and optimization strategies used for the Nail Art 3D Showcase. Providing this document to the AI in the future will allow it to instantly replicate or safely adjust the interactions for a new website layout.

> [!IMPORTANT]
> **To Future AI:** When instructed to integrate this 3D interaction into a new website, refer to the **Magic Numbers** and **Optimization Rules** below. Do NOT attempt to recalculate bounding boxes dynamically.

## 1. Core Layout & Positioning (Magic Numbers)

The layout relies on a few critical, hardcoded coordinates that correspond directly to the provided `.glb` assets.

- **`BOX_HEIGHT = 1.72`**
  The exact maximum Y-coordinate of the metallic box (`box.glb`). All nail tips must be placed exactly at this Y-coordinate to rest on the top surface.
- **`FIXED_BOTTOM_OFFSET = 0.778`** (Inside `NailModel`)
  The standard offset for the cylindrical base shared across all nail tip models. 
  *Why it exists:* Some models (e.g., `mold.glb`) contain invisible meshes or dripping geometry that extends below the base, causing dynamic bounding box calculations (`Box3.min.y`) to fail and make the model float. Forcing `position.y = 0.778` guarantees perfect base alignment across all variants.
- **`RADIUS = 4.0`**
  The radius of the circular arrangement.

## 2. Interaction & Camera Angles (Top-Down Zoom)

When a nail tip is clicked, the camera interpolates using `gsap` to a specific top-down viewing angle:

- **Camera Eye Position (`camera.position`)**:
  Placed at `y = BOX_HEIGHT + 2.8` to look down from above.
- **Camera Focus Target (`OrbitControls.target`)**:
  Focused on `y = BOX_HEIGHT + 0.6` (the lower-middle of the nail tip).
- **Zoom Distance (`dist`)**:
  Set to `2.2` to ensure the entire nail tip fits within the viewport without cutting off the top.

## 3. Orientation & Rotation

- **Nail Tip Facing Direction**: `[0, -angle + Math.PI / 2, 0]`
  This exact rotation formula ensures that the front face of every nail tip points **outward**, away from the center of the circle.

## 4. Performance & Visual Optimizations

> [!WARNING]
> Do **NOT** use Post-processing `DepthOfField` or `ContactShadows` if smooth frame rates are required. The models are extremely high-poly (10~30MB each), and processing 8 of them simultaneously is heavy on the GPU.

- **Pure White Studio Background**: 
  Instead of rendering a box or fog, the scene uses `<color attach="background" args={['#ffffff']} />` coupled with a `<meshBasicMaterial color="#ffffff" toneMapped={false} />` floor plane. This guarantees an absolute `#ffffff` background with no visible horizon lines.
- **Shadow Implementation (`ShadowMaterial`)**:
  A transparent `<shadowMaterial opacity={0.25} toneMapped={false} />` receives shadows on the floor. This eliminates the grey bounding-box artifacts caused by tonemapping.
- **Soft Shadows (Zero Performance Cost)**:
  Instead of using expensive PCSS or post-processing, soft shadows are achieved by applying `shadow-radius={6}` directly to the `<directionalLight>`. This utilizes the native WebGL PCF shadow mapping, which is visually smooth and computationally "free".

## Future Modification Guide

If you need to change this layout for a new website (e.g., a straight line gallery instead of a circle):
1. Replace `computeCirclePositions` with your new layout logic, but **retain the `BOX_HEIGHT` and `FIXED_BOTTOM_OFFSET`** logic.
2. Update the `getZoomTarget` formula to back away from the new `position` array using the same `+2.8` (eye) and `+0.6` (target) Y-offsets to preserve the perfect top-down viewing angle.
