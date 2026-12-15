import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FLAVOURS, LABEL_SHEET_URL } from './constants';

export interface CartonSceneController {
  canvas: HTMLCanvasElement;
  size: number;
  margin: number;
  camera: THREE.PerspectiveCamera;
  group: THREE.Group;
  groupMouse: THREE.Group;
  carton: THREE.Group;
  openState: { p: number };
  setFlavourTextures: (index: number) => void;
  redrawSideTextures: () => void;
  getSpoutScreenPos: () => { x: number; y: number };
  render: () => void;
  dispose: () => void;
}

const _projVec = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createSideTexture(
  flavourIdx: number,
  maxAniso: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 620;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f6f8fb';
    ctx.fillRect(0, 0, 256, 620);

    ctx.fillStyle = FLAVOURS[flavourIdx].sideBand;
    ctx.fillRect(0, 620 * 0.358, 256, 620 * 0.079);

    ctx.fillStyle = '#1E2A3A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 30px "Baloo 2", sans-serif';
    ctx.fillText('OAT MILK', 128, 620 * 0.41 - 2);

    ctx.font = '400 20px "Inter Tight", sans-serif';
    ctx.fillText('Shake well · 1 L', 128, 560);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createStrawTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 64, 512);

    ctx.fillStyle = '#5B93BA';
    for (let y = -64; y < 576; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(64, y + 64);
      ctx.lineTo(64, y + 90);
      ctx.lineTo(0, y + 26);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

function createGableRoofGeometry(yb: number, yt: number): THREE.BufferGeometry {
  const hw = 7;
  const hd = 7;
  const positions = new Float32Array([
    // Front slope (+Z)
    -hw, yb, hd,
    hw, yb, hd,
    hw, yt, 0,
    -hw, yb, hd,
    hw, yt, 0,
    -hw, yt, 0,
    // Back slope (-Z)
    hw, yb, -hd,
    -hw, yb, -hd,
    -hw, yt, 0,
    hw, yb, -hd,
    -hw, yt, 0,
    hw, yt, 0,
    // Right gable (+X)
    hw, yb, hd,
    hw, yb, -hd,
    hw, yt, 0,
    // Left gable (-X)
    -hw, yb, -hd,
    -hw, yb, hd,
    -hw, yt, 0,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export function initCartonScene(container: HTMLElement): CartonSceneController {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const size = W >= 650 ? Math.min(900, Math.max(650, W / 2)) : 0.9 * W;
  const margin = (H - size) / 2;

  const isSoftwareGl = detectSoftwareWebGL();
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size, size);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const canvas = renderer.domElement;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  container.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 1, 200);
  camera.position.z = W < 650 ? 70 : 84;
  if (W < 650) {
    camera.position.y = 0.6;
  }

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(envScene, 0.04);
  scene.environment = envTarget.texture;
  envScene.dispose();
  pmremGenerator.dispose();

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
  dirLight.position.set(-30, 40, 60);
  scene.add(dirLight);

  const group = new THREE.Group();
  const groupMouse = new THREE.Group();
  const carton = new THREE.Group();
  groupMouse.add(carton);
  group.add(groupMouse);
  scene.add(group);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xf6f8fb,
    roughness: 0.62,
    metalness: 0,
    envMapIntensity: 0.9,
  });

  // Label textures (4 panels across one 3840x2160 sheet)
  const rx = 0.25 * (14 / 34) / (960 / 2160);
  const labelTextures: THREE.Texture[] = FLAVOURS.map((_, i) => {
    const tex = new THREE.Texture();
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    tex.repeat.set(rx, 0.94);
    tex.offset.set(i * 0.25 + (0.25 - rx) / 2, 0);
    return tex;
  });

  const frontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: labelTextures[0],
    roughness: 0.58,
    metalness: 0,
    envMapIntensity: 0.9,
  });

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  loader.load(
    LABEL_SHEET_URL,
    (loaded) => {
      labelTextures.forEach((t) => {
        t.image = loaded.image;
        t.needsUpdate = true;
      });
      frontMat.needsUpdate = true;
      renderer.render(scene, camera);
    },
    undefined,
    () => {
      // Fallback safely if network blocks image
    }
  );

  // Side textures
  const sideTextures = FLAVOURS.map((_, i) => createSideTexture(i, maxAniso));
  const sideMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: sideTextures[0],
    roughness: 0.62,
    metalness: 0,
    envMapIntensity: 0.9,
  });

  // Body (14 x 34 x 14, centered at y = -4, bottom at -21, top at yb = 13)
  const BW = 14;
  const BH = 34;
  const RH = 6.4;
  const yb = 13;
  const yt = yb + RH; // 19.4

  const bodyGeo = new THREE.BoxGeometry(BW, BH, BW);
  const bodyMesh = new THREE.Mesh(bodyGeo, [
    sideMat,
    sideMat,
    paperMat,
    paperMat,
    frontMat,
    frontMat,
  ]);
  bodyMesh.position.y = -4;
  carton.add(bodyMesh);

  // Gable roof
  const roofGeo = createGableRoofGeometry(yb, yt);
  const roofMesh = new THREE.Mesh(roofGeo, paperMat);
  carton.add(roofMesh);

  // Top fin
  const finGeo = new THREE.BoxGeometry(14.2, 2.2, 0.7);
  const finMesh = new THREE.Mesh(finGeo, paperMat);
  finMesh.position.y = yt + 1;
  carton.add(finMesh);

  // Front-slope normal
  const slopeNormal = new THREE.Vector3(0, 7, 6.4).normalize();
  const slopeQuat = new THREE.Quaternion().setFromUnitVectors(_upVec, slopeNormal);

  // Cap pivot
  const capPivot = new THREE.Group();
  capPivot.position.set(0, yb + RH * 0.45, 3.85);
  capPivot.quaternion.copy(slopeQuat);
  carton.add(capPivot);

  const capGeo = new THREE.CylinderGeometry(2.5, 2.6, 2.4, 40);
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xf2f4f7,
    roughness: 0.45,
    metalness: 0,
    transparent: true,
    opacity: 1,
  });
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = 1.2;
  capPivot.add(capMesh);

  const ringGeo = new THREE.CylinderGeometry(2.9, 2.9, 0.5, 40);
  const ringMesh = new THREE.Mesh(ringGeo, paperMat);
  ringMesh.position.y = 0.2;
  capPivot.add(ringMesh);

  // Straw pivot
  const strawPivot = new THREE.Group();
  strawPivot.position.set(0, yb + RH * 0.45, 3.85);
  strawPivot.quaternion.copy(slopeQuat);
  carton.add(strawPivot);

  const strawTiltGroup = new THREE.Group();
  strawTiltGroup.rotation.z = -0.32;
  strawTiltGroup.scale.y = 0.001;
  strawTiltGroup.visible = false;
  strawPivot.add(strawTiltGroup);

  const strawTexture = createStrawTexture(maxAniso);
  const strawGeo = new THREE.CylinderGeometry(0.62, 0.62, 18, 24);
  const strawMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: strawTexture,
    roughness: 0.35,
    metalness: 0,
    envMapIntensity: 0.9,
  });
  const strawMesh = new THREE.Mesh(strawGeo, strawMat);
  strawMesh.position.y = 6;
  strawTiltGroup.add(strawMesh);

  const openState = { p: 0 };

  const syncOpenState = () => {
    const p = openState.p;
    capMesh.position.y = 1.2 + 9 * p;
    capMesh.rotation.y = 1.2 * Math.PI * p;
    const op = Math.max(0, Math.min(1, 1 - 1.6 * p));
    capMat.opacity = op;
    capMesh.visible = op >= 0.01;
    strawTiltGroup.visible = p > 0.02;
    strawTiltGroup.scale.y = Math.max(0.001, p);
  };

  let activeFlavourIdx = 0;

  const setFlavourTextures = (index: number) => {
    const idx = ((index % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length;
    activeFlavourIdx = idx;
    frontMat.map = labelTextures[idx];
    frontMat.needsUpdate = true;
    sideMat.map = sideTextures[idx];
    sideMat.needsUpdate = true;
  };

  const redrawSideTextures = () => {
    for (let i = 0; i < FLAVOURS.length; i++) {
      const oldTex = sideTextures[i];
      const freshTex = createSideTexture(i, maxAniso);
      sideTextures[i] = freshTex;
      if (i === activeFlavourIdx) {
        sideMat.map = freshTex;
        sideMat.needsUpdate = true;
      }
      oldTex.dispose();
    }
    renderer.render(scene, camera);
  };

  const getSpoutScreenPos = () => {
    scene.updateMatrixWorld(true);
    _projVec.set(0, 4, 0);
    capPivot.localToWorld(_projVec);
    _projVec.project(camera);
    const canvasX = (_projVec.x * 0.5 + 0.5) * size;
    const canvasY = (-_projVec.y * 0.5 + 0.5) * size;
    return {
      x: canvasX,
      y: margin + canvasY,
    };
  };

  const render = () => {
    syncOpenState();
    renderer.render(scene, camera);
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);

  const dispose = () => {
    canvas.removeEventListener('webglcontextlost', onContextLost);
    bodyGeo.dispose();
    roofGeo.dispose();
    finGeo.dispose();
    capGeo.dispose();
    ringGeo.dispose();
    strawGeo.dispose();
    paperMat.dispose();
    frontMat.dispose();
    sideMat.dispose();
    capMat.dispose();
    strawMat.dispose();
    strawTexture.dispose();
    labelTextures.forEach((t) => t.dispose());
    sideTextures.forEach((t) => t.dispose());
    envTarget.dispose();
    renderer.dispose();
    if (canvas.parentNode === container) {
      container.removeChild(canvas);
    }
  };

  return {
    canvas,
    size,
    margin,
    camera,
    group,
    groupMouse,
    carton,
    openState,
    setFlavourTextures,
    redrawSideTextures,
    getSpoutScreenPos,
    render,
    dispose,
  };
}
