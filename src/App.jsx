import React, { Suspense, useLayoutEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF, Html, useProgress, ScrollControls, useScroll, Center, Environment, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { Code2, ChevronDown } from 'lucide-react'

// ====================================================================
// 📝 YOUR DATA
// ====================================================================
const USER_DATA = {
  name: "Mohammed Atif",
  role: "Full Stack Developer",
  projects: [
    { name: "3D-Portfolio", desc: "R3F & Blender Workspace", tech: "React Three Fiber" },
    { name: "E-Commerce", desc: "Full-stack engine", tech: "MERN Stack" },
    { name: "Automation-Bot", desc: "Python scraper", tech: "Python / Selenium" },
    { name: "Task-Manager", desc: "Productivity tool", tech: "Socket.io" }
  ]
}

// ====================================================================
// 🖥️ MONITOR SCREEN CONTENT
// ====================================================================
function MonitorScreen({ type }) {
  const containerStyle = {
    width: '900px', height: '600px', background: '#050505',
    border: '10px solid #1a1a1a', borderRadius: '20px', padding: '40px',
    fontFamily: "'Courier New', monospace", color: '#eee',
    display: 'flex', flexDirection: 'column', overflowY: 'auto',
    boxShadow: 'inset 0 0 50px rgba(0,0,0,0.9)'
  }

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={{display:'flex', justifyContent:'space-between', borderBottom:'2px solid #333', paddingBottom:'20px', marginBottom:'30px'}}>
        <div style={{display:'flex', gap:'15px'}}>
          <div style={{width:20, height:20, borderRadius:'50%', background:'#ff5f56'}}/>
          <div style={{width:20, height:20, borderRadius:'50%', background:'#ffbd2e'}}/>
          <div style={{width:20, height:20, borderRadius:'50%', background:'#27c93f'}}/>
        </div>
        <div style={{color:'#666', fontSize:'18px', fontWeight:'bold'}}>
          {type === 'main' ? '~/projects/deployed' : '~/user/atif/stats'}
        </div>
      </div>

      {/* Content */}
      {type === 'main' ? (
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'25px'}}>
          {USER_DATA.projects.map((p, i) => (
            <div key={i} style={{background:'#111', padding:'25px', borderRadius:'12px', border:'1px solid #333'}}>
              <div style={{color:'#818cf8', fontWeight:'bold', marginBottom:'10px', fontSize:'20px', display:'flex', alignItems:'center', gap:'10px'}}>
                <Code2 size={24}/> {p.name}
              </div>
              <div style={{color:'#888', fontSize:'16px'}}>{p.desc}</div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{display:'flex', flexDirection:'column', gap:'25px'}}>
           <h1 style={{margin:0, fontSize:'40px', color:'white'}}>Atif.Dev</h1>
           <p style={{fontSize:'20px', lineHeight:'1.6', color:'#aaa'}}>
             Full Stack Developer specializing in 3D Web Experiences.
           </p>
           <div style={{display:'flex', gap:'10px', flexWrap:'wrap'}}>
             {["React", "Three.js", "Python", "Node.js"].map(s => (
               <span key={s} style={{background:'#222', padding:'8px 16px', borderRadius:'6px', border:'1px solid #444'}}>{s}</span>
             ))}
           </div>
        </div>
      )}
    </div>
  )
}

// ====================================================================
// 🎥 SCROLL ANIMATION CONTROLLER (SMOOTH & CENTERED)
// ====================================================================
function Experience() {
  const { camera } = useThree()
  const scroll = useScroll()
  const modelRef = useRef()

  useFrame((state, delta) => {
    if (!modelRef.current) return

    // SCROLL RANGE (0 to 1)
    const r1 = scroll.range(0, 1) 

    // 1. ROTATION: Gentle straighten
    // At top: Rotated slightly sideways (Cinematic)
    // Scroll down: Straightens perfectly to face user
    const startRotation = 0.5 // Radians
    modelRef.current.rotation.y = THREE.MathUtils.lerp(startRotation, 0, r1)

    // 2. CAMERA MOVEMENT
    // START: Close enough to see details, slightly above
    // END: Zoomed into the MIDDLE of both screens
    
    // Target Position (Where camera goes)
    const startPos = new THREE.Vector3(0, 2, 5) // Increased Zoom (closer)
    const endPos = new THREE.Vector3(-0.3, 1.2, 2.0) // Centered between screens, close up
    
    // Target LookAt (Where camera points)
    const startLook = new THREE.Vector3(0, 0, 0)
    const endLook = new THREE.Vector3(-0.3, 1.0, 0) // Center of desk

    // Interpolate
    camera.position.lerpVectors(startPos, endPos, r1)
    
    // Manual LookAt interpolation
    const currentLook = new THREE.Vector3().lerpVectors(startLook, endLook, r1)
    camera.lookAt(currentLook)
  })

  return (
    <group ref={modelRef}>
      <Center top>
        <Model />
      </Center>
      
      {/* FLOOR BASE - Gives the model a place to sit */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[3, 64]} />
        <meshStandardMaterial color="#111" roughness={0.5} metalness={0.8} />
      </mesh>
      
      {/* FAKE SHADOW - Much faster than real shadows */}
      <ContactShadows position={[0, 0.01, 0]} opacity={0.6} scale={10} blur={2} far={4} />
    </group>
  )
}

// ====================================================================
// 📦 MODEL & LIGHTING
// ====================================================================
function Model() {
  const { scene } = useGLTF('/workspace.glb')

  useLayoutEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        // FIX: Make screens black
        if(obj.name.toLowerCase().includes("screen")) {
           obj.material.color.set("#000000");
           obj.material.roughness = 0.1;
        }
      }
    })
  }, [scene])

  return (
    <group>
      <primitive object={scene} />

      {/* 🖥️ SCREENS (Adjusted positions) */}
      {/* MAIN (Right) */}
      <Html transform wrapperClass="htmlScreen" position={[0.35, 1.1, -0.85]} scale={0.06}>
        <MonitorScreen type="main" />
      </Html>

      {/* SIDE (Left) */}
      <Html transform wrapperClass="htmlScreen" position={[-1.0, 1.1, -0.6]} rotation={[0, 0.5, 0]} scale={0.06}>
        <MonitorScreen type="side" />
      </Html>
    </group>
  )
}

function Loader() {
  const { progress } = useProgress()
  return <Html center style={{color:'white', fontFamily:'monospace'}}>{progress.toFixed(0)}%</Html>
}

export default function App() {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#050505" }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 2, 5], fov: 45 }}>
        <Suspense fallback={<Loader />}>
          
          {/* LIGHTING: Using Environment is faster than multiple SpotLights */}
          <Environment preset="city" />
          <ambientLight intensity={0.5} />
          
          {/* COLORED LIGHTS (Performance optimized) */}
          <pointLight position={[-2, 2, 0]} color="#ff0000" intensity={5} distance={5} /> {/* Chair Red */}
          <pointLight position={[2, 3, 2]} color="#00ffff" intensity={3} distance={5} /> {/* Screen Blue */}

          <ScrollControls pages={2} damping={0.2}>
            <Experience />
            
            {/* HTML OVERLAY */}
            <Html fullscreen style={{pointerEvents:'none'}}>
              <div style={{
                width:'100%', height:'100vh', 
                display:'flex', flexDirection:'column', justifyContent:'flex-end', alignItems:'center', 
                paddingBottom:'10vh', color:'white', textAlign:'center'
              }}>
                <h1 style={{fontSize:'4rem', fontWeight:'bold', margin:0, textShadow:'0 5px 20px black'}}>
                  {USER_DATA.name}
                </h1>
                <p style={{fontSize:'1.5rem', color:'#818cf8', marginTop:'10px'}}>{USER_DATA.role}</p>
                <div style={{marginTop:'20px', opacity:0.8, animation:'bounce 2s infinite'}}>
                  <ChevronDown size={30} />
                  <p style={{fontSize:'12px'}}>SCROLL TO EXPLORE</p>
                </div>
              </div>
            </Html>
          </ScrollControls>

        </Suspense>
      </Canvas>
    </div>
  )