/* eslint-disable react/no-unknown-property, react/prop-types */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { DEPTH, measure, sectionProgress, slotElement } from "./layout";
import { input } from "./input";
import { phase } from "./math";
import { AXIS, keyGeometry, keyHeight, PIN_LENGTH, PIN_X, REST, SHEAR, springGeometry } from "./lockParts";

// A pin-tumbler lock, cut open. Scrolling through Work Experience pushes the
// key in; each pin rides up and down over the key's teeth until all five meet
// the shear line, and the lock turns.

const TOP = 0.46;
const DRIVER = 0.1;

const Lock = ({ colors }) => {
  const root = useRef();
  const plug = useRef();
  const key = useRef();
  const line = useRef();
  const pins = useRef([]);
  const drivers = useRef([]);
  const springs = useRef([]);
  const parts = useMemo(() => ({ key: keyGeometry(), spring: springGeometry() }), []);

  useFrame(({ size }) => {
    const slot = measure("lock", size);
    root.current.visible = Boolean(slot);
    if (!slot) return;
    const p = sectionProgress(slotElement("lock")?.closest("section"), size.height);

    root.current.position.set(slot.x, slot.y, -DEPTH);
    root.current.scale.setScalar(Math.min(slot.width, slot.height * 1.15));
    root.current.rotation.set(0.12 - input.py * 0.12, -0.42 + p * 0.5 + input.px * 0.16, 0);

    const offset = -1.05 * (1 - phase(p, 0, 0.82));
    const turn = phase(p, 0.86, 0.98);
    key.current.position.x = offset;
    plug.current.rotation.x = turn * 1.15;

    PIN_X.forEach((x, i) => {
      const bottom = Math.max(REST, keyHeight(x - offset));
      const top = bottom + PIN_LENGTH[i];
      pins.current[i].position.y = bottom - AXIS;
      const driverBottom = turn > 0 ? SHEAR : top;
      drivers.current[i].position.y = driverBottom + DRIVER / 2;
      springs.current[i].position.y = driverBottom + DRIVER;
      springs.current[i].scale.y = TOP - 0.03 - driverBottom - DRIVER;
    });
    line.current.emissiveIntensity = 0.35 + turn * 2.4;
  });

  const steel = <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.24} />;
  const brass = <meshStandardMaterial color={colors.brass} metalness={1} roughness={0.26} />;
  const enamel = <meshStandardMaterial color={colors.enamel} metalness={0.6} roughness={0.36} />;

  return (
    <group ref={root}>
      {/* Body: back plate, top, and the walls between the five shafts */}
      <mesh position={[0, 0.06, -0.21]}>
        <boxGeometry args={[0.94, 0.88, 0.05]} />
        {enamel}
      </mesh>
      <mesh position={[0, TOP + 0.02, -0.06]}>
        <boxGeometry args={[0.94, 0.08, 0.25]} />
        {enamel}
      </mesh>
      {[-0.41, -0.225, -0.075, 0.075, 0.225, 0.41].map((x, i) => (
        <mesh key={x} position={[x, 0.255, -0.06]}>
          <boxGeometry args={[i === 0 || i === 5 ? 0.12 : 0.045, 0.37, 0.25]} />
          {enamel}
        </mesh>
      ))}
      <mesh position={[0, -0.34, -0.06]}>
        <boxGeometry args={[0.94, 0.08, 0.25]} />
        {enamel}
      </mesh>
      {/* Shear line */}
      <mesh position={[0, SHEAR, 0.07]}>
        <boxGeometry args={[0.94, 0.006, 0.006]} />
        <meshStandardMaterial ref={line} color={colors.mark} emissive={colors.mark} />
      </mesh>

      {PIN_X.map((x, i) => (
        <group key={x} position-x={x}>
          <mesh ref={(mesh) => { drivers.current[i] = mesh; }}>
            <cylinderGeometry args={[0.042, 0.042, DRIVER, 32]} />
            {steel}
          </mesh>
          <mesh ref={(mesh) => { springs.current[i] = mesh; }} geometry={parts.spring}>
            {steel}
          </mesh>
        </group>
      ))}

      <group ref={plug} position-y={AXIS}>
        {/* Back half of the plug, open at the front */}
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.158, 0.158, 0.94, 64, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
          <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.38} side={THREE.DoubleSide} />
        </mesh>
        <mesh position-x={-0.48} rotation-y={Math.PI / 2}>
          <torusGeometry args={[0.18, 0.026, 20, 64]} />
          {steel}
        </mesh>
        {PIN_X.map((x, i) => (
          <group key={x} position-x={x} ref={(group) => { pins.current[i] = group; }}>
            <mesh position-y={0.03 + (PIN_LENGTH[i] - 0.03) / 2}>
              <cylinderGeometry args={[0.042, 0.042, PIN_LENGTH[i] - 0.03, 32]} />
              {brass}
            </mesh>
            <mesh position-y={0.015}>
              <cylinderGeometry args={[0.042, 0.012, 0.03, 32]} />
              {brass}
            </mesh>
          </group>
        ))}
        <group ref={key}>
          <mesh geometry={parts.key} position-y={-AXIS}>
            {steel}
          </mesh>
        </group>
      </group>
    </group>
  );
};

export default Lock;
