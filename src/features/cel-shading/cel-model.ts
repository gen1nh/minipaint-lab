import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';
import type { CelModelEntry } from './model-catalog';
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

export function mountCelModel(
  host: HTMLElement,
  entry: CelModelEntry,
  read: () => { palettes: RegionPalettes; angle: number },
  updateStatus: (status: 'loading' | 'ready' | 'error') => void,
) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x71798b, 1.65));
  const keyLight = new THREE.DirectionalLight(0xfff2dc, 2.1);
  scene.add(keyLight);
  scene.add(keyLight.target);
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
  let firstFrame = true;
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
    camera.near = extent * 0.01;
    camera.far = extent * 12;
    camera.updateProjectionMatrix();
    controls.target.copy(center);
    camera.position.set(
      center.x + extent * (entry.id === 'pixiv' ? 0.1 : 0.37),
      center.y + extent * (entry.id === 'diorama' ? 0.62 : 0.13),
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
        const region =
          (object.userData.paintRegion as Region | undefined) ??
          regionFor(material.name);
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
    keyLight.target.position.copy(controls.target);
    keyLight.position
      .copy(controls.target)
      .addScaledVector(
        new THREE.Vector3(Math.sin(radians), 0.68, Math.cos(radians)),
        4,
      );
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
    if (model && firstFrame) {
      firstFrame = false;
      updateStatus('ready');
    }
  });
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  void Promise.allSettled(
    entry.parts.map(async (part) => {
      const { userData, scene: modelScene } = await loader.loadAsync(
        '/artwork/cel-3d/' + part.file,
      );
      const vrm = userData.vrm;
      if (vrm) {
        VRMUtils.rotateVRM0(vrm);
        const left = vrm.humanoid.getNormalizedBoneNode('leftUpperArm');
        const right = vrm.humanoid.getNormalizedBoneNode('rightUpperArm');
        if (left && right) {
          left.rotation.z = -1.22;
          right.rotation.z = 1.22;
          vrm.update(0);
        }
      }
      if (part.region)
        modelScene.traverse((node) => {
          node.userData.paintRegion = part.region;
        });
      if (entry.parts.length > 1) {
        modelScene.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(modelScene);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale =
          (part.scale ?? 1) / Math.max(size.x, size.y, size.z, 0.01);
        modelScene.scale.setScalar(scale);
        modelScene.position.set(
          (part.x ?? 0) - center.x * scale,
          -box.min.y * scale,
          (part.z ?? 0) - center.z * scale,
        );
      }
      return modelScene;
    }),
  ).then((results) => {
    const group = new THREE.Group();
    for (const result of results)
      if (result.status === 'fulfilled') group.add(result.value);
    if (results.some((result) => result.status === 'rejected')) {
      VRMUtils.deepDispose(group);
      if (!stopped) updateStatus('error');
      return;
    }
    if (entry.id === 'diorama') {
      const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(1.8, 1.87, 0.15, 64),
        new THREE.MeshStandardMaterial({ color: '#36343b', roughness: 0.9 }),
      );
      platform.scale.z = 0.76;
      platform.position.y = -0.075;
      platform.userData.paintRegion = 'base';
      group.add(platform);
    }
    attach(group);
  });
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
