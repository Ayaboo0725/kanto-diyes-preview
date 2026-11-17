import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import gsap from 'gsap'
import * as T from './textures'

/**
 * "The Marinade over the Coals"
 * A charcoal bed with glowing cracks under a grill grate, embers and smoke
 * rising, and the aromatics of Bacolod inasal (calamansi, siling labuyo,
 * garlic, lemongrass, annatto seeds, peppercorns) suspended in the heat.
 */

const SNOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+10.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.5-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 105.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

type Floater = THREE.Object3D & {
  userData: {
    base: THREE.Vector3
    baseX: number
    spin: THREE.Vector3
    amp: number
    speed: number
    phase: number
    parallax: number
    appear: number
    scale: number
  }
}

export type SceneOptions = { reducedMotion: boolean; onFirstFrame?: () => void }

export class EmberScene {
  private container: HTMLElement
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private composer: EffectComposer | null = null
  private bloom: UnrealBloomPass | null = null
  private clock = new THREE.Clock()
  private raf = 0
  private active = false
  private low: boolean
  private reduced: boolean
  private onFirstFrame?: () => void
  private firstFrameDone = false

  private floaters: Floater[] = []
  private floatGroup = new THREE.Group()
  private coalUniforms = { uTime: { value: 0 }, uHeat: { value: 0.15 } }
  private emberMat!: THREE.ShaderMaterial
  private smoke: THREE.Sprite[] = []
  private lights: { light: THREE.PointLight; base: number; seed: number }[] = []
  private disposables: { dispose: () => void }[] = []

  private pointer = new THREE.Vector2()
  private pointerSmooth = new THREE.Vector2()
  private scroll = 0
  private scrollSmooth = 0
  private intro = { cam: 0, ignite: 0 }
  private layoutScale = 1
  private camStart = new THREE.Vector3(0, -0.4, 5.2)
  private camEnd = new THREE.Vector3(0, 0.9, 9.6)
  private lookStart = new THREE.Vector3(0, -1.5, 0)
  private lookEnd = new THREE.Vector3(0, 0.35, 0)
  private look = new THREE.Vector3()
  private resizeObs: ResizeObserver

  constructor(container: HTMLElement, opts: SceneOptions) {
    this.container = container
    this.reduced = opts.reducedMotion
    this.onFirstFrame = opts.onFirstFrame
    this.low =
      window.matchMedia('(max-width: 820px)').matches ||
      (navigator.hardwareConcurrency ?? 8) <= 4

    this.renderer = new THREE.WebGLRenderer({ antialias: !this.low, powerPreference: 'high-performance', alpha: false })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.low ? 1.5 : 2))
    this.renderer.setClearColor(0x0d0b09, 1)
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.domElement.setAttribute('aria-hidden', 'true')
    this.renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
    container.appendChild(this.renderer.domElement)

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60)
    this.scene.fog = new THREE.FogExp2(0x0d0b09, 0.042)

    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
    this.scene.environment = envRT.texture
    this.scene.environmentIntensity = 0.14
    this.disposables.push(envRT, pmrem)

    this.buildLights()
    this.buildCoals()
    this.buildGrate()
    this.buildLeaves()
    this.buildEmbers()
    this.buildSmoke()
    this.buildIngredients()
    this.scene.add(this.floatGroup)

    if (!this.low) {
      this.composer = new EffectComposer(this.renderer)
      this.composer.addPass(new RenderPass(this.scene, this.camera))
      this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.8, 0.55, 0.8)
      this.composer.addPass(this.bloom)
      this.composer.addPass(new OutputPass())
    }

    // Colour-managed background so the page black (#0d0b09) survives tone mapping.
    // Through the composer the background is tone-mapped by OutputPass (ACES crushes
    // darks), so it needs a lifted value; direct rendering clears without tone mapping.
    const bg = new THREE.Color(this.composer ? 0x201b17 : 0x0d0b09)
    this.scene.background = bg
    ;(this.scene.fog as THREE.FogExp2).color.set(this.composer ? 0x201b17 : 0x161210)

    if (this.reduced) {
      this.intro.cam = 1
      this.intro.ignite = 1
      this.floaters.forEach((f) => (f.userData.appear = 1))
    }

    this.resize()
    this.resizeObs = new ResizeObserver(() => this.resize())
    this.resizeObs.observe(container)
    window.addEventListener('pointermove', this.onPointer, { passive: true })
    document.addEventListener('visibilitychange', this.onVisibility)
  }

  /* ───────────────────────── builders ───────────────────────── */

  private buildLights() {
    this.scene.add(new THREE.HemisphereLight(0x33405e, 0x5a1d08, 0.22))
    const key = new THREE.DirectionalLight(0xffd6ae, 1.1)
    key.position.set(-4, 5, 6)
    this.scene.add(key)
    const rim = new THREE.DirectionalLight(0x86a2ff, 1.6)
    rim.position.set(3, 4, -6)
    this.scene.add(rim)
    const embers: [number, number, number, number, number][] = [
      [0, -1.55, 0.8, 0xff5a1f, 70],
      [-3.4, -1.45, -0.6, 0xff7a2a, 40],
      [3.4, -1.5, 0.2, 0xff6420, 40],
    ]
    embers.forEach(([x, y, z, c, i], k) => {
      const l = new THREE.PointLight(c, i, 16, 2)
      l.position.set(x, y, z)
      this.scene.add(l)
      this.lights.push({ light: l, base: i, seed: k * 13.7 })
    })
  }

  private buildCoals() {
    const r = T.rng(42)
    const variants = [0, 1, 2].map((s) => {
      const g = new THREE.IcosahedronGeometry(0.24, 2)
      const p = g.attributes.position as THREE.BufferAttribute
      const v = new THREE.Vector3()
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i)
        const n =
          Math.sin(v.x * 9 + s * 3.1) * Math.sin(v.y * 11 + s) * Math.sin(v.z * 8 + s * 1.7) * 0.5 +
          Math.sin(v.x * 23 + v.z * 17 + s) * 0.12
        v.multiplyScalar(1 + n * 0.55)
        v.y *= 0.62
        p.setXYZ(i, v.x, v.y, v.z)
      }
      g.computeVertexNormals()
      this.disposables.push(g)
      return g
    })
    const mat = new THREE.MeshStandardMaterial({ color: 0x1b1816, roughness: 0.96, metalness: 0, flatShading: true })
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.coalUniforms.uTime
      shader.uniforms.uHeat = this.coalUniforms.uHeat
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vCoal;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vCoal = position * 9.0;
           #ifdef USE_INSTANCING
             vCoal += instanceMatrix[3].xyz * 3.1;
           #endif`,
        )
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vCoal;\nuniform float uTime;\nuniform float uHeat;\n${SNOISE}`)
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float n1 = snoise(vCoal + vec3(0.0, uTime * 0.07, uTime * 0.03));
           float n2 = snoise(vCoal * 2.3 + 11.0);
           float zone = smoothstep(-0.35, 0.6, snoise(vCoal * 0.18 + vec3(uTime * 0.05)));
           float ridge = 1.0 - abs(n1);
           float crack = smoothstep(0.9, 0.995, ridge) * (0.55 + 0.45 * smoothstep(-0.2, 0.6, n2));
           float bed = smoothstep(0.35, 1.0, n2) * 0.18;
           float breathe = 0.72 + 0.28 * sin(uTime * 0.9 + vCoal.x * 0.4 + vCoal.z * 0.3);
           float heat = clamp((crack + bed) * zone * breathe, 0.0, 1.0) * uHeat;
           vec3 glow = mix(vec3(0.7, 0.07, 0.01), vec3(1.0, 0.5, 0.12), smoothstep(0.1, 0.8, heat));
           totalEmissiveRadiance += glow * heat * 5.0;
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32, 0.3, 0.28), smoothstep(0.55, 0.9, snoise(vCoal * 3.1)) * 0.6);`,
        )
    }
    this.disposables.push(mat)

    const count = this.low ? 46 : 90
    const per = Math.ceil(count / variants.length)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    variants.forEach((geo) => {
      const inst = new THREE.InstancedMesh(geo, mat, per)
      for (let i = 0; i < per; i++) {
        const x = (r() - 0.5) * 12
        const z = -3.6 + r() * 6
        const y = -2.05 + r() * 0.18
        e.set(r() * 6, r() * 6, r() * 6)
        q.setFromEuler(e)
        const s = 0.7 + r() * 0.9
        m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s * (0.8 + r() * 0.4), s))
        inst.setMatrixAt(i, m)
      }
      this.scene.add(inst)
    })

    const glowTex = T.radialGlow()
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.42, fog: false }),
    )
    glow.rotation.x = -Math.PI / 2
    glow.position.set(0, -2.15, -0.5)
    this.scene.add(glow)
    this.disposables.push(glowTex, glow.geometry, glow.material as THREE.Material)
  }

  private buildGrate() {
    const geo = new THREE.CylinderGeometry(0.028, 0.028, 13, 10)
    geo.rotateZ(Math.PI / 2)
    const mat = new THREE.MeshStandardMaterial({ color: 0x161311, metalness: 0.75, roughness: 0.55, emissive: 0x2a0800, emissiveIntensity: 0.35 })
    const n = 15
    const inst = new THREE.InstancedMesh(geo, mat, n)
    const m = new THREE.Matrix4()
    for (let i = 0; i < n; i++) {
      m.makeTranslation(0, -1.66, -3.6 + i * 0.4)
      inst.setMatrixAt(i, m)
    }
    this.scene.add(inst)
    this.disposables.push(geo, mat)
  }

  private buildLeaves() {
    const map = T.bananaLeaf()
    const mat = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.62, metalness: 0, envMapIntensity: 0.25, color: 0x6f7f66 })
    const mk = (w: number, h: number) => {
      const g = new THREE.PlaneGeometry(w, h, 24, 64)
      const p = g.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i)
        const y = p.getY(i)
        const u = x / (w / 2)
        const v = y / (h / 2)
        p.setZ(i, -u * u * 0.35 + Math.sin(v * 1.4) * 0.35 + Math.sin(u * 6 + v * 3) * 0.02)
      }
      g.computeVertexNormals()
      this.disposables.push(g)
      return g
    }
    const a = new THREE.Mesh(mk(2.4, 7.2), mat)
    a.position.set(7.6, 1.4, -7.5)
    a.rotation.set(-0.3, 0.45, -0.95)
    const b = new THREE.Mesh(mk(2.1, 6.4), mat)
    b.position.set(-7.4, 0.6, -7.2)
    b.rotation.set(-0.25, -0.45, 0.9)
    this.scene.add(a, b)
    this.disposables.push(map, mat)
  }

  private buildEmbers() {
    const count = this.low ? 200 : 560
    const r = T.rng(77)
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      seed.set([r(), r(), r(), r()], i * 4)
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 20)
    this.emberMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uHeat: { value: 0 },
        uSize: { value: this.low ? 11 : 13 },
        uPR: { value: this.renderer.getPixelRatio() },
        uLift: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime; uniform float uSize; uniform float uPR; uniform float uLift;
        varying float vLife; varying float vFlick;
        void main(){
          float H = 7.5;
          float speed = 0.35 + aSeed.x * 0.95 + uLift * 0.8;
          float life = fract(aSeed.y + uTime * speed / H);
          vec3 p;
          p.y = -1.7 + life * H;
          float sway = sin(uTime * (0.7 + aSeed.z * 1.6) + aSeed.w * 6.2831) * 0.45 * life;
          p.x = (aSeed.z - 0.5) * 12.0 + sway + sin(life * 5.0 + aSeed.x * 10.0) * 0.3;
          p.z = -3.4 + aSeed.w * 5.6 + cos(uTime * 0.6 + aSeed.y * 6.0) * 0.25 * life;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float s = uSize * (0.35 + aSeed.x * aSeed.x * 1.1) * (1.0 - life * 0.55);
          gl_PointSize = s * uPR * (8.0 / -mv.z);
          vLife = life;
          vFlick = 0.55 + 0.45 * sin(uTime * (7.0 + aSeed.z * 14.0) + aSeed.w * 30.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uHeat;
        varying float vLife; varying float vFlick;
        void main(){
          vec2 c = gl_PointCoord - 0.5;
          float d = length(c);
          float a = pow(smoothstep(0.5, 0.0, d), 2.4);
          vec3 hot = vec3(1.0, 0.86, 0.6);
          vec3 warm = vec3(1.0, 0.42, 0.09);
          vec3 cool = vec3(0.55, 0.07, 0.02);
          vec3 col = mix(hot, warm, smoothstep(0.0, 0.35, vLife));
          col = mix(col, cool, smoothstep(0.45, 1.0, vLife));
          float fade = smoothstep(0.0, 0.06, vLife) * (1.0 - smoothstep(0.65, 1.0, vLife));
          gl_FragColor = vec4(col * (0.6 + vFlick) * 1.7, a * fade * uHeat);
        }`,
    })
    const pts = new THREE.Points(geo, this.emberMat)
    pts.frustumCulled = false
    this.scene.add(pts)
    this.disposables.push(geo, this.emberMat)
  }

  private buildSmoke() {
    const map = T.smokePuff()
    const r = T.rng(5)
    const n = this.low ? 6 : 10
    for (let i = 0; i < n; i++) {
      const mat = new THREE.SpriteMaterial({ map, color: 0x6b5a4a, transparent: true, depthWrite: false, opacity: 0, fog: true })
      const s = new THREE.Sprite(mat)
      s.userData = { life: r(), x: (r() - 0.5) * 9, z: -3 + r() * 3.5, speed: 0.03 + r() * 0.035, rot: (r() - 0.5) * 0.3, max: 0.025 + r() * 0.045 }
      this.smoke.push(s)
      this.scene.add(s)
      this.disposables.push(mat)
    }
    this.disposables.push(map)
  }

  private addFloater(obj: THREE.Object3D, x: number, y: number, z: number, scale: number, seed: number) {
    const r = T.rng(seed)
    const f = obj as Floater
    f.userData = {
      base: new THREE.Vector3(x, y, z),
      baseX: x,
      spin: new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.5) * 0.6, (r() - 0.5) * 0.4),
      amp: 0.08 + r() * 0.14,
      speed: 0.4 + r() * 0.5,
      phase: r() * Math.PI * 2,
      parallax: 0.25 + (z + 3) * 0.12,
      appear: 0,
      scale,
    }
    f.rotation.set(r() * 6, r() * 6, r() * 6)
    f.position.set(x, y, z)
    f.scale.setScalar(0.0001)
    this.floatGroup.add(f)
    this.floaters.push(f)
  }

  private buildIngredients() {
    const peel = T.calamansiPeel()
    const flesh = T.calamansiFlesh()
    const garlicMap = T.garlicSkin()
    const lg = T.lemongrass()
    this.disposables.push(peel.map, peel.bump, flesh, garlicMap, lg.side, lg.cap)

    const peelMat = new THREE.MeshPhysicalMaterial({ map: peel.map, bumpMap: peel.bump, bumpScale: 1.2, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35 })
    const fleshMat = new THREE.MeshPhysicalMaterial({
      map: flesh,
      emissiveMap: flesh,
      emissive: new THREE.Color(0xff8a20),
      emissiveIntensity: 0.18,
      roughness: 0.28,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    })
    const chiliMat = new THREE.MeshPhysicalMaterial({ color: 0xb8120a, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.4, sheenColor: new THREE.Color(0xff5030) })
    const chiliInner = new THREE.MeshStandardMaterial({ color: 0xe9c79a, roughness: 0.6 })
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x4d6b22, roughness: 0.6 })
    const garlicMat = new THREE.MeshPhysicalMaterial({ map: garlicMap, roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), clearcoat: 0.25 })
    const lgSide = new THREE.MeshStandardMaterial({ map: lg.side, roughness: 0.55 })
    const lgCap = new THREE.MeshStandardMaterial({ map: lg.cap, roughness: 0.65 })
    const annattoMat = new THREE.MeshPhysicalMaterial({ color: 0xa8210c, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 })
    const pepperMat = new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.85, bumpMap: peel.bump, bumpScale: 3 })
    this.disposables.push(peelMat, fleshMat, chiliMat, chiliInner, stemMat, garlicMat, lgSide, lgCap, annattoMat, pepperMat)

    // geometries
    const R = 0.34
    const hemi = new THREE.SphereGeometry(R, 56, 28, 0, Math.PI * 2, 0, Math.PI / 2)
    const cap = new THREE.CircleGeometry(R * 0.995, 64)
    cap.rotateX(Math.PI / 2)
    const sphere = new THREE.SphereGeometry(R * 0.86, 48, 32)
    sphere.scale(1, 0.92, 1)
    const nub = new THREE.CylinderGeometry(0.02, 0.028, 0.05, 8)

    const ringShape = new THREE.Shape()
    const holes = new THREE.Path()
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2
      const wob = 1 + Math.sin(a * 5) * 0.04
      const x = Math.cos(a) * 0.13 * wob
      const y = Math.sin(a) * 0.12 * wob
      if (i === 0) ringShape.moveTo(x, y)
      else ringShape.lineTo(x, y)
      const hx = Math.cos(a) * 0.092 * wob
      const hy = Math.sin(a) * 0.082 * wob
      if (i === 0) holes.moveTo(hx, hy)
      else holes.lineTo(hx, hy)
    }
    ringShape.holes.push(holes)
    const ring = new THREE.ExtrudeGeometry(ringShape, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.007, bevelSegments: 2, curveSegments: 48 })
    ring.center()
    const seedGeo = new THREE.SphereGeometry(0.022, 10, 8)
    seedGeo.scale(1, 0.45, 0.8)

    const chiliPts: THREE.Vector2[] = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      const rr = t < 0.92 ? 0.072 * Math.pow(Math.sin((t / 0.92) * Math.PI * 0.5), 0.75) : 0.072 * Math.cos(((t - 0.92) / 0.08) * Math.PI * 0.42)
      chiliPts.push(new THREE.Vector2(Math.max(rr, 0.002), t * 1.05))
    }
    const chili = new THREE.LatheGeometry(chiliPts, 28)
    {
      const p = chili.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i)
        p.setX(i, p.getX(i) + 0.28 * Math.pow(1 - y / 1.05, 2))
      }
      chili.computeVertexNormals()
      chili.translate(0, -0.52, 0)
    }
    const stem = new THREE.CylinderGeometry(0.014, 0.02, 0.2, 8)
    stem.translate(0, 0.62, 0)
    const calyx = new THREE.SphereGeometry(0.06, 16, 10)
    calyx.scale(1, 0.5, 1)
    calyx.translate(0, 0.52, 0)

    const garlicPts: THREE.Vector2[] = []
    for (let i = 0; i <= 26; i++) {
      const t = i / 26
      garlicPts.push(new THREE.Vector2(Math.max(0.002, 0.13 * Math.pow(Math.sin(Math.PI * t), 0.85) * (1 - 0.42 * t)), t * 0.46))
    }
    const garlic = new THREE.LatheGeometry(garlicPts, 32)
    {
      const p = garlic.attributes.position as THREE.BufferAttribute
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i)
        const y = p.getY(i)
        if (x < 0) x *= 0.45
        p.setX(i, x + 0.09 * Math.pow((y - 0.23) / 0.23, 2) - 0.04)
        p.setZ(i, p.getZ(i) * 0.82)
      }
      garlic.computeVertexNormals()
      garlic.translate(0, -0.23, 0)
    }
    const stalk = new THREE.CylinderGeometry(0.062, 0.074, 1.5, 32)
    const peppercorn = new THREE.IcosahedronGeometry(0.034, 2)
    const annatto = new THREE.IcosahedronGeometry(0.036, 0)
    this.disposables.push(hemi, cap, sphere, nub, ring, seedGeo, chili, stem, calyx, garlic, stalk, peppercorn, annatto)

    const halfCalamansi = () => {
      const g = new THREE.Group()
      g.add(new THREE.Mesh(hemi, peelMat), new THREE.Mesh(cap, fleshMat))
      return g
    }
    const wholeCalamansi = () => {
      const g = new THREE.Group()
      const n = new THREE.Mesh(nub, stemMat)
      n.position.y = R * 0.8
      g.add(new THREE.Mesh(sphere, peelMat), n)
      return g
    }
    const chiliRing = (seed: number) => {
      const r = T.rng(seed)
      const g = new THREE.Group()
      g.add(new THREE.Mesh(ring, chiliMat))
      for (let i = 0; i < 4 + Math.floor(r() * 3); i++) {
        const s = new THREE.Mesh(seedGeo, chiliInner)
        const a = r() * Math.PI * 2
        s.position.set(Math.cos(a) * 0.04, Math.sin(a) * 0.035, (r() - 0.5) * 0.02)
        s.rotation.set(r() * 3, r() * 3, a)
        g.add(s)
      }
      return g
    }
    const wholeChili = () => {
      const g = new THREE.Group()
      g.add(new THREE.Mesh(chili, chiliMat), new THREE.Mesh(stem, stemMat), new THREE.Mesh(calyx, stemMat))
      return g
    }
    const garlicClove = () => new THREE.Mesh(garlic, garlicMat)
    const lemongrassStalk = () => new THREE.Mesh(stalk, [lgSide, lgCap, lgCap])
    const cluster = (geo: THREE.BufferGeometry, mat: THREE.Material, n: number, spread: number, seed: number) => {
      const r = T.rng(seed)
      const inst = new THREE.InstancedMesh(geo, mat, n)
      const m = new THREE.Matrix4()
      const q = new THREE.Quaternion()
      for (let i = 0; i < n; i++) {
        q.setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6))
        const s = 0.7 + r() * 0.6
        m.compose(new THREE.Vector3((r() - 0.5) * spread, (r() - 0.5) * spread * 0.6, (r() - 0.5) * spread * 0.6), q, new THREE.Vector3(s, s * (0.7 + r() * 0.4), s * (0.8 + r() * 0.3)))
        inst.setMatrixAt(i, m)
      }
      return inst
    }

    let seed = 100
    const add = (o: THREE.Object3D, x: number, y: number, z: number, s: number) => this.addFloater(o, x, y, z, s, seed++)

    add(halfCalamansi(), -3.9, 1.65, 0.7, 1.2)
    add(halfCalamansi(), 3.7, -0.45, 1.5, 1.05)
    add(halfCalamansi(), 1.4, 2.95, -2.6, 0.85)
    add(wholeCalamansi(), 4.4, 2.0, -1.1, 0.95)
    add(wholeCalamansi(), -2.8, -1.0, 2.1, 0.8)
    add(wholeCalamansi(), -1.2, 3.2, -3.4, 0.8)

    const rings: [number, number, number][] = [
      [-1.95, 2.5, 0.45], [1.95, 2.35, -0.35], [4.7, 0.65, -0.55], [-4.7, 0.05, -0.35],
      [0.35, -1.2, 2.45], [-0.85, 3.05, -1.4], [2.95, -1.25, 2.25], [-3.2, 2.9, -1.0],
    ]
    rings.forEach(([x, y, z]) => add(chiliRing(seed * 3), x, y, z, 1.25))
    add(wholeChili(), -4.5, -0.85, 0.3, 1.25)
    add(wholeChili(), 3.3, 3.0, -2.1, 1.1)
    add(garlicClove(), 2.35, -1.0, 1.85, 1.15)
    add(garlicClove(), -1.45, -1.25, 1.65, 1.0)
    add(garlicClove(), 5.0, -0.9, 0.25, 1.05)
    add(lemongrassStalk(), -3.2, 2.95, -2.1, 1.0)
    add(lemongrassStalk(), 4.0, 3.2, -3.1, 0.95)

    const clusters: [number, number, number, 'a' | 'p'][] = [
      [1.0, -0.95, 1.3, 'a'], [-2.4, 1.0, 1.2, 'a'], [3.0, 1.1, 0.9, 'a'], [-0.5, 2.8, -0.6, 'a'],
      [-3.6, -0.3, 1.4, 'p'], [2.2, 2.6, 0.4, 'p'], [0.0, -1.4, 0.6, 'p'],
    ]
    clusters.forEach(([x, y, z, k]) =>
      add(k === 'a' ? cluster(annatto, annattoMat, 9, 0.55, seed * 5) : cluster(peppercorn, pepperMat, 7, 0.6, seed * 7), x, y, z, 1),
    )
  }

  /* ───────────────────────── runtime ───────────────────────── */

  private onPointer = (e: PointerEvent) => {
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1))
  }

  private onVisibility = () => {
    if (document.hidden) this.stopLoop()
    else if (this.active) this.startLoop()
  }

  private resize() {
    const w = this.container.clientWidth || window.innerWidth
    const h = this.container.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.composer?.setSize(w, h)
    this.bloom?.resolution.set(w / 2, h / 2)
    const aspect = w / h
    this.camera.aspect = aspect
    // Portrait screens: pull back and compress the composition horizontally
    this.camera.fov = aspect < 0.8 ? 46 : aspect < 1.2 ? 40 : 35
    this.camera.updateProjectionMatrix()
    this.layoutScale = THREE.MathUtils.clamp(aspect / 1.75, 0.42, 1.05)
    this.floaters.forEach((f) => (f.userData.base.x = f.userData.baseX * this.layoutScale))
    if (!this.active) this.renderFrame(0)
  }

  playIntro() {
    if (this.reduced) return
    const tl = gsap.timeline()
    tl.to(this.intro, { ignite: 1, duration: 2.4, ease: 'power2.inOut' }, 0)
    tl.to(this.intro, { cam: 1, duration: 3.4, ease: 'power3.inOut' }, 0.1)
    const sorted = [...this.floaters].sort((a, b) => b.userData.base.z - a.userData.base.z)
    tl.to(
      sorted.map((f) => f.userData),
      { appear: 1, duration: 1.6, ease: 'back.out(1.6)', stagger: { each: 0.035, from: 'random' } },
      0.9,
    )
  }

  setScroll(p: number) {
    this.scroll = THREE.MathUtils.clamp(p, 0, 1)
  }

  setActive(on: boolean) {
    this.active = on
    if (on && !document.hidden) this.startLoop()
    else this.stopLoop()
  }

  private startLoop() {
    if (this.raf) return
    this.clock.getDelta()
    const tick = () => {
      this.raf = requestAnimationFrame(tick)
      this.renderFrame(Math.min(this.clock.getDelta(), 0.05))
    }
    this.raf = requestAnimationFrame(tick)
  }

  private stopLoop() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private elapsed = 0

  private renderFrame(dt: number) {
    const speed = this.reduced ? 0.25 : 1
    this.elapsed += dt * speed
    const t = this.elapsed
    const ig = this.intro.ignite

    this.pointerSmooth.lerp(this.reduced ? new THREE.Vector2() : this.pointer, 1 - Math.pow(0.04, dt))
    this.scrollSmooth += (this.scroll - this.scrollSmooth) * (1 - Math.pow(0.02, dt))
    const sp = this.reduced ? 0 : this.scrollSmooth

    // coals + embers
    this.coalUniforms.uTime.value = t
    this.coalUniforms.uHeat.value = 0.12 + ig * 0.88 + sp * 0.3
    this.emberMat.uniforms.uTime.value = t
    this.emberMat.uniforms.uHeat.value = ig * (1 - sp * 0.4)
    this.emberMat.uniforms.uLift.value = sp

    this.lights.forEach(({ light, base, seed }) => {
      const flick = 0.82 + Math.sin(t * 7.3 + seed) * 0.06 + Math.sin(t * 13.1 + seed * 2) * 0.05 + Math.sin(t * 2.1 + seed) * 0.07
      light.intensity = base * (0.08 + ig * 0.92) * flick
    })

    // smoke
    this.smoke.forEach((s) => {
      const u = s.userData
      u.life = (u.life + dt * speed * u.speed) % 1
      const L = u.life
      s.position.set(u.x * this.layoutScale + Math.sin(L * 3 + u.x) * 0.6, -1.4 + L * 6.2, u.z)
      s.scale.setScalar(2.2 + L * 5)
      const mat = s.material as THREE.SpriteMaterial
      mat.opacity = Math.sin(Math.PI * L) * (1 - L * 0.6) * u.max * ig * (1 + sp * 1.2)
      mat.rotation += u.rot * dt * speed
    })

    // floating aromatics
    const px = this.pointerSmooth.x
    const py = this.pointerSmooth.y
    this.floaters.forEach((f) => {
      const u = f.userData
      const k = Math.sin(t * u.speed + u.phase)
      const spread = 1 + sp * 0.9
      f.position.set(
        u.base.x * spread + px * u.parallax * 0.35,
        u.base.y + k * u.amp + sp * (u.base.y > 0.8 ? 1.4 : -0.6) + (1 - u.appear) * -0.6 + py * u.parallax * 0.18,
        u.base.z + sp * 1.2,
      )
      f.rotation.x += u.spin.x * dt * speed
      f.rotation.y += u.spin.y * dt * speed
      f.rotation.z += u.spin.z * dt * speed
      f.scale.setScalar(Math.max(0.0001, u.scale * u.appear))
    })
    this.floatGroup.rotation.y = px * 0.06 + sp * 0.25
    this.floatGroup.rotation.x = -py * 0.03

    // camera
    const c = this.intro.cam
    this.camera.position.lerpVectors(this.camStart, this.camEnd, c)
    this.camera.position.x += px * 0.55
    this.camera.position.y += py * 0.28 + sp * 1.6
    this.camera.position.z -= sp * 3.4
    this.look.lerpVectors(this.lookStart, this.lookEnd, c)
    this.look.y += sp * 1.2
    this.camera.lookAt(this.look)

    if (this.composer) this.composer.render(dt)
    else this.renderer.render(this.scene, this.camera)

    if (!this.firstFrameDone) {
      this.firstFrameDone = true
      this.onFirstFrame?.()
    }
  }

  dispose() {
    this.stopLoop()
    this.resizeObs.disconnect()
    window.removeEventListener('pointermove', this.onPointer)
    document.removeEventListener('visibilitychange', this.onVisibility)
    gsap.killTweensOf(this.intro)
    gsap.killTweensOf(this.floaters.map((f) => f.userData))
    this.disposables.forEach((d) => d.dispose())
    this.composer?.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}
