/* eslint-disable react/no-unknown-property, react/prop-types */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";

import { DEPTH, measure } from "./layout";
import { input } from "./input";
import { phase } from "./math";
import { AXIS, keyGeometry } from "./lockParts";

// Testimonials: like a deposit box, it takes two people's keys, turned together.
const TwoKeys = ({ colors }) => {
  const root = useRef();
  const left = useRef();
  const right = useRef();
  const barrel = useRef();
  const geometry = useMemo(() => keyGeometry().translate(0, -AXIS, 0), []);

  useFrame(({ size }) => {
    const slot = measure("keys", size);
    root.current.visible = Boolean(slot);
    if (!slot) return;
    root.current.position.set(slot.x, slot.y, -DEPTH);
    root.current.scale.setScalar(Math.min(slot.width / 2.5, slot.height / 0.75));
    root.current.rotation.set(0.25 - input.py * 0.15, input.px * 0.18, 0);
    const inserted = phase(slot.travel, 0.12, 0.46);
    const turned = phase(slot.travel, 0.44, 0.7);
    left.current.position.x = -0.42 - (1 - inserted) * 1.3;
    right.current.position.x = 0.42 + (1 - inserted) * 1.3;
    left.current.rotation.x = turned * Math.PI;
    right.current.rotation.x = turned * Math.PI;
    barrel.current.rotation.x = turned * Math.PI;
  });

  return (
    <group ref={root}>
      <group ref={left}>
        <mesh geometry={geometry}>
          <meshStandardMaterial color={colors.steel} metalness={0.8} roughness={0.34} />
        </mesh>
      </group>
      <group ref={right}>
        <mesh geometry={geometry} rotation-y={Math.PI}>
          <meshStandardMaterial color={colors.brass} metalness={0.7} roughness={0.36} />
        </mesh>
      </group>
      <group ref={barrel}>
        <mesh rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.2, 0.2, 0.62, 64]} />
          <meshStandardMaterial color={colors.enamel} metalness={0.7} roughness={0.32} />
        </mesh>
        {[-0.31, -0.12, 0.12, 0.31].map((x) => (
          <mesh key={x} position-x={x} rotation-y={Math.PI / 2}>
            <torusGeometry args={[0.2, 0.022, 20, 64]} />
            <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.22} />
          </mesh>
        ))}
        <mesh position-z={0.2}>
          <boxGeometry args={[0.16, 0.03, 0.03]} />
          <meshStandardMaterial color={colors.mark} emissive={colors.mark} emissiveIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
};

export default TwoKeys;
