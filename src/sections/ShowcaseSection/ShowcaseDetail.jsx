const SUB_BG = [
  '/showcase/sub_bg/tex.foam.png',        // 0: Sea Foam
  '/showcase/sub_bg/tex.honeycomb.png',   // 1: Honeycomb
  '/showcase/sub_bg/tex_crystal.png',     // 2: Ice Crystal
  '/showcase/sub_bg/tex_leaf.png',        // 3: Vein Leaf
  '/showcase/sub_bg/tex.mold.png',        // 4: Mold
  '/showcase/sub_bg/tex_octopus.png',     // 5: Octopus Sucker
  '/showcase/sub_bg/tex_rock.png',        // 6: Rugged Rock
  '/showcase/sub_bg/tex_silver.png',      // 7: Silver Hairtail
]

const MODEL_DATA = [
  { number: 5, name: 'Sea Foam',        category: 'Organic / Marine Texture',      description: 'Features airy, interconnected bubble-lattice structures. Surface tension creates iridescent micro-membranes between cell walls.',                     shapes: 'Oval, Soft Square, Round',              serial: 'SPCM-0005-001' },
  { number: 4, name: 'Honeycomb',       category: 'Organic / Geometric Texture',   description: 'Hexagonal cell architecture with uniform wall thickness. Wax-polished surfaces reflect warm amber light through translucent walls.',                shapes: 'Square, Coffin/Ballerina, Stiletto',    serial: 'SPCM-0004-001' },
  { number: 3, name: 'Ice Crystal',     category: 'Inorganic / Mineral Texture',   description: 'Faceted crystalline planes with internal refraction gradients. Sub-surface light scattering produces glacial depth.',                               shapes: 'Stiletto, Lipstick, Almond',            serial: 'SPCM-0003-001' },
  { number: 2, name: 'Vein Leaf',       category: 'Organic / Botanical Texture',   description: 'Branching vascular network with hierarchical rib patterns. Translucent lamina reveals chlorophyll pigmentation beneath the surface.',               shapes: 'Oval, Almond, Soft Square',             serial: 'SPCM-0002-001' },
  { number: 1, name: 'Mold',            category: 'Organic / Fungal Texture',      description: 'Colony-forming surface with concentric growth rings. Spore clusters create intricate micro-relief patterns across the specimen.',                   shapes: 'Stiletto, Coffin/Ballerina, Lipstick',  serial: 'SPCM-0001-001' },
  { number: 8, name: 'Octopus Sucker',  category: 'Organic / Cephalopod Texture',  description: 'Radially symmetric suction cups with concave receptors. Muscular ring architecture enables precise hydraulic adhesion.',                           shapes: 'Round, Oval, Soft Square',              serial: 'SPCM-0008-001' },
  { number: 7, name: 'Rugged Rock',     category: 'Inorganic / Mineral Texture',   description: 'Features sharp, multi-layered conchoidal fractures with rugged ridges and deep, shadow-filled grooves across the surface.',                        shapes: 'Stiletto, Coffin/Ballerina, Lipstick',  serial: 'SPCM-0294-002' },
  { number: 6, name: 'Silver Hairtail', category: 'Organic / Ichthyic Texture',    description: 'Overlapping cycloid scales with silver photonic micro-structures. Lateral line creates rhythmic directional patterning.',                          shapes: 'Stiletto, Almond, Lipstick',            serial: 'SPCM-0006-001' },
]

export default function ShowcaseDetail({ modelIndex }) {
  const data = MODEL_DATA[modelIndex]
  if (!data) return null

  const sheetId = '#0' + String(data.number).padStart(2, '0')

  const hr = (
    <hr style={{
      border: 'none',
      borderTop: '1px solid #8a7a6a',
      opacity: 0.4,
      margin: '14px 0 0 0',
    }} />
  )

  return (
    <div style={{
      width: '100%',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      background: '#0B0B0C',
    }}>
      {/* Model-specific texture background */}
      <img
        src={SUB_BG[modelIndex]}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.55,
          pointerEvents: 'none',
        }}
      />

      {/* Centered ivory card */}
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div style={{
          background: '#F2EDE4',
          width: '320px',
          padding: '36px 32px',
          transform: 'rotate(1.8deg)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
          fontFamily: "'Courier New', Courier, monospace",
          color: '#1a1a1a',
        }}>
          {/* no. N */}
          <div style={{ fontSize: '11px', letterSpacing: '0.1em', opacity: 0.6 }}>
            no. {data.number}
          </div>

          {/* Specimen Data Sheet #0N: */}
          <div style={{ fontSize: '13px', fontWeight: 'bold', marginTop: '2px' }}>
            Specimen Data Sheet {sheetId}:
          </div>

          {/* (Name) */}
          <div style={{ fontSize: '13px' }}>
            ({data.name})
          </div>

          {hr}

          {/* Date + category */}
          <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '14px' }}>
            4 april 2026
          </div>
          <div style={{ fontSize: '11px', opacity: 0.7 }}>
            {data.category}
          </div>

          {hr}

          {/* Description */}
          <div style={{ fontSize: '11px', lineHeight: 1.8, marginTop: '14px' }}>
            {data.description}
          </div>

          {hr}

          {/* Shape type */}
          <div style={{ fontSize: '10px', letterSpacing: '0.15em', opacity: 0.5, marginTop: '14px' }}>
            SHAPE TYPE
          </div>
          <div style={{ fontSize: '11px', marginTop: '4px' }}>
            EXAGGERATED: {data.shapes}
          </div>

          {hr}

          {/* Serial */}
          <div style={{ fontSize: '10px', opacity: 0.4, textAlign: 'right', marginTop: '14px' }}>
            {data.serial}
          </div>
        </div>
      </div>
    </div>
  )
}
