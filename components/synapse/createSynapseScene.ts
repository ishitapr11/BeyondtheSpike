import * as THREE from "three";

/**
 * A schematic 3D cutaway of one synapse, built with plain three.js.
 *
 * Left: presynaptic terminal with vesicles. Middle: the synaptic cleft with glutamate. Right: the
 * postsynaptic spine with AMPA receptors (dark boxes) and NMDA receptors (blue cylinders).
 * The sizes, counts and positions are chosen for clarity. They are not measured.
 */

export type PlayKind = "pre-first" | "post-first";

export interface SynapseSceneApi {
  /** Sets how many of the 14 AMPA receptors are shown. The change is animated. */
  setReceptors: (count: number) => void;
  /** Plays a spike pairing: a glutamate burst and a flash on each side, in the given order. */
  play: (kind: PlayKind) => void;
  dispose: () => void;
}

const INK = 0x2b2a22;
const PRE_COLOR = 0xf2c2a0;
const POST_COLOR = 0xeba9b5;
const VESICLE_COLOR = 0xf2c94c;
const GLUTAMATE_COLOR = 0xa63d2f;
const NMDA_COLOR = 0x1f3b5c;
const FLASH_COLOR = 0xffe08a;

/** Light levels. Raise them if the scene looks dim, lower them if it looks washed out. */
const AMBIENT_LIGHT = 1.9;
const KEY_LIGHT = 1.7;

const MAX_RECEPTORS = 14;
const AMBIENT_PARTICLES = 10;
const BURST_PARTICLES = 26;

const VESICLE_POSITIONS: Array<[number, number, number]> = [
  [-1.0, 0.5, 0.4],
  [-0.9, -0.4, 0.6],
  [-1.3, 0.1, -0.5],
  [-0.7, 0.1, -0.1],
  [-1.6, 0.7, 0.1],
  [-1.5, -0.5, -0.2],
  [-2.3, 0.3, 0.4],
  [-2.2, -0.4, -0.3],
];

const SPINE_CENTRE = new THREE.Vector3(1.9, 0, 0);
const SPINE_RADII = new THREE.Vector3(1.3, 1.105, 1.105);

interface Particle {
  mesh: THREE.Mesh;
  u: number;
  y: number;
  z: number;
  speed: number;
  active: boolean;
}

interface Receptor {
  mesh: THREE.Mesh;
  scale: number;
  target: number;
}

interface Timeline {
  elapsed: number;
  tPre: number;
  tPost: number;
  launched: boolean;
}

interface LabelItem {
  element: HTMLDivElement;
  anchor: THREE.Vector3;
}

function pulse(time: number, centre: number, width: number): number {
  const x = (time - centre) / width;
  return Math.exp(-x * x);
}

export function createSynapseScene(host: HTMLElement, isReduced: () => boolean): SynapseSceneApi {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  let width = 1;
  let height = 1;

  function resize(): void {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const halfFov = THREE.MathUtils.degToRad(camera.fov) / 2;
    const distance = Math.max(14, 13 / (2 * Math.tan(halfFov) * camera.aspect));
    camera.position.set(0, 0.8, distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  resize();

  scene.add(new THREE.AmbientLight(0xffffff, AMBIENT_LIGHT));
  const key = new THREE.DirectionalLight(0xffffff, KEY_LIGHT);
  key.position.set(4, 6, 9);
  scene.add(key);

  const group = new THREE.Group();
  scene.add(group);

  const materials: THREE.Material[] = [];
  function standard(color: number, extra?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
    materials.push(material);
    return material;
  }

  const preMaterial = standard(PRE_COLOR, { side: THREE.DoubleSide, emissive: FLASH_COLOR, emissiveIntensity: 0 });
  const postMaterial = standard(POST_COLOR, { side: THREE.DoubleSide, emissive: FLASH_COLOR, emissiveIntensity: 0 });
  const inkMaterial = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  materials.push(inkMaterial);

  /** A slightly larger copy drawn from the inside out gives the dark ink outline. */
  function addOutline(mesh: THREE.Mesh, sx: number, sy: number, sz: number): void {
    const outline = new THREE.Mesh(mesh.geometry, inkMaterial);
    outline.scale.set(sx, sy, sz);
    mesh.add(outline);
  }

  function makeShell(radius: number, material: THREE.Material, sx: number, sy: number, sz: number, x: number): void {
    // The missing quarter faces the camera, so the inside is visible.
    const geometry = new THREE.SphereGeometry(radius, 48, 32, (3 * Math.PI) / 4, (3 * Math.PI) / 2);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(sx, sy, sz);
    mesh.position.x = x;
    addOutline(mesh, 1.035, 1.035, 1.035);
    group.add(mesh);
  }

  function makeCylinder(radius: number, length: number, material: THREE.Material, x: number, rotationZ: number): void {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 28), material);
    mesh.position.set(x, 0, 0);
    mesh.rotation.z = rotationZ;
    addOutline(mesh, 1.16, 1.03, 1.16);
    group.add(mesh);
  }

  makeShell(1.6, preMaterial, 1, 1, 1, -1.9);
  makeShell(1.3, postMaterial, 1, 0.85, 0.85, 1.9);
  makeCylinder(0.45, 2.2, preMaterial, -4.6, Math.PI / 2);
  makeCylinder(0.35, 0.95, postMaterial, 3.6, Math.PI / 2);
  makeCylinder(0.65, 3.4, postMaterial, 4.6, 0);

  // Vesicles
  const vesicleMaterial = standard(VESICLE_COLOR);
  const vesicleGeometry = new THREE.SphereGeometry(0.22, 20, 16);
  const vesicles: THREE.Mesh[] = VESICLE_POSITIONS.map(([x, y, z]) => {
    const mesh = new THREE.Mesh(vesicleGeometry, vesicleMaterial);
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  });

  // Receptors on the face of the spine that looks at the cleft
  function placeOnSpine(mesh: THREE.Mesh, direction: THREE.Vector3): void {
    const d = direction.clone().normalize();
    const normal = new THREE.Vector3(
      d.x / SPINE_RADII.x,
      d.y / SPINE_RADII.y,
      d.z / SPINE_RADII.z,
    ).normalize();
    mesh.position
      .set(
        SPINE_CENTRE.x + SPINE_RADII.x * d.x,
        SPINE_CENTRE.y + SPINE_RADII.y * d.y,
        SPINE_CENTRE.z + SPINE_RADII.z * d.z,
      )
      .addScaledVector(normal, 0.05);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    group.add(mesh);
  }

  const ampaGeometry = new THREE.BoxGeometry(0.24, 0.16, 0.24);
  const ampaMaterial = standard(INK);
  const receptors: Receptor[] = [];
  for (let index = 0; index < MAX_RECEPTORS; index += 1) {
    const t = (index + 0.5) / MAX_RECEPTORS;
    const theta = t * 0.75;
    const phi = index * 2.399;
    const direction = new THREE.Vector3(
      -Math.cos(theta),
      Math.sin(theta) * Math.cos(phi),
      Math.sin(theta) * Math.sin(phi),
    );
    const mesh = new THREE.Mesh(ampaGeometry, ampaMaterial);
    placeOnSpine(mesh, direction);
    mesh.scale.setScalar(0.0001);
    mesh.visible = false;
    receptors.push({ mesh, scale: 0, target: 0 });
  }

  const nmdaGeometry = new THREE.CylinderGeometry(0.11, 0.11, 0.36, 14);
  const nmdaMaterial = standard(NMDA_COLOR);
  const nmdaSpots: Array<[number, number]> = [
    [0.15, 0],
    [0.45, 2.1],
    [0.6, 4.2],
  ];
  nmdaSpots.forEach(([theta, phi]) => {
    const mesh = new THREE.Mesh(nmdaGeometry, nmdaMaterial);
    placeOnSpine(
      mesh,
      new THREE.Vector3(-Math.cos(theta), Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi)),
    );
  });

  // Glutamate: a few drifting all the time, plus a pool that is released in bursts
  const glutamateGeometry = new THREE.SphereGeometry(0.07, 10, 8);
  const glutamateMaterial = standard(GLUTAMATE_COLOR);
  const particles: Particle[] = [];
  for (let index = 0; index < AMBIENT_PARTICLES + BURST_PARTICLES; index += 1) {
    const mesh = new THREE.Mesh(glutamateGeometry, glutamateMaterial);
    const ambient = index < AMBIENT_PARTICLES;
    const particle: Particle = {
      mesh,
      u: ambient ? Math.random() : 0,
      y: (Math.random() - 0.5) * 1.0,
      z: (Math.random() - 0.5) * 1.0,
      speed: 0.25 + Math.random() * 0.25,
      active: ambient,
    };
    mesh.visible = ambient;
    group.add(mesh);
    particles.push(particle);
  }

  function placeParticle(particle: Particle): void {
    particle.mesh.position.set(-0.3 + particle.u * 0.9, particle.y, particle.z);
  }
  particles.forEach(placeParticle);

  function launchBurst(): void {
    particles.slice(AMBIENT_PARTICLES).forEach((particle) => {
      particle.u = -Math.random() * 0.35;
      particle.y = (Math.random() - 0.5) * 1.0;
      particle.z = (Math.random() - 0.5) * 1.0;
      particle.speed = 1.4 + Math.random() * 0.6;
      particle.active = true;
    });
  }

  // Labels that follow the parts as the scene turns
  const labelDefinitions: Array<[string, [number, number, number]]> = [
    ["presynaptic terminal", [-1.9, 1.95, 0]],
    ["postsynaptic spine", [1.9, 1.65, 0]],
    ["glutamate", [0.15, 1.4, 0]],
    ["synaptic cleft", [0.15, -1.95, 0]],
    ["AMPA and NMDA receptors", [2.4, -1.8, 0]],
  ];
  const labels: LabelItem[] = labelDefinitions.map(([text, [x, y, z]]) => {
    const element = document.createElement("div");
    element.className = "synapse-label";
    element.textContent = text;
    host.appendChild(element);
    return { element, anchor: new THREE.Vector3(x, y, z) };
  });

  // Turning with the pointer
  let rotationY = 0;
  let rotationX = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  function onPointerDown(event: PointerEvent): void {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  }
  function onPointerMove(event: PointerEvent): void {
    if (!dragging) return;
    rotationY += (event.clientX - lastX) * 0.008;
    rotationX = Math.max(-0.6, Math.min(0.6, rotationX + (event.clientY - lastY) * 0.008));
    lastX = event.clientX;
    lastY = event.clientY;
  }
  function onPointerUp(): void {
    dragging = false;
    canvas.style.cursor = "grab";
  }
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);

  const observer = new ResizeObserver(() => resize());
  observer.observe(host);

  let timeline: Timeline | null = null;
  let totalTime = 0;
  let lastTime = performance.now();
  let frameId = 0;
  const projected = new THREE.Vector3();

  function frame(now: number): void {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const reduced = isReduced();
    totalTime += dt;

    let preFlash = 0;
    let postFlash = 0;
    if (timeline && !reduced) {
      timeline.elapsed += dt;
      if (!timeline.launched && timeline.elapsed >= timeline.tPre) {
        launchBurst();
        timeline.launched = true;
      }
      preFlash = pulse(timeline.elapsed, timeline.tPre, 0.18);
      postFlash = pulse(timeline.elapsed, timeline.tPost, 0.18);
      if (timeline.elapsed > 2.4) timeline = null;
    }
    preMaterial.emissiveIntensity = preFlash * 0.55;
    postMaterial.emissiveIntensity = postFlash * 0.55;
    const vesicleScale = 1 + 0.3 * preFlash;
    vesicles.forEach((vesicle) => vesicle.scale.setScalar(vesicleScale));

    if (!reduced) {
      particles.forEach((particle) => {
        if (!particle.active) {
          particle.mesh.visible = false;
          return;
        }
        particle.u += dt * particle.speed;
        const isBurst = particle.speed > 1;
        if (particle.u > 1) {
          if (isBurst) {
            particle.active = false;
            particle.mesh.visible = false;
            return;
          }
          particle.u = 0;
          particle.y = (Math.random() - 0.5) * 1.0;
          particle.z = (Math.random() - 0.5) * 1.0;
        }
        particle.mesh.visible = particle.u >= 0;
        placeParticle(particle);
      });
    }

    const ease = reduced ? 1 : 1 - Math.exp(-dt * 7);
    receptors.forEach((receptor) => {
      receptor.scale += (receptor.target - receptor.scale) * ease;
      receptor.mesh.scale.setScalar(Math.max(receptor.scale, 0.0001));
      receptor.mesh.visible = receptor.scale > 0.02;
    });

    const sway = reduced || dragging ? 0 : Math.sin(totalTime * 0.5) * 0.25;
    group.rotation.y = rotationY + sway;
    group.rotation.x = rotationX;
    group.updateMatrixWorld(true);
    renderer.render(scene, camera);

    labels.forEach((label) => {
      projected.copy(label.anchor).applyMatrix4(group.matrixWorld).project(camera);
      label.element.style.left = `${(projected.x * 0.5 + 0.5) * width}px`;
      label.element.style.top = `${(-projected.y * 0.5 + 0.5) * height}px`;
    });

    frameId = requestAnimationFrame(frame);
  }
  frameId = requestAnimationFrame(frame);

  return {
    setReceptors(count: number): void {
      const shown = Math.max(0, Math.min(MAX_RECEPTORS, Math.round(count)));
      receptors.forEach((receptor, index) => {
        receptor.target = index < shown ? 1 : 0;
      });
    },
    play(kind: PlayKind): void {
      if (isReduced()) return;
      timeline = {
        elapsed: 0,
        tPre: kind === "pre-first" ? 0.15 : 0.75,
        tPost: kind === "pre-first" ? 0.75 : 0.15,
        launched: false,
      };
    },
    dispose(): void {
      cancelAnimationFrame(frameId);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) object.geometry.dispose();
      });
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      canvas.remove();
      labels.forEach((label) => label.element.remove());
    },
  };
}
