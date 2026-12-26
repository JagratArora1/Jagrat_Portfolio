/* eslint-disable react/no-unknown-property, react/prop-types */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { technologies } from "../constants";
import { badge, planarUVs } from "./engraving";
import { DEPTH, measure } from "./layout";
import { input } from "./input";
import { lerp } from "./math";

// The technologies as medallions around a drum. It turns with the scroll, can
// be dragged, and brings a technology to the front when its name is pointed at.

const COUNT = technologies.length;
const STEP = (Math.PI * 2) / COUNT;
const RADIUS = 0.4;
const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));

const Carousel = ({ colors, still }) => {
  const root = useRef();
  const drum = useRef();
  const medals = useRef([]);
  const angle = useRef(0);
  const lastTravel = useRef(null);
  const front = useRef(-1);

  const faces = useMemo(() => technologies.map(({ icon }) => badge(icon)), []);
  const parts = useMemo(
    () => ({
      disc: planarUVs(new THREE.CircleGeometry(0.083, 64), 0.083),
      coin: new THREE.CylinderGeometry(0.095, 0.095, 0.026, 64).rotateX(Math.PI / 2),
      rim: new THREE.TorusGeometry(0.089, 0.008, 16, 64),
    }),
    []
  );

  useFrame(({ size }, delta) => {
    const slot = measure("tech", size);
    root.current.visible = Boolean(slot);
    if (!slot) {
      lastTravel.current = null;
      return;
    }
    root.current.position.set(slot.x, slot.y, -DEPTH);
    root.current.scale.setScalar(Math.min(slot.width, slot.height * 1.9));
    root.current.rotation.set(0.3 - input.py * 0.14, 0, input.px * 0.05);

    const scrolled = lastTravel.current === null ? 0 : slot.travel - lastTravel.current;
    lastTravel.current = slot.travel;
    if (input.techTarget !== null) {
      const distance = wrap(-input.techTarget * STEP - angle.current);
      angle.current += distance * (still ? 1 : 1 - Math.exp(-delta * 6));
      input.spin.tech = 0;
    } else {
      angle.current += scrolled * 4 + input.spin.tech + (still ? 0 : delta * 0.12);
      input.spin.tech = 0;
    }
    drum.current.rotation.y = angle.current;

    let nearest = 0;
    let best = Infinity;
    medals.current.forEach((medal, i) => {
      const away = Math.abs(wrap(angle.current + i * STEP));
      if (away < best) {
        best = away;
        nearest = i;
      }
      const lift = Math.max(0, 1 - away / STEP);
      medal.scale.setScalar(lerp(medal.scale.x, 1 + lift * 0.42, 0.18));
      medal.position.z = RADIUS + lift * 0.06;
    });
    if (nearest !== front.current) {
      front.current = nearest;
      input.onTechFront?.(nearest);
    }
  });

  return (
    <group ref={root}>
      <group ref={drum}>
        {[0.13, -0.13].map((y) => (
          <mesh key={y} position-y={y} rotation-x={Math.PI / 2}>
            <torusGeometry args={[RADIUS - 0.05, 0.009, 16, 128]} />
            <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.22} />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[RADIUS - 0.055, RADIUS - 0.055, 0.22, 96, 1, true]} />
          <meshStandardMaterial color={colors.enamel} metalness={0.65} roughness={0.34} side={THREE.DoubleSide} />
        </mesh>
        {technologies.map((technology, i) => (
          <group key={technology.name} rotation-y={i * STEP}>
            <group position-z={RADIUS} ref={(group) => { medals.current[i] = group; }}>
              <mesh geometry={parts.coin}>
                <meshStandardMaterial color={colors.brass} metalness={1} roughness={0.28} />
              </mesh>
              <mesh geometry={parts.rim} position-z={0.012}>
                <meshStandardMaterial color={colors.brass} metalness={1} roughness={0.2} />
              </mesh>
              <mesh geometry={parts.disc} position-z={0.0145}>
                <meshStandardMaterial map={faces[i]} roughness={0.42} envMapIntensity={0.5} />
              </mesh>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
};

export default Carousel;
