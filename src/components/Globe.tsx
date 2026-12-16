"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

// EDIT: home base and the cities the arcs reach (lat, lon).
const HOME = { name: "Chicago", lat: 41.88, lon: -87.63 };
const CITIES = [
  { name: "Los Angeles", lat: 34.05, lon: -118.24 },
  { name: "New York", lat: 40.71, lon: -74.0 },
  { name: "Atlanta", lat: 33.75, lon: -84.39 },
  { name: "Toronto", lat: 43.65, lon: -79.38 },
  { name: "London", lat: 51.5, lon: -0.12 },
  { name: "Paris", lat: 48.85, lon: 2.35 },
  { name: "Lagos", lat: 6.52, lon: 3.37 },
  { name: "São Paulo", lat: -23.55, lon: -46.63 },
  { name: "Tokyo", lat: 35.68, lon: 139.69 },
];
const R = 1.5; // globe radius
const DOTS = 14000; // EDIT: how dense the dot grid is (only land dots are kept)

// Rough continent outlines (lon, lat): enough for the dots to read as
// Earth, not a survey map.
const LAND: [number, number][][] = [
  [[-168,66],[-140,70],[-110,73],[-85,70],[-75,62],[-62,58],[-55,50],[-66,44],[-75,35],[-81,25],[-90,29],[-97,26],[-97,18],[-88,15],[-83,9],[-78,8],[-92,14],[-105,20],[-112,30],[-117,33],[-124,40],[-125,48],[-135,58],[-150,60],[-165,60]],
  [[-55,60],[-43,60],[-20,70],[-18,80],[-40,83],[-60,80],[-70,77],[-55,68]],
  [[-80,9],[-72,12],[-60,10],[-50,0],[-35,-6],[-39,-14],[-48,-26],[-58,-38],[-65,-55],[-72,-50],[-75,-40],[-71,-18],[-81,-5]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,54],[8,57],[5,62],[12,66],[20,70],[30,71],[40,67],[45,55],[40,45],[30,45],[28,41],[22,37],[15,38],[12,44],[8,44],[3,42],[-5,36]],
  [[-6,50],[2,51],[0,53],[-2,57],[-5,58],[-6,55],[-4,53],[-5,52]],
  [[-17,15],[-17,21],[-10,30],[-6,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[42,-2],[40,-15],[35,-25],[20,-35],[18,-30],[12,-17],[13,-5],[9,4],[-8,5],[-15,10]],
  [[30,45],[40,45],[45,55],[40,67],[60,70],[80,73],[100,77],[130,72],[160,70],[180,66],[175,62],[160,58],[155,50],[142,46],[135,43],[130,35],[122,30],[120,22],[108,20],[105,10],[100,13],[98,8],[93,20],[88,22],[80,15],[77,8],[72,20],[66,25],[57,25],[52,17],[44,13],[38,20],[35,32],[30,36],[27,40]],
  [[130,31],[136,34],[141,36],[142,41],[145,44],[141,45],[139,39],[133,34]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[131,-31],[115,-34]],
  [[95,5],[105,-6],[115,-8],[125,-9],[141,-9],[141,-2],[130,0],[118,5],[110,2],[103,1]],
  [[44,-25],[47,-15],[50,-15],[48,-24]],
  [[166,-46],[174,-41],[178,-38],[173,-35],[170,-44]],
];
function onLand(lon: number, lat: number) {
  if (lat < -68) return true; // Antarctica
  for (const poly of LAND) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
    }
    if (inside) return true;
  }
  return false;
}

function toVec(lat: number, lon: number, r = R) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** The site's text colour, kept in step with the light/dark switch. */
function useInk() {
  const [ink, setInk] = useState("#ffffff");
  useEffect(() => {
    const read = () => setInk(getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "#ffffff");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => mo.disconnect();
  }, []);
  return ink;
}

function Arc({ to, ink, delay }: { to: THREE.Vector3; ink: string; delay: number }) {
  const from = useMemo(() => toVec(HOME.lat, HOME.lon), []);
  const curve = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const lift = 1 + Math.min(from.distanceTo(to), 2.2) * 0.2;
    mid.normalize().multiplyScalar(R * lift);
    return new THREE.QuadraticBezierCurve3(from, mid, to);
  }, [from, to]);
  const points = useMemo(() => curve.getPoints(64), [curve]);
  const pulse = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = ((clock.elapsedTime * 0.35 + delay) % 1 + 1) % 1;
    pulse.current?.position.copy(curve.getPoint(t));
  });
  return (
    <group>
      <Line points={points} color={ink} lineWidth={1} transparent opacity={0.45} />
      <mesh ref={pulse}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshBasicMaterial color={ink} />
      </mesh>
      <mesh position={to}>
        <sphereGeometry args={[0.028, 12, 12]} />
        <meshBasicMaterial color={ink} />
      </mesh>
    </group>
  );
}

function World({ ink }: { ink: string }) {
  const group = useRef<THREE.Group>(null);
  const dots = useMemo(() => {
    // evenly spread dots (Fibonacci sphere), kept where there's land
    const keep: number[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < DOTS; i++) {
      const y = 1 - (i / (DOTS - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      const x = Math.cos(th) * rad;
      const z = Math.sin(th) * rad;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = ((((Math.atan2(z, -x) * 180) / Math.PI - 180) % 360) + 540) % 360 - 180;
      if (onLand(lon, lat)) keep.push(x * R, y * R, z * R);
    }
    const pos = new Float32Array(keep);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const ends = useMemo(() => CITIES.map((c) => toVec(c.lat, c.lon)), []);
  const home = useMemo(() => toVec(HOME.lat, HOME.lon), []);
  return (
    <group ref={group} rotation={[0.35, -0.25, 0]}>
      {/* a dark core so the far side's dots read fainter */}
      <mesh>
        <sphereGeometry args={[R * 0.985, 48, 48]} />
        <meshBasicMaterial color={ink === "#ffffff" || ink === "#fff" ? "#000000" : "#ffffff"} transparent opacity={0.82} />
      </mesh>
      <points geometry={dots}>
        <pointsMaterial color={ink} size={0.02} sizeAttenuation transparent opacity={0.8} />
      </points>
      {ends.map((v, i) => (
        <Arc key={i} to={v} ink={ink} delay={i / ends.length} />
      ))}
      {/* home: a slightly bigger dot with a ring */}
      <mesh position={home}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color={ink} />
      </mesh>
    </group>
  );
}

/**
 * The Global Impact globe: a dotted sphere with arcs from Chicago out to
 * the cities the work reaches, pulses running along them. It turns on its
 * own; on a mouse you can spin it.
 */
export default function Globe({ className = "" }: { className?: string }) {
  const ink = useInk();
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setFine(window.matchMedia("(pointer: fine)").matches));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div className={className}>
      <Canvas camera={{ position: [0, 0, 4.6], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <World ink={ink} />
        {/* EDIT: autoRotateSpeed = how fast it turns */}
        <OrbitControls enableZoom={false} enablePan={false} enableRotate={fine} autoRotate autoRotateSpeed={0.6} rotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
