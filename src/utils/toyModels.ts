import * as THREE from "three";
import { ToyKind } from "../types";

export const COLORS = {
  grape: 0x4a2e7f,
  berry: 0xe0447c,
  mint: 0x23bf9c,
  sky: 0x56c2e6,
  tangerine: 0xff8a3d,
  cloud: 0xfff8ee,
  stem: 0x8a6a4a,
  leaf: 0x3fae6f,
  icing: 0xffb3c7,
  dark: 0x2b1b47,
};

export function mat(c: number, flat?: boolean): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: c,
    roughness: 0.42,
    metalness: 0.02,
    flatShading: !!flat,
  });
}

export function shade(m: THREE.Mesh): THREE.Mesh {
  m.castShadow = true;
  return m;
}

export function pick<T>(a: T[]): T {
  return a[Math.floor(Math.random() * a.length)];
}

export function eye(x: number, y: number, z: number, r?: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r || 0.055, 10, 8), mat(COLORS.dark));
  m.position.set(x, y, z);
  return m;
}

export function buildApple(): THREE.Group {
  const g = new THREE.Group();
  const body = shade(new THREE.Mesh(new THREE.SphereGeometry(0.55, 26, 20), mat(pick([COLORS.berry, 0xd6314a, COLORS.mint]))));
  body.scale.set(1, 0.94, 1);
  body.position.y = 0.52;
  g.add(body);

  const stem = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 8), mat(COLORS.stem)));
  stem.position.set(0, 1.08, 0);
  stem.rotation.z = 0.22;
  g.add(stem);

  const leaf = shade(new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), mat(COLORS.leaf)));
  leaf.scale.set(1, 0.34, 0.6);
  leaf.position.set(0.2, 1.14, 0);
  leaf.rotation.z = 0.5;
  g.add(leaf);

  return g;
}

export function buildBlock(): THREE.Group {
  const g = new THREE.Group();
  const cube = shade(
    new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.92, 0.92), mat(pick([COLORS.sky, COLORS.mint, COLORS.tangerine, COLORS.berry])))
  );
  cube.position.y = 0.46;
  cube.rotation.y = (Math.random() - 0.5) * 0.6;
  g.add(cube);

  const knob = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 14), mat(COLORS.cloud)));
  knob.position.y = 0.97;
  g.add(knob);

  return g;
}

export function buildBalloon(): THREE.Group {
  const g = new THREE.Group();
  const c = pick([COLORS.tangerine, COLORS.berry, COLORS.sky, COLORS.mint]);
  const bulb = shade(new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), mat(c)));
  bulb.scale.set(1, 1.2, 1);
  bulb.position.y = 1.02;
  g.add(bulb);

  const knot = shade(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 10), mat(c)));
  knot.position.y = 0.44;
  knot.rotation.x = Math.PI;
  g.add(knot);

  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.44, 6), mat(COLORS.grape));
  str.position.y = 0.2;
  g.add(str);

  return g;
}

export function buildDonut(): THREE.Group {
  const g = new THREE.Group();
  const ring = shade(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 14, 30), mat(COLORS.stem)));
  ring.position.y = 0.42;
  ring.rotation.x = Math.PI / 2 - 0.42;
  g.add(ring);

  const icing = shade(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.19, 14, 30), mat(pick([COLORS.icing, 0xffe066, COLORS.mint]))));
  icing.position.y = 0.5;
  icing.rotation.x = Math.PI / 2 - 0.42;
  icing.scale.set(1, 1, 0.72);
  g.add(icing);

  return g;
}

export function buildGem(): THREE.Group {
  const g = new THREE.Group();
  const gem = shade(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), mat(pick([COLORS.sky, COLORS.mint, 0xb07cff]), true)));
  gem.position.y = 0.55;
  gem.rotation.set(0.4, Math.random() * Math.PI, 0.2);
  g.add(gem);

  return g;
}

export function buildStar(): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const spikes = 5;
  const outer = 0.52;
  const inner = 0.23;

  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (spikes * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 2,
  });

  const star = shade(new THREE.Mesh(geo, mat(pick([0xffd233, COLORS.tangerine]))));
  star.position.set(0, 0.62, -0.08);
  g.add(star);

  return g;
}

export function buildFish(): THREE.Group {
  const g = new THREE.Group();
  const c = pick([COLORS.sky, COLORS.tangerine, 0xffd233]);
  const body = shade(new THREE.Mesh(new THREE.SphereGeometry(0.4, 22, 16), mat(c)));
  body.scale.set(1.25, 0.9, 0.7);
  body.position.set(0.08, 0.48, 0);
  g.add(body);

  const tail = shade(new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 4), mat(c)));
  tail.position.set(-0.5, 0.5, 0);
  tail.rotation.z = Math.PI / 2;
  tail.scale.set(1, 1, 0.4);
  g.add(tail);

  const fin = shade(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 4), mat(COLORS.cloud)));
  fin.position.set(0.1, 0.82, 0);
  fin.scale.set(1, 1, 0.35);
  g.add(fin);

  g.add(eye(0.4, 0.56, 0.18, 0.05));
  g.add(eye(0.4, 0.56, -0.18, 0.05));

  return g;
}

export function buildDuck(): THREE.Group {
  const g = new THREE.Group();
  const c = 0xffd233;
  const body = shade(new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), mat(c)));
  body.scale.set(1.1, 0.9, 0.95);
  body.position.y = 0.42;
  g.add(body);

  const tail = shade(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.26, 8), mat(c)));
  tail.position.set(-0.46, 0.56, 0);
  tail.rotation.z = -0.9;
  g.add(tail);

  const head = shade(new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14), mat(c)));
  head.position.set(0.26, 0.92, 0);
  g.add(head);

  const beak = shade(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), mat(COLORS.tangerine)));
  beak.position.set(0.53, 0.88, 0);
  beak.rotation.z = -Math.PI / 2;
  g.add(beak);

  g.add(eye(0.36, 1.0, 0.15, 0.045));
  g.add(eye(0.36, 1.0, -0.15, 0.045));

  return g;
}

export function buildFlower(): THREE.Group {
  const g = new THREE.Group();
  const stem = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 8), mat(COLORS.leaf)));
  stem.position.y = 0.36;
  g.add(stem);

  const leaf = shade(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mat(COLORS.leaf)));
  leaf.scale.set(1, 0.3, 0.55);
  leaf.position.set(0.16, 0.42, 0);
  leaf.rotation.z = -0.4;
  g.add(leaf);

  const c = pick([COLORS.berry, 0xb07cff, COLORS.tangerine, COLORS.cloud]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const petal = shade(new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), mat(c)));
    petal.scale.set(1, 0.45, 1);
    petal.position.set(Math.cos(a) * 0.22, 0.86, Math.sin(a) * 0.22);
    g.add(petal);
  }

  const mid = shade(new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), mat(0xffd233)));
  mid.position.y = 0.92;
  g.add(mid);

  return g;
}

export function buildCar(): THREE.Group {
  const g = new THREE.Group();
  const c = pick([COLORS.berry, COLORS.sky, COLORS.mint, COLORS.tangerine]);
  const body = shade(new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.32, 0.54), mat(c)));
  body.position.y = 0.34;
  g.add(body);

  const cab = shade(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, 0.46), mat(COLORS.cloud)));
  cab.position.set(-0.04, 0.62, 0);
  g.add(cab);

  const wx = [0.31, -0.31];
  const wz = [0.29, -0.29];
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 2; j++) {
      const w = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 14), mat(COLORS.grape)));
      w.rotation.x = Math.PI / 2;
      w.position.set(wx[i], 0.16, wz[j]);
      g.add(w);
    }
  }

  return g;
}

export function buildBall(): THREE.Group {
  const g = new THREE.Group();
  const ball = shade(new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), mat(COLORS.cloud)));
  ball.position.y = 0.45;
  g.add(ball);

  const c = pick([COLORS.berry, COLORS.sky, COLORS.tangerine]);
  const b1 = shade(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 10, 26), mat(c)));
  b1.position.y = 0.45;
  b1.rotation.x = Math.PI / 2;
  g.add(b1);

  const b2 = shade(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 10, 26), mat(c)));
  b2.position.y = 0.45;
  b2.rotation.y = Math.PI / 2;
  g.add(b2);

  return g;
}

export function buildMushroom(): THREE.Group {
  const g = new THREE.Group();
  const stem = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.56, 14), mat(COLORS.cloud)));
  stem.position.y = 0.28;
  g.add(stem);

  const cap = shade(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      mat(pick([COLORS.berry, COLORS.tangerine]))
    )
  );
  cap.position.y = 0.55;
  cap.scale.set(1, 0.85, 1);
  g.add(cap);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat(COLORS.cloud));
    dot.position.set(Math.cos(a) * 0.26, 0.78, Math.sin(a) * 0.26);
    g.add(dot);
  }

  return g;
}

export function buildIceCream(): THREE.Group {
  const g = new THREE.Group();
  const cone = shade(new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.72, 14), mat(0xe8b169)));
  cone.position.y = 0.36;
  cone.rotation.x = Math.PI;
  g.add(cone);

  const scoop = shade(new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), mat(pick([COLORS.icing, COLORS.mint, 0xfff0b3]))));
  scoop.position.y = 0.84;
  g.add(scoop);

  const cherry = shade(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat(COLORS.berry)));
  cherry.position.y = 1.14;
  g.add(cherry);

  return g;
}

export function buildCarrot(): THREE.Group {
  const g = new THREE.Group();
  const root = shade(new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.88, 14), mat(COLORS.tangerine)));
  root.position.y = 0.44;
  root.rotation.x = Math.PI;
  g.add(root);

  for (let i = 0; i < 3; i++) {
    const leaf = shade(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 8), mat(COLORS.leaf)));
    leaf.position.set((i - 1) * 0.11, 1.02, 0);
    leaf.rotation.z = (i - 1) * 0.45;
    g.add(leaf);
  }

  return g;
}

export function buildPencil(): THREE.Group {
  const g = new THREE.Group();
  const c = pick([COLORS.sky, COLORS.berry, COLORS.mint]);
  const body = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.78, 12), mat(c)));
  body.position.y = 0.45;
  g.add(body);

  const tip = shade(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), mat(0xe8b169)));
  tip.position.y = 0.95;
  g.add(tip);

  const lead = shade(new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.08, 10), mat(COLORS.dark)));
  lead.position.y = 1.05;
  g.add(lead);

  const band = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.1, 12), mat(0xffd233)));
  band.position.y = 0.11;
  g.add(band);

  return g;
}

export function buildCup(): THREE.Group {
  const g = new THREE.Group();
  const cup = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.46, 16), mat(COLORS.cloud)));
  cup.position.y = 0.23;
  g.add(cup);

  const ridge = shade(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 20), mat(pick([COLORS.sky, COLORS.berry]))));
  ridge.position.y = 0.44;
  ridge.rotation.x = Math.PI / 2;
  g.add(ridge);

  const top = shade(new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(COLORS.icing)));
  top.position.y = 0.44;
  top.scale.set(1, 0.9, 1);
  g.add(top);

  return g;
}

export interface KindDef extends ToyKind {
  build: () => THREE.Group;
}

export const KINDS: KindDef[] = [
  { id: "apel", name: "apel", build: buildApple },
  { id: "balok", name: "balok", build: buildBlock },
  { id: "balon", name: "balon", build: buildBalloon },
  { id: "donat", name: "donat", build: buildDonut },
  { id: "permata", name: "permata", build: buildGem },
  { id: "bintang", name: "bintang", build: buildStar },
  { id: "ikan", name: "ikan", build: buildFish },
  { id: "bebek", name: "bebek", build: buildDuck },
  { id: "bunga", name: "bunga", build: buildFlower },
  { id: "mobil", name: "mobil", build: buildCar },
  { id: "bola", name: "bola", build: buildBall },
  { id: "jamur", name: "jamur", build: buildMushroom },
  { id: "es krim", name: "es krim", build: buildIceCream },
  { id: "wortel", name: "wortel", build: buildCarrot },
  { id: "pensil", name: "pensil", build: buildPencil },
  { id: "cangkir", name: "cangkir", build: buildCup },
];

export function createBadgeSprite(num: number): THREE.Sprite {
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
    ctx.fillStyle = "#3A1C67";
    ctx.fill();
    ctx.lineWidth = 11;
    ctx.strokeStyle = "#FFF6E9";
    ctx.stroke();

    ctx.fillStyle = "#FFF6E9";
    ctx.font = "700 96px 'Baloo 2', 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(num), size / 2, size / 2 + 6);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
  spr.scale.set(0.001, 0.001, 0.001);
  return spr;
}
