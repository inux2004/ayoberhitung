import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { KindDef, createBadgeSprite } from "../utils/toyModels";

export interface ToyItemInstance {
  kind: KindDef;
  target: boolean;
}

export interface ToyUserData {
  isToy: boolean;
  target: boolean;
  counted: boolean;
  phase: number;
  speed: number;
  hop: number;
  badge?: THREE.Sprite;
  index: number;
}

interface ThreeBoardProps {
  toyItems: ToyItemInstance[];
  onTapToy: (index: number, userData: ToyUserData) => void;
  shakeBoard?: boolean;
  flashOverlay?: boolean;
}

export const ThreeBoard: React.FC<ThreeBoardProps> = ({
  toyItems,
  onTapToy,
  shakeBoard,
  flashOverlay,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const toyRootRef = useRef<THREE.Group | null>(null);
  const toysRef = useRef<THREE.Group[]>([]);
  const boundsRef = useRef({ w: 2, d: 2, h: 2 });
  const reqIdRef = useRef<number | null>(null);

  // Initialize Three.js Scene
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    cameraRef.current = camera;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xe6c9a0, 0.95));

    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(3.2, 6.5, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 9;
    sun.shadow.camera.bottom = -9;
    sun.shadow.radius = 3;
    scene.add(sun);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.ShadowMaterial({ opacity: 0.17 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const toyRoot = new THREE.Group();
    scene.add(toyRoot);
    toyRootRef.current = toyRoot;

    // Fit layout helper
    const fitLayout = () => {
      if (!cameraRef.current || !toyRootRef.current) return;
      const cam = cameraRef.current;
      const bounds = boundsRef.current;
      cam.updateMatrixWorld();
      let s = 1;

      for (let iter = 0; iter < 32; iter++) {
        const hw = (bounds.w / 2) * s;
        const hd = (bounds.d / 2) * s;
        const top = bounds.h * s;
        let ok = true;

        for (let xi = -1; xi <= 1 && ok; xi += 2) {
          for (let zi = -1; zi <= 1 && ok; zi += 2) {
            for (let yi = 0; yi <= 1 && ok; yi++) {
              const v = new THREE.Vector3(xi * hw, yi * top, zi * hd).project(cam);
              if (Math.abs(v.x) > 0.9 || Math.abs(v.y) > 0.88) ok = false;
            }
          }
        }
        if (ok) break;
        s *= 0.95;
        if (s < 0.32) break;
      }
      toyRootRef.current.scale.setScalar(s);
    };

    const resize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;

      rendererRef.current.setSize(w, h, false);
      const cam = cameraRef.current;
      cam.aspect = w / h;
      let dist = 7.2;
      if (cam.aspect < 1.4) dist += (1.4 - cam.aspect) * 2.6;
      cam.position.set(0, 3.0, dist);
      cam.lookAt(0, 0.7, 0);
      cam.updateProjectionMatrix();

      fitLayout();
    };

    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
    }
    window.addEventListener("resize", resize);

    // Animation Loop
    const clock = new THREE.Clock();
    const slowMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animate = () => {
      reqIdRef.current = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const dt = Math.min(clock.getDelta(), 0.05);

      const toys = toysRef.current;
      for (let i = 0; i < toys.length; i++) {
        const toy = toys[i];
        const d = toy.userData as ToyUserData;
        const bob = slowMotion ? 0 : Math.sin(t * d.speed + d.phase) * 0.055;
        let lift = 0;
        let squash = 1;

        if (d.hop >= 0) {
          d.hop += dt / 0.5;
          if (d.hop >= 1) {
            d.hop = -1;
          } else {
            lift = Math.sin(d.hop * Math.PI) * 0.42;
            squash = 1 + Math.sin(d.hop * Math.PI) * 0.14;
          }
        }

        toy.position.y = bob + lift;
        toy.scale.set(2 - squash, squash, 2 - squash);
        if (!slowMotion) {
          toy.rotation.y += dt * (d.counted ? 0.5 : 0.14);
        }

        if (d.badge && d.badge.scale.x < 0.62) {
          const s = Math.min(0.62, d.badge.scale.x + dt * 2.6);
          d.badge.scale.set(s, s, s);
        }
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      if (reqIdRef.current) cancelAnimationFrame(reqIdRef.current);
      window.removeEventListener("resize", resize);
      if (resizeObserver) resizeObserver.disconnect();
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update Toys whenever toyItems change
  useEffect(() => {
    const toyRoot = toyRootRef.current;
    if (!toyRoot) return;

    // Clear old children
    while (toyRoot.children.length > 0) {
      toyRoot.remove(toyRoot.children[0]);
    }
    toysRef.current = [];

    const n = toyItems.length;
    if (n === 0) return;

    const perRow = n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5;
    const rowCount = Math.ceil(n / perRow);
    const base = Math.floor(n / rowCount);
    const extra = n % rowCount;
    const gapX = 1.3;
    const gapZ = 1.24;
    let index = 0;
    let widest = 1;

    for (let r = 0; r < rowCount; r++) {
      const count = base + (r < extra ? 1 : 0);
      if (count > widest) widest = count;
      const z = (r - (rowCount - 1) / 2) * gapZ;
      const offset = -((count - 1) * gapX) / 2;

      for (let i = 0; i < count; i++) {
        const entry = toyItems[index];
        const toy = entry.kind.build();
        toy.position.set(offset + i * gapX, 0, z);

        const userData: ToyUserData = {
          isToy: true,
          target: entry.target,
          counted: false,
          phase: Math.random() * Math.PI * 2,
          speed: 1.5 + Math.random() * 0.5,
          hop: -1,
          index: index,
        };
        toy.userData = userData;

        toyRoot.add(toy);
        toysRef.current.push(toy);
        index++;
      }
    }

    boundsRef.current = {
      w: (widest - 1) * gapX + 1.25,
      d: (rowCount - 1) * gapZ + 1.5,
      h: 2.0,
    };

    // Re-fit camera
    if (cameraRef.current) {
      const cam = cameraRef.current;
      let dist = 7.2;
      if (cam.aspect < 1.4) dist += (1.4 - cam.aspect) * 2.6;
      cam.position.set(0, 3.0, dist);
      cam.lookAt(0, 0.7, 0);
      cam.updateProjectionMatrix();
    }
  }, [toyItems]);

  // Pointer Interaction Raycasting
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!rendererRef.current || !cameraRef.current || !toyRootRef.current) return;
    const container = containerRef.current;
    if (!container) return;

    const r = container.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(pointer, cameraRef.current);
    const hits = raycaster.intersectObjects(toyRootRef.current.children, true);

    if (hits.length > 0) {
      // Find top-level toy group
      let curr: THREE.Object3D | null = hits[0].object;
      let toyGroup: THREE.Group | null = null;
      while (curr) {
        if (curr.userData && curr.userData.isToy) {
          toyGroup = curr as THREE.Group;
          break;
        }
        curr = curr.parent;
      }

      if (toyGroup) {
        const uData = toyGroup.userData as ToyUserData;
        onTapToy(uData.index, uData);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`board3d ${shakeBoard ? "shake" : ""}`}
      onPointerDown={handlePointerDown}
    >
      <div className="tapcue" id="tapcue">
        ketuk satu per satu
      </div>
      <div className={`flash-overlay ${flashOverlay ? "on" : ""}`} />
    </div>
  );
};

export function addBadgeToToyGroup(toyGroup: THREE.Group, count: number): void {
  const spr = createBadgeSprite(count);
  spr.position.set(0, 1.62, 0);
  toyGroup.add(spr);
  toyGroup.userData.badge = spr;
}
