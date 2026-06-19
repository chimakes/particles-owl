import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import particlesVertexShader from './shaders/particles/vertex.glsl'
import particlesFragmentShader from './shaders/particles/fragment.glsl'
import GUI from 'lil-gui'

/**
 * Base
 */
const gui = new GUI()

const canvas = document.querySelector('canvas.webgl')

const scene = new THREE.Scene()

const textureLoader = new THREE.TextureLoader()

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight,
    pixelRatio: Math.min(window.devicePixelRatio, 2)
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    sizes.pixelRatio = Math.min(window.devicePixelRatio, 2)

    // Materials
    particlesMaterial.uniforms.uResolution.value.set(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(sizes.pixelRatio)
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(35, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0, 0, 18)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setClearColor('#181818')
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(sizes.pixelRatio)

/**
 * Particles
 */
const particlesGeometry = new THREE.PlaneGeometry(10, 10, 64, 64)

const particlesMaterial = new THREE.ShaderMaterial({
    vertexShader: particlesVertexShader,
    fragmentShader: particlesFragmentShader,
    uniforms:
    {
        uResolution: new THREE.Uniform(new THREE.Vector2(sizes.width * sizes.pixelRatio, sizes.height * sizes.pixelRatio)),
        uPictureTexture: new THREE.Uniform(textureLoader.load('./owl.png')),
        uTime: new THREE.Uniform(0)
    },
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    depthWrite: false
})
const particles = new THREE.Points(particlesGeometry, particlesMaterial)
scene.add(particles)

const count = particlesGeometry.attributes.position.count
const colors = new Float32Array(count * 3)

const palettes = {
    cottonCandy: {
        colorA: '#6C63FF',
        colorB: '#00C2FF',
        colorC: '#FF7AB6'
    },
    sunset: {
        colorA: '#FF6B35',
        colorB: '#F7B801',
        colorC: '#D7263D'
    },
    deepOcean: {
        colorA: '#03045E',
        colorB: '#0077B6',
        colorC: '#00B4D8'
    },
    neon: {
        colorA: '#FF5D8F',
        colorB: '#9B5DE5',
        colorC: '#00BBF9'
    }
}

function applyPalette(paletteName)
{
    const palette = palettes[paletteName]

    const colorA = new THREE.Color(palette.colorA)
    const colorB = new THREE.Color(palette.colorB)
    const colorC = new THREE.Color(palette.colorC)

    for (let i = 0; i < count; i++) {
        const i3 = i * 3

        const mixAmount = Math.random()

        let mixedColor

        if (mixAmount < 0.5) {
            // colorA -> colorB
            mixedColor = colorA.clone().lerp(colorB, mixAmount * 2.0)
        }
        else {
            // colorB -> colorC
            mixedColor = colorB.clone().lerp(colorC, (mixAmount - 0.5) * 2.0)
        }

        const brightness = 0.2

        colors[i3 + 0] = mixedColor.r * brightness
        colors[i3 + 1] = mixedColor.g * brightness
        colors[i3 + 2] = mixedColor.b * brightness
    }
    particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    particlesGeometry.attributes.color.needsUpdate = true
}

applyPalette('cottonCandy')


const debugObject = {
    palette: 'cottonCandy'
}

gui
    .add(debugObject, 'palette', [
        'cottonCandy',
        'sunset',
        'deepOcean',
        'neon'
    ])
    .name('Palette')
    .onChange((value) => {
        applyPalette(value)
    })


/**
 * Animate
 */
const clock = new THREE.Clock()
const tick = () =>
{
    const elapsedTime = clock.getElapsedTime()
    particlesMaterial.uniforms.uTime.value = elapsedTime

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()