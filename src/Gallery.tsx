import { useAnatomy } from "./Anatomy";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useEffect, useRef, useState } from "react";
import type { Subject } from "./subjects";
const tau = Math.PI * 2;
const lessons: Record<number, string[]> = {
  1: [
    "Bell contraction",
    "A narrower bell pushes water away. Compare the flexible bell with the thin trailing tentacles.",
  ],
  7: [
    "Reach",
    "Spread the eight arms and rotate underneath to find the rows of suckers.",
  ],
  5: [
    "Fin stroke",
    "Move the fins through a stroke. Turn the ray over to see the mouth and paired cephalic fins.",
  ],
};
function build(id: number, g: T.Group, u: number) {
  function mesh(
    geo: T.BufferGeometry,
    c: number,
    x = 0,
    y = 0,
    z = 0,
    opacity = 1,
  ) {
    const m = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        color: c,
        side: T.DoubleSide,
        roughness: 0.69,
        transparent: opacity < 1,
        opacity,
        depthWrite: opacity === 1,
      }),
    );
    m.position.set(x, y, z);
    g.add(m);
    return m;
  }
  function oval(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
    c: number,
  ) {
    const m = mesh(new T.SphereGeometry(1, 32, 20), c, x, y, z);
    m.scale.set(a, b, d);
    return m;
  }
  function cord(pts: number[][], r: number, c: number) {
    return mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(pts.map(([x, y, z]) => new T.Vector3(x, y, z))),
        40,
        r,
        9,
        false,
      ),
      c,
    );
  }
  function ring(n: number, f: (a: number, i: number) => void) {
    for (let i = 0; i < n; i++) f((tau * i) / n, i);
  }
  if (id === 1) {
    const r = 1.17 - u * 0.42;
    const bell = mesh(
      new T.SphereGeometry(1, 52, 24, 0, tau, 0, 1.72),
      0xffac98,
      0,
      0.48,
      0,
      0.62,
    );
    bell.scale.set(r, 0.72 + u * 0.34, r);
    ring(24, (a, i) => {
      const p = Array.from({ length: 16 }, (_, j) => [
        Math.cos(a) * r * 0.96 + 0.07 * Math.sin(j * 0.8 + i),
        0.38 - j * (0.085 + 0.03 * Math.cos(i * 4)),
        Math.sin(a) * r * 0.96 + 0.07 * Math.cos(j * 0.8 + i),
      ]);
      cord(p, 0.011, 0xffc5ac);
    });
    ring(4, (a) =>
      cord(
        Array.from({ length: 12 }, (_, j) => [
          0.28 * Math.cos(a + j * 0.35),
          0.7 - j * 0.17,
          0.28 * Math.sin(a + j * 0.35),
        ]),
        0.087,
        0xff8761,
      ),
    );
  } else if (id === 7) {
    oval(0, 0.63, -0.18, 0.65, 0.8, 0.66, 0xb14528);
    oval(0, 0.14, 0, 0.62, 0.47, 0.59, 0xd8653b);
    for (const x of [-0.37, 0.37]) {
      oval(x, 0.32, 0.44, 0.17, 0.17, 0.14, 0xffc276);
      oval(x, 0.34, 0.56, 0.109, 0.035, 0.04, 0x271214);
    }
    const suckers = new T.InstancedMesh(
      new T.SphereGeometry(1, 9, 6),
      new T.MeshStandardMaterial({ color: 0xffb28e }),
      176,
    );
    let count = 0;
    ring(8, (a, i) => {
      const points = [];
      for (let j = 0; j < 32; j++) {
        const t = j / 31,
          l = 0.32 + (0.85 + u * 0.66) * t,
          b = a + 0.16 * Math.sin(t * 6 + i),
          x = l * Math.cos(b),
          z = l * Math.sin(b),
          y = -0.12 - 0.6 * Math.sin(t * 2.2) + 0.19 * Math.sin(t * 6 + i),
          r = 0.17 - 0.139 * t;
        points.push(new T.Vector3(x, y, z));
        if (j % 3 === 0)
          for (const d of [-1, 1])
            suckers.setMatrixAt(
              count++,
              new T.Matrix4()
                .makeScale(r * 0.34, 0.024, r * 0.34)
                .setPosition(
                  x + d * r * 0.45 * Math.sin(b),
                  y - r * 0.83,
                  z - d * r * 0.45 * Math.cos(b),
                ),
            );
      }
      const geom = new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        40,
        1,
        12,
        false,
      );
      const pos = geom.attributes.position;
      for (let k = 0; k <= 40; k++) {
        const center = new T.Vector3();
        for (let j = 0; j < 12; j++)
          center.add(new T.Vector3().fromBufferAttribute(pos, k * 13 + j));
        center.multiplyScalar(1 / 12);
        for (let j = 0; j <= 12; j++) {
          const index = k * 13 + j,
            v = new T.Vector3()
              .fromBufferAttribute(pos, index)
              .sub(center)
              .multiplyScalar(0.17 - (0.139 * k) / 40)
              .add(center);
          pos.setXYZ(index, v.x, v.y, v.z);
        }
      }
      geom.computeVertexNormals();
      mesh(geom, 0xd55a32);
    });
    g.add(suckers);
  } else {
    oval(0, 0, 0, 0.66, 0.23, 1.06, 0x225375);
    oval(0, -0.105, 0, 0.61, 0.16, 1.02, 0xd4ebe9);
    oval(0, -0.06, 0.97, 0.35, 0.073, 0.09, 0x001220);
    cord(
      [
        [0, 0, -0.8],
        [0, -0.06, -1.35],
        [0.15, 0, -2],
      ],
      0.035,
      0x305574,
    );
    for (const sign of [-1, 1]) {
      oval(0.42 * sign, 0.01, 1, 0.093, 0.09, 0.45, 0x4b8391).rotation.y =
        -sign * 0.24;
      oval(0.52 * sign, 0.07, 0.69, 0.065, 0.065, 0.069, 0x011020);
      const wing = new T.PlaneGeometry(1, 1, 35, 18),
        p = wing.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = p.getX(i) + 0.5,
          v = p.getY(i);
        p.setXYZ(
          i,
          sign * (0.28 + t * 1.7),
          (u - 0.5) * 1.85 * t * t + 0.095 * Math.cos(v * Math.PI) * (1 - t),
          v * 1.65 * (1 - t ** 1.25) - 0.39 * t,
        );
      }
      wing.computeVertexNormals();
      mesh(wing, 0x397491);
    }
    g.rotation.x = 0.85;
  }
}
export default function Gallery({ s }: { s: Subject }) {
  const anatomy = useAnatomy(s.id);
  const canvas = useRef<HTMLCanvasElement>(null),
    [value, V] = useState(42),
    [failed, F] = useState(false);
  const update = useRef((n: number) => {});
  useEffect(() => {
    const c = canvas.current!;
    let r: T.WebGLRenderer;
    try {
      r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true });
    } catch {
      F(true);
      return;
    }
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(38, 1, 0.1, 60),
      controls = new OrbitControls(cam, c);
    cam.position.z = 6;
    controls.update();
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 10;
    const lamp = new T.DirectionalLight(0xfff6ec, 3),
      group = new T.Group();
    scene.add(group, lamp, new T.HemisphereLight(0xe8faff, 0x91b1db, 1.8));
    lamp.position.set(3, 4, 5);
    const draw = () => r.render(scene, cam);
    function clear() {
      group.children.forEach((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose();
        if (obj instanceof T.Mesh) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      group.clear();
    }
    const cut = anatomy.mount(scene, group, controls, draw);
    let raf = 0;
    update.current = (n) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        clear();
        build(s.id, group, n / 100);
        cut.shade();
        draw();
      });
    };
    update.current(value);
    const obs = new ResizeObserver(() => {
      if (!c.clientWidth) return;
      r.setSize(c.clientWidth, c.clientHeight, false);
      cam.aspect = c.clientWidth / c.clientHeight;
      cam.updateProjectionMatrix();
      draw();
    });
    obs.observe(c);
    controls.addEventListener("change", draw);
    return () => {
      cancelAnimationFrame(raf);
      cut.dispose();
      obs.disconnect();
      controls.dispose();
      clear();
      r.dispose();
    };
  }, [s.id]);
  return (
    <>
      <small>Interactive model</small>
      <h2>{s.name}</h2>
      {failed ? (
        <p>Enable WebGL for 3D. The illustrated guide is still available.</p>
      ) : (
        <>
          <canvas className="model" ref={canvas} />
          {anatomy.panel}
          {!anatomy.inside && (
            <label>
              {lessons[s.id][0]}
              <input
                type="range"
                value={value}
                onChange={(e) => {
                  V(+e.target.value);
                  update.current(+e.target.value);
                }}
              />
            </label>
          )}
        </>
      )}
      <p>{lessons[s.id][1]}</p>
      <p className="sub">
        Simplified teaching model. Shapes, colours and scales are illustrative.
      </p>
    </>
  );
}
