import { useAnatomy } from "./Anatomy";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
export default function Model() {
  const ref = useRef<HTMLCanvasElement>(null);
  const anatomy = useAnatomy(0);
  const inside = false;
  const [failed, F] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      F(true);
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(1.5, 5.2, 5.4);
    const control = new OrbitControls(camera, canvas);
    control.enablePan = false;
    control.minDistance = 4;
    control.maxDistance = 12;
    const key = new T.DirectionalLight(0xfff7df, 3);
    key.position.set(3, 5, 2);
    scene.add(key, new T.HemisphereLight(0xcdefff, 0x446677, 2));
    function shape(
      x: number,
      y: number,
      z: number,
      a: number,
      b: number,
      c: number,
      color: number,
      angle = 0,
      ghost = false,
    ) {
      const mat = new T.MeshStandardMaterial({
        color,
        transparent: ghost,
        opacity: ghost ? 0.2 : 1,
        depthWrite: !ghost,
      });
      const mesh = new T.Mesh(new T.SphereGeometry(1, 28, 16), mat);
      mesh.position.set(x, y, z);
      mesh.scale.set(a, b, c);
      mesh.rotation.y = angle;
      outer.add(mesh);
      return mesh;
    }
    const outer = new T.Group();
    scene.add(outer);
    const skin = 0x568576;
    shape(0, 0, 0, 0.96, 0.46, 1.32, 0x8c8641, 0, inside);
    shape(0, -0.18, 0, 0.88, 0.28, 1.21, 0xe7d59c, 0, inside);
    shape(0, 0.01, 1.23, 0.22, 0.21, 0.56, skin, 0, inside);
    shape(0, 0.08, 1.61, 0.34, 0.26, 0.39, skin, 0, inside);
    shape(0, 0, -1.28, 0.09, 0.09, 0.25, skin);
    for (const side of [-1, 1]) {
      shape(0.23 * side, 0.2, 1.79, 0.066, 0.066, 0.066, 0x11232b);
      shape(1.22 * side, 0, 0.25, 0.29, 0.115, 1.09, skin, -side * 0.7);
      shape(0.72 * side, -0.12, -1.08, 0.225, 0.12, 0.52, skin, -side * 0.49);
      for (let j = -2; j <= 2; j++)
        shape(
          side * 0.51,
          0.367 - 0.042 * j * j,
          j * 0.36,
          0.22,
          0.034,
          0.225,
          0x645c32,
        );
    }
    for (let j = -2; j <= 2; j++)
      shape(0, 0.455 - 0.043 * j * j, j * 0.4, 0.315, 0.04, 0.234, 0x74622e);
    function draw() {
      renderer.render(scene, camera);
    }
    const obs = new ResizeObserver(() => {
      if (!canvas.clientWidth) return;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      draw();
    });
    obs.observe(canvas);
    const cut = anatomy.mount(scene, outer, control, draw);
    control.addEventListener("change", draw);
    return () => {
      cut.dispose();
      obs.disconnect();
      control.dispose();
      scene.traverse((m) => {
        if (m instanceof T.Mesh) {
          m.geometry.dispose();
          m.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [inside]);
  return (
    <>
      <small>3D teaching model</small>
      <h2>Under the shell</h2>
      <p>Drag to rotate. Pinch or scroll to zoom.</p>
      {failed ? (
        <p>Enable WebGL to display this model.</p>
      ) : (
        <canvas className="model" ref={ref} />
      )}
      {!failed && anatomy.panel}
    </>
  );
}
