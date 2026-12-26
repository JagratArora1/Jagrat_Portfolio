/* eslint-disable react/no-unknown-property, react/prop-types */
// The two downloaded models (credited in the footer): the desktop PC waiting
// behind the vault door, and the planet beside the contact form.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

import { dialScale, planarUVs } from "./engraving";
import { DEPTH, measure, sectionProgress, slotElement } from "./layout";
import { input } from "./input";
import { phase } from "./math";

// Centres a model and works out the scale that makes it 1 unit across.
const useUnitModel = (url) => {
  const { scene } = useGLTF(url);
  return useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const extent = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    return { scene, centre, scale: 1 / Math.max(extent.x, extent.y, extent.z) };
  }, [scene, url]); // eslint-disable-line react-hooks/exhaustive-deps
};

// Renders its children once the PC has loaded, so their downloads start after it.
export const AfterComputer = ({ children }) => {
  useGLTF("/desktop_pc/scene.glb");
  return children;
};

const Unit = ({ model }) => (
  <group scale={model.scale}>
    <primitive object={model.scene} position={model.centre.clone().negate()} />
  </group>
);

export const Computer = ({ still }) => {
  const root = useRef();
  const model = useUnitModel("/desktop_pc/scene.glb");
  useFrame(({ size, clock }) => {
    const slot = measure("computer", size);
    const p = sectionProgress(slotElement("computer")?.closest("section"), size.height);
    const arrive = phase(p, 0.5, 1);
    root.current.visible = Boolean(slot) && p > 0.36;
    if (!root.current.visible) return;
    const back = (1 - arrive) * 16;
    root.current.position.set(slot.x, slot.y - back * 0.02, -DEPTH - back);
    root.current.scale.setScalar(Math.min(slot.width, slot.height * 1.5));
    root.current.rotation.set(
      0.1 - input.py * 0.06,
      Math.PI * 1.36 - (1 - arrive) * 0.9 + input.px * 0.25 + (still ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.04),
      0
    );
  });
  return (
    <group ref={root}>
      <Unit model={model} />
      <pointLight position={[0.2, 1.2, 3]} intensity={60} distance={14} />
      <pointLight position={[-3, 2, 1]} intensity={30} distance={12} color="#ffd9a3" />
    </group>
  );
};

const RINGS = [
  { radius: 0.4, tilt: [1.25, 0.2, 0], speed: 0.16 },
  { radius: 0.45, tilt: [1.75, -0.35, 0], speed: -0.11 },
  { radius: 0.5, tilt: [1.45, 0.55, 0], speed: 0.07 },
];

export const Planet = ({ colors, still }) => {
  const root = useRef();
  const globe = useRef();
  const rings = useRef([]);
  const angle = useRef(0);
  const model = useUnitModel("/planet/scene.glb");
  const parts = useMemo(
    () =>
      RINGS.map(({ radius }) => ({
        face: planarUVs(new THREE.RingGeometry(radius - 0.032, radius, 160), radius),
        scale: dialScale({ ticks: 120, major: 10, inner: 1 - 0.032 / radius, color: "#ffffff", size: 1024 }),
      })),
    []
  );

  useFrame(({ size }, delta) => {
    const slot = measure("planet", size);
    root.current.visible = Boolean(slot);
    if (!slot) return;
    root.current.position.set(slot.x, slot.y, -DEPTH);
    root.current.scale.setScalar(Math.min(slot.width, slot.height));
    root.current.rotation.set(0.15 - input.py * 0.15, input.px * 0.2, 0);
    if (!still) angle.current += delta;
    globe.current.rotation.y = angle.current * 0.2 + slot.travel * 3 + input.spin.planet;
    // The rings close in from open orbits as the section arrives.
    const settle = 1 - phase(slot.travel, 0.05, 0.5);
    rings.current.forEach((ring, i) => {
      const { tilt, speed } = RINGS[i];
      ring.rotation.set(tilt[0] + settle * (1.6 - i), tilt[1] + settle * (i - 1), 0);
      ring.children[0].rotation.z = angle.current * speed + input.spin.planet * (i + 1) * 0.4;
    });
  });

  return (
    <group ref={root}>
      <group ref={globe} scale={0.64}>
        <Unit model={model} />
      </group>
      {RINGS.map((ring, i) => (
        <group key={ring.radius} ref={(group) => { rings.current[i] = group; }}>
          <group>
            <mesh geometry={parts[i].face}>
              <meshStandardMaterial color={i === 1 ? colors.brass : colors.steel} metalness={0.45} roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
            <mesh geometry={parts[i].face} position-z={0.001}>
              <meshBasicMaterial map={parts[i].scale} color={colors.ink} transparent side={THREE.DoubleSide} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
