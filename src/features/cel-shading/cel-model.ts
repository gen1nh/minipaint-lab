import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import type { Region, RegionPalettes } from './artwork-colors';

function regionFor(name: string): Region | undefined {
  if (/hair/i.test(name)) return 'hair';
  if (/skin|^body_bake$|^robo_face$/i.test(name)) return 'body';
  if (/cloth|huku|metal|plastic/i.test(name)) return 'clothes';
}

function toon() {
  return new THREE.ShaderMaterial({
    uniforms: {
      tones: { value: Array.from({ length: 5 }, () => new THREE.Color()) },
      light: { value: new THREE.Vector3() },
    },
    vertexShader: `
      #include <common>
      #include <skinning_pars_vertex>
      varying vec3 surfaceNormal;
      void main() {
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <defaultnormal_vertex>
        surfaceNormal = transformedNormal;
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
      }
    `,
    fragmentShader: `
      varying vec3 surfaceNormal;
      uniform vec3 light;
      uniform vec3 tones[5];
      void main() {
        float shade = dot(normalize(surfaceNormal), light);
        vec3 color = shade < -0.35 ? tones[0] : shade < 0.05 ? tones[1]
          : shade < 0.48 ? tones[2] : shade < 0.78 ? tones[3] : tones[4];
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

function creature() {
  const model = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({
    color: '#639571',
    name: 'skin',
  });
  const horn = new THREE.MeshStandardMaterial({
    color: '#dad2ba',
    name: 'hair',
  });
  const armor = new THREE.MeshStandardMaterial({
    color: '#657486',
    name: 'metal',
  });
  const eyes = new THREE.MeshStandardMaterial({ color: '#10141c' });
  function sphere(
    x: number,
    y: number,
    z: number,
    scale: [number, number, number],
    material: THREE.Material,
  ) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
    mesh.scale.set(...scale);
    mesh.position.set(x, y, z);
    model.add(mesh);
  }
  sphere(0, 0.47, 0, [0.57, 0.35, 0.27], armor);
  sphere(0, 0.85, 0, [0.21, 0.25, 0.18], skin);
  sphere(0, 1.16, 0, [0.4, 0.37, 0.32], skin);
  sphere(0, 1.02, 0.235, [0.27, 0.15, 0.16], skin);
  for (const side of [-1, 1]) {
    sphere(side * 0.46, 0.57, 0, [0.28, 0.26, 0.29], armor);
    sphere(side * 0.15, 1.23, 0.29, [0.079, 0.047, 0.038], eyes);
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 24), horn);
    spike.position.set(side * 0.34, 1.43, 0.04);
    spike.rotation.z = -side * 0.42;
    model.add(spike);
    const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.19, 20), horn);
    tusk.position.set(side * 0.19, 0.98, 0.34);
    model.add(tusk);
  }
  return model;
}

export function mountCelModel(
  host: HTMLElement,
  source: string,
  read: () => { palettes: RegionPalettes; angle: number },
  updateStatus: (status: 'loading' | 'ready' | 'error') => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x71798b, 2.3));
  const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 40);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  const viewLight = new THREE.Vector3();
  const replacements = new Map<Region, THREE.ShaderMaterial>();
  const painted: Array<{
    mesh: THREE.Mesh;
    original: THREE.Material[];
    bands: Array<THREE.ShaderMaterial | undefined>;
    multiple: boolean;
  }> = [];
  let stopped = false;
  let needsRender = true;
  controls.addEventListener('change', () => {
    needsRender = true;
  });
  let model: THREE.Object3D | undefined;
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    needsRender = true;
  });
  resize.observe(host);

  function attach(next: THREE.Object3D) {
    if (stopped) {
      VRMUtils.deepDispose(next);
      return;
    }
    model = next;
    next.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(next);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const extent = Math.max(size.y, size.x, size.z, 0.1);
    controls.target.copy(center);
    camera.position.set(
      center.x,
      center.y + extent * 0.05,
      center.z + extent * 2.1,
    );
    controls.update();
    next.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const multiple = Array.isArray(object.material);
      const original = multiple
        ? (object.material as THREE.Material[])
        : [object.material as THREE.Material];
      const bands = original.map((material) => {
        const region = regionFor(material.name);
        if (!region) return;
        let shader = replacements.get(region);
        if (!shader) {
          shader = toon();
          replacements.set(region, shader);
        }
        return shader;
      });
      if (bands.some(Boolean))
        painted.push({ mesh: object, original, bands, multiple });
    });
    previousPalettes = undefined;
    needsRender = true;
    scene.add(next);
    updateStatus('ready');
  }

  let previousPalettes: RegionPalettes | undefined;
  let previousAngle: number | undefined;
  renderer.setAnimationLoop(() => {
    const { palettes, angle } = read();
    if (
      !needsRender &&
      angle === previousAngle &&
      palettes === previousPalettes
    )
      return;
    needsRender = false;
    previousAngle = angle;
    camera.updateMatrixWorld();
    const radians = THREE.MathUtils.degToRad(angle);
    viewLight
      .set(Math.sin(radians), 0.68, Math.cos(radians))
      .transformDirection(camera.matrixWorldInverse);
    for (const [region, material] of replacements) {
      const colors = palettes[region];
      material.uniforms.light!.value.copy(viewLight);
      if (colors && previousPalettes !== palettes) {
        const tones = material.uniforms.tones!.value as THREE.Color[];
        tones.forEach((tone, index) => tone.set(colors[index] ?? '#808080'));
      }
    }
    if (previousPalettes !== palettes) {
      for (const { mesh, original, bands, multiple } of painted) {
        const materials = original.map((value, index) => {
          const band = bands[index];
          return band &&
            [...replacements].some(
              ([region, shader]) => shader === band && palettes[region],
            )
            ? band
            : value;
        });
        mesh.material = multiple ? materials : materials[0]!;
      }
      previousPalettes = palettes;
    }
    renderer.render(scene, camera);
  });
  if (source === 'creature') {
    queueMicrotask(() => {
      if (!stopped) attach(creature());
    });
  } else {
    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    void loader
      .loadAsync(source)
      .then(({ userData, scene: modelScene }) => {
        if (userData.vrm) VRMUtils.rotateVRM0(userData.vrm);
        attach(modelScene);
      })
      .catch(() => {
        if (!stopped) updateStatus('error');
      });
  }
  function rotate(event: KeyboardEvent) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(camera.up, event.key === 'ArrowLeft' ? -0.24 : 0.24);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }
  host.addEventListener('keydown', rotate);
  return () => {
    host.removeEventListener('keydown', rotate);
    stopped = true;
    resize.disconnect();
    renderer.setAnimationLoop(null);
    controls.dispose();
    for (const { mesh, original, multiple } of painted) {
      mesh.material = multiple ? original : original[0]!;
    }
    if (model) VRMUtils.deepDispose(model);
    replacements.forEach((material) => material.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
