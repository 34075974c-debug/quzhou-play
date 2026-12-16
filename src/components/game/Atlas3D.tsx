"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type AtlasLocation = {
  slot: number;
  id: string;
  name: string;
  status: "completed" | "locked" | "in_progress" | "available";
};

type Props = {
  locations: AtlasLocation[];
  activeId?: string;
  onSelect: (id: string) => void;
};

type LandmarkGroup = THREE.Group & { userData: { landmarkId?: string } };

function material(color: number, roughness = 0.86, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(parent: THREE.Group, size: [number, number, number], position: [number, number, number], mat: THREE.Material, radius = 0) {
  const geometry = radius
    ? new THREE.BoxGeometry(size[0], size[1], size[2], 1, 1, 1)
    : new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function roof(parent: THREE.Group, width: number, depth: number, y: number, z: number, mat: THREE.Material) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(0, 0.46);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2 - 0.18, -0.12);
  shape.lineTo(0, 0.25);
  shape.lineTo(-width / 2 + 0.18, -0.12);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.055, bevelThickness: 0.055 });
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(0, y, z + depth / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeHouse(x: number, z: number, scale: number, wallMat: THREE.Material, roofMat: THREE.Material, woodMat: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  box(group, [1.65, 1.05, 1.35], [0, 0.58, 0], wallMat);
  box(group, [0.24, 0.52, 0.045], [0, 0.34, 0.69], woodMat);
  for (let i = -1; i <= 1; i++) {
    box(group, [0.2, 0.25, 0.035], [i * 0.48, 0.75, 0.69], woodMat);
  }
  roof(group, 2.05, 1.75, 1.2, -0.87, roofMat);
  box(group, [0.12, 0.14, 1.55], [-0.91, 1.12, 0], woodMat);
  box(group, [0.12, 0.14, 1.55], [0.91, 1.12, 0], woodMat);
  return group;
}

function makeTree(x: number, z: number, scale: number, leafMat: THREE.Material, trunkMat: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.15, 7), trunkMat);
  trunk.position.y = 0.58;
  trunk.castShadow = true;
  group.add(trunk);
  const crowns = [
    [0, 1.35, 0, 0.68],
    [-0.34, 1.65, 0.08, 0.5],
    [0.34, 1.63, -0.04, 0.52],
    [0.02, 1.92, 0.04, 0.42],
  ];
  crowns.forEach(([cx, cy, cz, radius]) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(radius, 1), leafMat);
    crown.position.set(cx, cy, cz);
    crown.castShadow = true;
    group.add(crown);
  });
  return group;
}

function buildDiorama(scene: THREE.Scene) {
  const grass = material(0x78966b);
  const grassLight = material(0x9bb77c);
  const stone = material(0xc4b89b);
  const stoneDark = material(0x8f927f);
  const wall = material(0xe6ddc8);
  const roofMat = material(0x394b4b, 0.74);
  const roofLight = material(0x53635b);
  const wood = material(0x87513a);
  const woodLight = material(0xb6784b);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x5aabb0, roughness: 0.28, metalness: 0.12, transparent: true, opacity: 0.94 });
  const leaf = material(0x6e9a59);
  const leafLight = material(0x9fbd69);
  const trunk = material(0x75523b);
  const gold = new THREE.MeshStandardMaterial({ color: 0xd7ad5d, roughness: 0.38, metalness: 0.5 });
  const dark = material(0x34453d);

  const ground = new THREE.Group();
  scene.add(ground);
  box(ground, [22, 0.72, 17], [0, -0.48, 0], material(0x8b8069));
  box(ground, [21.6, 0.12, 16.6], [0, -0.04, 0], grass);

  // A stepped green ridge gives the miniature town a framed, layered silhouette.
  for (let i = 0; i < 7; i++) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), i % 2 ? grass : grassLight);
    hill.scale.set(2.4 + (i % 3) * 0.45, 1.15 + (i % 2) * 0.3, 1.5);
    hill.position.set(-8.7 + i * 2.8, 0.15 + (i % 3) * 0.18, -6.4 - (i % 2) * 0.5);
    hill.castShadow = true;
    hill.receiveShadow = true;
    scene.add(hill);
  }

  // River and banks.
  const river = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.4), waterMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.045, 5.55);
  river.receiveShadow = true;
  scene.add(river);
  box(ground, [22, 0.2, 0.36], [0, 0.02, 3.25], stone);
  box(ground, [22, 0.2, 0.36], [0, 0.02, 7.78], stone);

  // Walled town and the main gate.
  const wallLine = new THREE.Group();
  wallLine.position.set(1.1, 0, -2.1);
  scene.add(wallLine);
  box(wallLine, [18.8, 2.05, 0.72], [0, 1.03, 0], stone);
  box(wallLine, [18.8, 0.18, 0.82], [0, 2.08, 0], stoneDark);
  for (let x = -9; x <= 9; x += 0.92) {
    box(wallLine, [0.58, 0.38, 0.84], [x, 2.32, 0], stone);
  }
  // Gate opening is represented by a dark recessed arch with a stone surround.
  box(wallLine, [4.05, 2.35, 0.82], [-5.2, 1.2, 0], stone);
  box(wallLine, [4.05, 2.35, 0.82], [5.2, 1.2, 0], stone);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.03, 0.28, 8, 24, Math.PI), stone);
  arch.position.set(0, 1.65, 0.12);
  arch.rotation.z = Math.PI;
  wallLine.add(arch);
  const gateShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 2.25), dark);
  gateShadow.position.set(0, 1.08, 0.39);
  wallLine.add(gateShadow);
  // Gatehouse.
  const gatehouse = new THREE.Group();
  gatehouse.position.set(1.1, 0, -2.5);
  scene.add(gatehouse);
  box(gatehouse, [5.4, 1.15, 2.4], [0, 2.78, 0], wood);
  for (let i = -2; i <= 2; i++) {
    box(gatehouse, [0.13, 1.02, 2.15], [i * 1.02, 2.78, 0.02], woodLight);
  }
  box(gatehouse, [5.8, 0.16, 2.65], [0, 3.38, 0], woodLight);
  roof(gatehouse, 6.8, 3.1, 3.56, -1.55, roofMat);
  box(gatehouse, [0.2, 0.28, 0.18], [-3.05, 3.48, 0], wood);
  box(gatehouse, [0.2, 0.28, 0.18], [3.05, 3.48, 0], wood);

  // Main tower landmark at the left side of the town.
  const tower = new THREE.Group();
  tower.position.set(-6.4, 0.05, -2.8);
  scene.add(tower);
  tower.userData.landmarkId = "tower";
  box(tower, [1.55, 0.65, 1.55], [0, 0.35, 0], stone);
  for (let level = 0; level < 3; level++) {
    const y = 0.78 + level * 1.05;
    box(tower, [1.55 - level * 0.18, 0.65, 1.55 - level * 0.18], [0, y, 0], wood);
    roof(tower, 2.55 - level * 0.24, 2.3 - level * 0.2, y + 0.38, -1.15 + level * 0.1, roofMat);
    for (let p = -1; p <= 1; p++) {
      box(tower, [0.11, 0.52, 0.11], [p * 0.54, y, 0.72], woodLight);
    }
  }
  scene.add(tower);

  // Three-dimensional street blocks around the inner side of the wall.
  const houses: [number, number, number][] = [
    [-8.2, 0.2, 0.9], [-5.3, 1.25, 0.78], [-2.9, 0.65, 0.82], [0.2, 1.1, 0.86],
    [3.4, 0.65, 0.8], [6.2, 1.0, 0.88], [8.3, 0.0, 0.76],
    [-7.6, 2.5, 0.72], [-4.3, 3.1, 0.82], [-1.2, 3.25, 0.74], [2.0, 3.1, 0.72],
    [5.0, 3.0, 0.78], [7.7, 2.7, 0.72],
  ];
  houses.forEach(([x, z, scale], index) => {
    const house = makeHouse(x, z, scale, wall, index % 3 === 0 ? roofLight : roofMat, wood);
    scene.add(house);
  });

  // Stone bridge across the river.
  const bridge = new THREE.Group();
  bridge.position.set(-1.2, 0.08, 5.5);
  scene.add(bridge);
  const deck = box(bridge, [4.4, 0.24, 1.15], [0, 0.62, 0], stone);
  deck.rotation.z = -0.04;
  const archCurve = new THREE.TorusGeometry(1.25, 0.12, 8, 24, Math.PI);
  const archBridge = new THREE.Mesh(archCurve, stoneDark);
  archBridge.rotation.set(Math.PI / 2, 0, Math.PI);
  archBridge.position.set(0, 0.35, 0);
  bridge.add(archBridge);
  for (let i = -2; i <= 2; i++) {
    box(bridge, [0.12, 0.42, 0.12], [i * 0.9, 0.88, -0.48], stone);
    box(bridge, [0.12, 0.42, 0.12], [i * 0.9, 0.88, 0.48], stone);
  }

  // Small wharf and a traditional covered boat.
  const wharf = new THREE.Group();
  wharf.position.set(6.3, 0.12, 4.25);
  scene.add(wharf);
  box(wharf, [4.4, 0.25, 1.55], [0, 0.1, 0], stone);
  const boat = new THREE.Group();
  boat.position.set(0.2, 0.05, 1.1);
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.65, 4, 8), wood);
  hull.rotation.z = Math.PI / 2;
  hull.scale.set(0.55, 0.45, 1);
  boat.add(hull);
  box(boat, [1.2, 0.65, 0.8], [0, 0.62, 0], woodLight);
  roof(boat, 1.65, 1.05, 1.0, -0.52, roofMat);
  wharf.add(boat);

  // Trees and blossom accents.
  const trees: [number, number, number][] = [
    [-9.1, 1.9, 1.05], [-6.5, 4.1, 0.8], [-3.5, 4.3, 0.95], [0.1, 4.0, 0.82],
    [3.8, 4.15, 0.9], [8.7, 1.7, 1.0], [9.3, 5.9, 0.8], [-8.8, 6.1, 0.8],
  ];
  trees.forEach(([x, z, scale], index) => {
    scene.add(makeTree(x, z, scale, index % 2 ? leafLight : leaf, trunk));
  });

  // Landmark hit targets follow the three existing quest locations.
  const gateTarget = new THREE.Group();
  gateTarget.position.set(1.1, 1.7, -2.0);
  gateTarget.userData.landmarkId = "gate";
  const gateHit = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.2, 1.1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  gateTarget.add(gateHit);
  scene.add(gateTarget);

  const towerHit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.5, 2.6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  towerHit.position.set(-6.4, 2.4, -2.8);
  towerHit.userData.landmarkId = "tower";
  scene.add(towerHit);

  const wharfHit = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.3, 3.4), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }));
  wharfHit.position.set(6.3, 1.1, 4.25);
  wharfHit.userData.landmarkId = "wharf";
  scene.add(wharfHit);

  return { ground, gateTarget, towerHit, wharfHit, materials: [grass, grassLight, stone, stoneDark, wall, roofMat, roofLight, wood, woodLight, waterMat, leaf, leafLight, trunk, gold, dark] };
}

export default function Atlas3D({ locations, activeId, onSelect }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xb9dce2);
    scene.fog = new THREE.Fog(0xb9dce2, 24, 48);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.setAttribute("aria-label", "可交互的衢州古城三维沙盘");
    renderer.domElement.setAttribute("role", "img");
    host.appendChild(renderer.domElement);

    const camera = new THREE.OrthographicCamera(-13, 13, 9, -9, 0.1, 100);
    camera.position.set(19, 23, 25);
    camera.lookAt(0, 0.4, 0);
    const hemi = new THREE.HemisphereLight(0xf3f8ff, 0x74866a, 2.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffedcf, 3.1);
    sun.position.set(-9, 18, 11);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536);
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0002;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xc9e5ff, 0.85);
    fill.position.set(12, 8, -10);
    scene.add(fill);

    const world = buildDiorama(scene);
    const interactive: THREE.Object3D[] = [world.gateTarget, world.towerHit, world.wharfHit];
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let width = 1;
    let height = 1;
    let frame = 0;
    let dragging = false;
    let moved = false;
    let previous = { x: 0, y: 0 };
    let theta = Math.atan2(camera.position.x, camera.position.z);
    let phi = Math.acos(camera.position.y / camera.position.length());
    let radius = camera.position.length();
    const target = new THREE.Vector3(0, 0.3, 0);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function resize() {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      const aspect = width / height;
      const viewHeight = width < 600 ? 20 : 17.5;
      camera.left = -viewHeight * aspect / 2;
      camera.right = viewHeight * aspect / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    function render() {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      const t = performance.now() * 0.001;
      if (!motion.matches) {
        const water = scene.children.find((child) => child instanceof THREE.Mesh && child.geometry instanceof THREE.PlaneGeometry && child.position.z > 5.2) as THREE.Mesh | undefined;
        if (water?.material instanceof THREE.MeshStandardMaterial) water.material.opacity = 0.91 + Math.sin(t * 1.25) * 0.025;
      }
      renderer.render(scene, camera);
    }

    function getHit(event: PointerEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactive, true);
      for (const hit of hits) {
        let object: THREE.Object3D | null = hit.object;
        while (object && !object.userData.landmarkId) object = object.parent;
        if (object?.userData.landmarkId) return String(object.userData.landmarkId);
      }
      return null;
    }

    function onPointerDown(event: PointerEvent) {
      if (event.button !== 0) return;
      dragging = true;
      moved = false;
      previous = { x: event.clientX, y: event.clientY };
      renderer.domElement.setPointerCapture(event.pointerId);
    }
    function onPointerMove(event: PointerEvent) {
      if (!dragging) return;
      const dx = event.clientX - previous.x;
      const dy = event.clientY - previous.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
      theta -= dx * 0.006;
      phi = THREE.MathUtils.clamp(phi + dy * 0.004, 0.55, 1.22);
      previous = { x: event.clientX, y: event.clientY };
      const sinPhi = Math.sin(phi);
      camera.position.set(
        target.x + radius * sinPhi * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * sinPhi * Math.cos(theta),
      );
      camera.lookAt(target);
    }
    function onPointerUp(event: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      if (!moved) {
        const id = getHit(event);
        if (id) {
          const match = locations.find((location) => (location.slot === 0 && id === "gate") || (location.slot === 1 && id === "tower") || (location.slot === 2 && id === "wharf"));
          if (match && match.status !== "locked") selectRef.current(match.id);
        }
      }
    }
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      radius = THREE.MathUtils.clamp(radius + event.deltaY * 0.018, 26, 43);
      const sinPhi = Math.sin(phi);
      camera.position.set(target.x + radius * sinPhi * Math.sin(theta), target.y + radius * Math.cos(phi), target.z + radius * sinPhi * Math.cos(theta));
      camera.lookAt(target);
    }
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    resize();
    render();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((entry) => entry.dispose());
        }
      });
      world.materials.forEach((entry) => entry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [locations]);

  const positions = [{ left: "39%", top: "53%" }, { left: "28%", top: "31%" }, { left: "76%", top: "69%" }];
  const ids = ["gate", "tower", "wharf"];
  return (
    <div className="atlas3d">
      <div className="atlas3d-stage" ref={hostRef}>
        <div className="atlas3d-brand"><span>QUZHOU · ANCIENT CITY</span><strong>衢州古城 · 探索图鉴</strong></div>
        {locations.map((location) => {
          const position = positions[location.slot];
          if (!position) return null;
          return (
            <button
              key={location.id}
              type="button"
              className={"atlas3d-pin" + (location.id === activeId ? " is-active" : "")}
              style={position}
              data-status={location.status}
              onClick={() => location.status !== "locked" && onSelect(location.id)}
              aria-label={"探索" + location.name}
              aria-pressed={location.id === activeId}
              disabled={location.status === "locked"}
            >
              <span className="atlas3d-pin-icon">{location.status === "completed" ? "印" : location.status === "locked" ? "锁" : String(location.slot + 1).padStart(2, "0")}</span>
              <b>{location.name}</b>
            </button>
          );
        })}
        <div className="atlas3d-caption"><span>DRAG TO EXPLORE</span><i />拖动旋转 · 滚轮缩放</div>
      </div>
      <div className="atlas3d-legend"><span><i className="is-open" />可探索</span><span><i className="is-done" />已完成</span><span><i className="is-locked" />未解锁</span></div>
    </div>
  );
}
