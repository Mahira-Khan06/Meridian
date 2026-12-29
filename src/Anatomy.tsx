import * as T from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { useRef, useState } from "react";
const explanations: Record<number, string[]> = {
  0: [
    "Surface breath",
    "Air moves through the trachea and branches into two lungs beneath the shell. Pink lobes expand on inhalation. Air moves out on exhalation.",
    "Heart",
    "The red heart contracts to move blood. The paired atria receive returning blood and the ventricle pumps it onward. The turtle holds its breath underwater.",
    "Food passage",
    "Follow the gold particle from the oesophagus into the stomach and coiled intestine. In adult green turtles, microbes in the hindgut help break down tough plant material. The path compresses hours of digestion into seconds.",
  ],
  1: [
    "Digestion",
    "Food moves up through the mouth into the central stomach. In this medusa, radial canals distribute nutrients toward the edge of the bell.",
    "Bell margin",
    "The ring canal joins the radial canals around the bell. Follow the gold dots from the centre to the rim. Jellyfish have no pumping heart.",
    "Oral arms",
    "Trace prey inward along an oral arm to the mouth beneath the bell. Stinging cells help immobilise prey. Food enters the same opening that later releases undigested material.",
  ],
  5: [
    "Filter feeding",
    "Water enters through the open mouth. Watch the blue stream split across paired filter surfaces. Plankton is separated from the flow.",
    "Gills",
    "Water crosses the gills and leaves through five pairs of ventral slits. Dissolved oxygen moves into blood across thin gill surfaces. Rotate underneath.",
    "Plankton route",
    "Trace the gold particle toward the oesophagus. Filter lobes redirect suspended food away from the outgoing water. Compare the single food path with the many water paths in Filter feeding.",
  ],
  7: [
    "Gill hearts",
    "Two smaller hearts pump oxygen-poor blood toward the gills. Watch the turquoise paths lead to the paired feathery structures.",
    "Systemic heart",
    "Oxygenated blood returns from both gills to the central heart, which pumps it out to the body. Colours distinguish pathways.",
    "Jet propulsion",
    "The mantle cavity fills with water. Muscles contract and drive water out through a narrow funnel. The jet pushes the octopus in the opposite direction. Aiming the funnel changes the direction of travel.",
  ],
};
export function useAnatomy(id: number) {
  const [speed, setSpeed] = useState(1);
  const [inside, I] = useState(false),
    [part, P] = useState(0),
    [paused, S] = useState(false);
  const api = useRef({
    zoom: (v: boolean) => {},
    focus: (j: number) => {},
    speed: 1,
    part: 0,
    pause: false,
  });
  api.current.speed = speed;
  api.current.part = part;
  api.current.pause = paused;
  const info = explanations[id];
  function mount(
    scene: T.Scene,
    outer: T.Group,
    controls: OrbitControls,
    draw: () => void,
  ) {
    const inner = new T.Group();
    scene.add(inner);
    const anim: ((t: number) => void)[] = [];
    function oval(
      x: number,
      y: number,
      z: number,
      a: number,
      b: number,
      c: number,
      color: number,
      pulse = 0,
    ) {
      const m = new T.Mesh(
        new T.SphereGeometry(1, 32, 20),
        new T.MeshStandardMaterial({ color, roughness: 0.43 }),
      );
      inner.add(m);
      m.position.set(x, y, z);
      m.scale.set(a, b, c);
      if (pulse)
        anim.push((t) =>
          m.scale.set(a, b, c).multiplyScalar(1 + 0.095 * Math.sin(t * pulse)),
        );
      return m;
    }
    function tube(
      coords: number[][],
      width: number,
      color: number,
      dot: number,
      reverse = false,
    ) {
      const curve = new T.CatmullRomCurve3(
        coords.map(([x, y, z]) => new T.Vector3(x, y, z)),
      );
      const mesh = new T.Mesh(
        new T.TubeGeometry(curve, 38, width, 10, false),
        new T.MeshStandardMaterial({ color }),
      );
      inner.add(mesh);
      const bead = new T.Mesh(
        new T.SphereGeometry(width + 0.018, 12, 10),
        new T.MeshBasicMaterial({ color: dot }),
      );
      inner.add(bead);
      anim.push((t) =>
        bead.position.copy(
          curve.getPointAt(
            reverse ? (1 - Math.cos(t * 2)) * 0.5 : (t * 0.42) % 1,
          ),
        ),
      );
    }
    const ruby = 0xe64359,
      teal = 0x157f94,
      amber = 0xffce73,
      cyan = 0x92ffff;
    if (id === 0) {
      oval(0, -0.04, 0.47, 0.17, 0.15, 0.21, ruby, 6);
      tube(
        [
          [0, 0.16, 1.87],
          [0, 0.16, 1.3],
          [0, 0.16, 1],
        ],
        0.047,
        0xe9c6ae,
        cyan,
        true,
      );
      for (const k of [-1, 1]) {
        tube(
          [
            [0, 0.16, 1],
            [k * 0.24, 0.19, 0.69],
            [k * 0.33, 0.19, 0.34],
          ],
          0.043,
          0xe9c6ae,
          cyan,
          true,
        );
        oval(k * 0.37, 0.16, 0, 0.245, 0.128, 0.79, 0xed907c, 2);
        for (let j = 0; j < 7; j++)
          tube(
            [
              [k * 0.34, 0.3, 0.55 - j * 0.17],
              [k * 0.44, 0.29, 0.46 - j * 0.17],
              [k * 0.53, 0.26, 0.42 - j * 0.17],
            ],
            0.012,
            0xa84d54,
            amber,
            true,
          );
        oval(k * 0.104, 0.02, 0.6, 0.082, 0.08, 0.1, 0xb53753, 6);
        tube(
          [
            [0, -0.03, 0.38],
            [k * 0.08, 0.04, 0],
            [k * 0.1, 0, -0.8],
          ],
          0.025,
          ruby,
          amber,
        );
      }
    } else if (id === 7) {
      oval(0, 0.65, 0.06, 0.15, 0.17, 0.13, ruby, 6);
      for (const k of [-1, 1]) {
        oval(k * 0.33, 0.4, 0, 0.096, 0.105, 0.093, ruby, 6);
        for (let j = 0; j < 10; j++)
          oval(
            k * 0.34,
            0.57 + j * 0.05,
            -0.13,
            0.13 - j * 0.006,
            0.023,
            0.065,
            0xee9877,
          );
        tube(
          [
            [k * 0.33, 0.4, 0],
            [k * 0.34, 0.64, -0.05],
            [k * 0.32, 1, -0.1],
          ],
          0.03,
          teal,
          cyan,
        );
        tube(
          [
            [k * 0.32, 1, -0.1],
            [k * 0.15, 0.91, 0],
            [0, 0.7, 0.06],
          ],
          0.027,
          ruby,
          amber,
        );
      }
      tube(
        [
          [0, 0.62, 0.06],
          [0, 0.3, 0.21],
          [0, -0.25, 0.35],
        ],
        0.035,
        ruby,
        amber,
      );
    } else if (id === 5) {
      for (const k of [-1, 1])
        for (let j = 0; j < 5; j++) {
          const z = 0.6 - j * 0.16;
          oval(k * 0.33, -0.1, z, 0.145, 0.048, 0.05, 0xef8d7a);
          for (let n = 0; n < 8; n++)
            oval(
              k * (0.2 + n * 0.034),
              -0.035,
              z,
              0.009,
              0.072,
              0.024,
              0xffbd89,
            );
          tube(
            [
              [k * 0.08, 0, 0.99],
              [k * 0.11, 0.075, z + 0.14],
              [k * 0.33, 0, z],
              [k * 0.33, -0.24, z],
            ],
            0.013,
            teal,
            cyan,
          );
        }
    } else {
      oval(0, 0.68, 0, 0.27, 0.1, 0.26, 0xf37854);
      tube(
        [
          [0, -0.18, 0],
          [0, 0.25, 0],
          [0, 0.68, 0],
        ],
        0.045,
        0xec9662,
        amber,
      );
      const ring = new T.Mesh(
        new T.TorusGeometry(0.95, 0.025, 12, 70),
        new T.MeshStandardMaterial({ color: 0xffb76b }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.41;
      inner.add(ring);
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4;
        tube(
          [
            [0, 0.68, 0],
            [0.54 * Math.sin(a), 0.62, 0.54 * Math.cos(a)],
            [0.95 * Math.sin(a), 0.41, 0.95 * Math.cos(a)],
          ],
          0.023,
          0xec9662,
          amber,
        );
      }
    }
    const start = inner.children.length;
    const food = 0xc67249;
    if (id === 0) {
      oval(0.29, 0, 0.4, 0.17, 0.115, 0.27, food, 2);
      tube(
        [
          [0, 0.12, 1.85],
          [0, 0, 0.95],
          [0.29, 0.02, 0.4],
          [0.2, 0, 0.07],
          [-0.39, 0, 0.05],
          [-0.4, 0, -0.21],
          [0.39, 0, -0.29],
          [0.32, 0, -0.55],
          [0, 0, -0.64],
          [0, 0, -1],
        ],
        0.065,
        food,
        amber,
      );
    } else if (id === 5) {
      oval(0.11, 0, -0.31, 0.14, 0.1, 0.2, food, 2);
      tube(
        [
          [0, 0, 1],
          [0.17, 0, 0.55],
          [0.05, 0, 0.25],
          [0, 0, 0],
          [0.11, 0, -0.34],
        ],
        0.055,
        food,
        amber,
      );
    } else if (id === 7) {
      oval(0, 0.43, 0, 0.35, 0.42, 0.32, teal, 3);
      tube(
        [
          [0, 0.36, 0.12],
          [0.19, 0.15, 0.23],
          [0.36, 0.04, 0.35],
          [0.51, -0.05, 0.44],
          [0.88, -0.32, 0.65],
        ],
        0.064,
        teal,
        cyan,
      );
    } else {
      for (const k of [-1, 1])
        tube(
          [
            [k * 0.35, -0.67, 0],
            [k * 0.22, -0.42, 0],
            [0, -0.14, 0],
            [0, 0.22, 0],
            [0, 0.66, 0],
          ],
          0.048,
          food,
          amber,
        );
      oval(0, 0.68, 0, 0.27, 0.1, 0.26, food);
    }
    const cam = controls.object;
    const initial = cam.position.clone();
    controls.minDistance = 1.65;
    let shown = false,
      frame = 0,
      time = 0,
      last = performance.now();
    function shade() {
      outer.traverse((o) => {
        if (o instanceof T.Mesh) {
          const m = o.material;
          if (m.userData.original === undefined)
            m.userData.original = [m.transparent, m.opacity, m.depthWrite];
          const [tr, op, d] = m.userData.original;
          m.transparent = shown || tr;
          m.opacity = shown ? 0.105 : op;
          m.depthWrite = shown ? false : d;
          m.needsUpdate = true;
        }
      });
    }
    function tick(now: number) {
      if (!shown) return;
      if (!api.current.pause)
        time += (api.current.speed * Math.min(60, now - last)) / 1000;
      last = now;
      inner.children.forEach(
        (m, i) => (m.visible = i >= start === (api.current.part === 2)),
      );
      anim.forEach((fn) => fn(time));
      draw();
      frame = requestAnimationFrame(tick);
    }
    function zoom() {
      const next = controls.getDistance() < 4.65;
      if (next === shown) return;
      shown = next;
      inner.visible = shown;
      shade();
      I(shown);
      if (!shown) P(0);
      cancelAnimationFrame(frame);
      if (shown) tick(performance.now());
      else draw();
    }
    inner.visible = false;
    api.current.focus = (j) => {
      if (j !== 1) {
        api.current.zoom(true);
        return;
      }
      if (id === 0) cam.position.set(0, -2.3, 0.9);
      else if (id === 5) cam.position.set(0.45, -2.6, 1.1);
      else if (id === 7) cam.position.set(0.3, 1.1, 2.6);
      else cam.position.set(0, 3.6, 0.5);
      controls.update();
      draw();
    };
    api.current.zoom = (v) => {
      cam.position.copy(initial);
      if (v) {
        if (id === 0 || id === 5) cam.position.set(0, 3.85, 0.65);
        else cam.position.set(0, 0.62, 3.8);
      }
      controls.update();
      zoom();
      draw();
    };
    controls.addEventListener("change", zoom);
    return {
      shade,
      dispose: () => {
        controls.removeEventListener("change", zoom);
        cancelAnimationFrame(frame);
        scene.remove(inner);
        inner.traverse((o) => {
          if (o instanceof T.Mesh) {
            o.geometry.dispose();
            o.material.dispose();
          }
        });
      },
    };
  }
  const panel = (
    <>
      <div className="row">
        <button className="primary" onClick={() => api.current.zoom(!inside)}>
          {inside ? "Show exterior" : "Explore inside"}
        </button>
        {inside && (
          <button onClick={() => S(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
      {inside ? (
        <>
          <div className="row">
            {[0, 1, 2].map((j) => (
              <button
                key={j}
                className={part === j ? "active" : ""}
                onClick={() => {
                  P(j);
                  api.current.focus(j);
                }}
              >
                {info[j * 2]}
              </button>
            ))}
          </div>
          <p>{info[2 * part + 1]}</p>
          <label>
            Motion · {speed}×{" "}
            <input
              type="range"
              min=".25"
              max="2"
              step=".25"
              value={speed}
              onChange={(e) => setSpeed(+e.target.value)}
            />
          </label>
          <p className="sub">
            Schematic cutaway · motions and timing simplified.
          </p>
        </>
      ) : (
        <p>Zoom in to reveal moving internal structures. Drag to rotate.</p>
      )}
    </>
  );
  return { mount, panel, inside };
}
