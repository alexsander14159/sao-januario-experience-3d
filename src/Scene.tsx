import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef, useLayoutEffect, useMemo } from "react";
import type { OrbitControls as Orbit } from "three-stdlib";
import * as T from "three";
import { stadium, lights } from "./model";
import { sectors, historyPoints } from "./data";
import { nearestLocation, type Location, type SeatChoice } from "./locations";
import { paint } from "./textures";
import { Landmark } from "lucide-react";
type Props = {
  night: boolean;
  view: number;
  mode: string;
  select: (i: number, choice?: SeatChoice) => void;
  location?: Location;
  action: { kind: string };
  compare?: boolean;
};
const original = stadium();
const glow = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.22, "#d5eaffaa");
  g.addColorStop(1, "#bfdcff00");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
// A câmera do Three é um objeto mutável externo ao estado do React.
/* oxlint-disable react/immutability */
function World({
  night,
  view,
  location,
  mode,
  select,
  action,
  compare,
  pins,
}: Props & { pins: React.RefObject<(HTMLButtonElement | null)[]> }) {
  const scene = useMemo(() => {
    return original.clone();
  }, []);
  const controls = useRef<Orbit>(null);
  const { camera, size, invalidate } = useThree();
  const flight = useRef<null | {
    start: T.Vector3;
    end: T.Vector3;
    from: T.Vector3;
    to: T.Vector3;
    t: number;
    fov: number;
  }>(null);
  const seat = view >= 0;
  const aspect = size.width / size.height;
  const previous = useRef<object>(null);
  useLayoutEffect(() => {
    const o = controls.current!;
    const p = camera as T.PerspectiveCamera;
    const zoom = previous.current !== action && action.kind !== "reset";
    previous.current = action;
    // Na arquibancada, o alvo fica a poucos centímetros dos olhos para girar no lugar.
    const eye = seat
      ? new T.Vector3(...(location?.eye ?? sectors[view].eye))
      : new T.Vector3(106, 161, 246).multiplyScalar(
          Math.max(0.806, (size.width < 650 ? 1.06 : 1.29) / aspect),
        );
    const target = seat
      ? eye.clone().lerp(new T.Vector3(0, 1, 0), 0.002)
      : new T.Vector3(-9, -2, 0);
    if (zoom && !seat) {
      eye
        .copy(camera.position)
        .sub(o.target)
        .multiplyScalar(action.kind === "+" ? 0.78 : 1.28)
        .add(o.target);
      target.copy(o.target);
    }
    if (!camera.userData.init || compare) {
      flight.current = null;
      o.enabled = true;
      camera.position.copy(eye);
      o.target.copy(target);
      p.fov = seat ? 75 : 35;
      p.updateProjectionMatrix();
      o.update();
      camera.userData.init = true;
      invalidate();
      return;
    }
    flight.current = {
      start: camera.position.clone(),
      end: eye,
      from: o.target.clone(),
      to: target,
      t: 0,
      fov: p.fov,
    };
    o.enabled = false;
    invalidate();
  }, [size.width, aspect, view, location?.row, location?.place, action, camera, compare, invalidate, seat]);
  useFrame((_, dt) => {
    const f = flight.current;
    if (!f) return;
    const o = controls.current!,
      p = camera as T.PerspectiveCamera;
    f.t = Math.min(
      1,
      f.t + Math.min(dt, 0.12) * (action.kind === "reset" ? 1 : 3),
    );
    const k = f.t * f.t * (3 - 2 * f.t);
    // Passa pela frente da cobertura antes de entrar na área social.
    const inner = seat ? f.end : f.start;
    if (
      inner.z > 44 &&
      inner.z < 60 &&
      inner.y < 13 &&
      f.fov !== (seat ? 75 : 35)
    ) {
      const t = seat ? k : 1 - k;
      const outer = seat ? f.start : f.end;
      const via = new T.Vector3(inner.x, 12, 30);
      if (t < 0.68) camera.position.lerpVectors(outer, via, t / 0.68);
      else camera.position.lerpVectors(via, inner, (t - 0.68) / 0.32);
      o.target.lerpVectors(
        seat ? f.from : f.to,
        seat ? f.to : f.from,
        Math.max(0, (t - 0.68) / 0.32),
      );
    } else {
      camera.position.lerpVectors(f.start, f.end, k);
      o.target.lerpVectors(f.from, f.to, k);
    }
    p.fov = T.MathUtils.lerp(f.fov, seat ? 75 : 35, k);
    p.updateProjectionMatrix();
    o.update();
    if (f.t === 1) {
      flight.current = null;
      o.enabled = true;
    }
    invalidate();
  });
  useFrame(() => {
    if (seat) return;
    camera.updateMatrixWorld();
    (history ? historyPoints : sectors).forEach(({ eye }, i) => {
      const el = pins.current[i];
      if (!el) return;
      const v = new T.Vector3(...eye).project(camera);
      const mobile = size.width < 650;
      const offset = mobile && !history ? [0, 12, -14, 0, 14][i] : 0;
      el.style.left =
        Math.max(
          el.offsetWidth / 2 + 3,
          Math.min(
            size.width - el.offsetWidth / 2 - 3,
            ((v.x + 1) * size.width) / 2 + offset,
          ),
        ) + "px";
      el.style.top =
        ((1 - v.y) * size.height) / 2 +
        (mobile && !history && i === 3 ? 44 : 0) +
        "px";
      el.style.visibility = v.z > 1 ? "hidden" : "visible";
    });
  });
  const history = mode === "history";
  return (
    <>
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping={false}
        enablePan={!seat}
        enableZoom={!seat}
        minDistance={0.05}
        maxDistance={1800}
        maxPolarAngle={seat ? 2.45 : 1.55}
      />
      {seat && (
        <color attach="background" args={[night ? "#10182a" : "#a6ceec"]} />
      )}
      <hemisphereLight
        args={[night ? "#afc9ff" : "#fffaff", "#9d9286", night ? 0.63 : 1.75]}
      />
      <directionalLight
        position={[45, 100, 80]}
        intensity={night ? 0.12 : 2.05}
        castShadow={!night && !compare}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-125}
        shadow-camera-right={125}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-normalBias={0.12}
      />
      {night &&
        lights.map(([x, z]) => (
          <group key={x + "_" + z}>
            <spotLight
              position={[x, 38, z]}
              angle={0.79}
              penumbra={0.72}
              intensity={11800}
              color="#e5f5ff"
            />
            <sprite position={[x * 0.97, 38, z * 0.97]} scale={[34, 27, 1]}>
              <spriteMaterial
                map={glow}
                blending={T.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}
      <primitive
        object={scene}
        dispose={null}
        onClick={(e: {
          delta: number;
          object: T.Object3D;
          point: T.Vector3;
          stopPropagation: () => void;
        }) => {
          // Ignora arrastos e áreas sem setor.
          e.stopPropagation();
          const id = e.object.userData.sector;
          if (!seat && mode === "map" && e.delta < 5 && id >= 0)
            select(id, nearestLocation(id, e.point));
        }}
      />
    </>
  );
}
/* oxlint-enable react/immutability */
export default function Scene(props: Props) {
  const pins = useRef<(HTMLButtonElement | null)[]>([]);
  const history = props.mode === "history";
  return (
    <>
      <Canvas
        frameloop="demand"
        shadows="percentage"
        dpr={[1, 1.6]}
        camera={{ near: 0.035, far: 2200, fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <World {...props} pins={pins} />
      </Canvas>
      {props.view < 0 &&
        props.mode !== "free" &&
        (history ? historyPoints : sectors).map(({ name }, i) => (
          <button
            key={name}
            ref={(el) => {
              pins.current[i] = el;
            }}
            className="pin"
            onClick={() => props.select(i)}
          >
            {history ? <Landmark size={15} /> : <i />}
            {name}
          </button>
        ))}
    </>
  );
}
