/* eslint-disable react/no-unknown-property, react/prop-types */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { dialScale, guilloche, planarUVs } from "./engraving";
import { DEPTH, measure, sectionProgress, slotElement } from "./layout";
import { input } from "./input";
import { lerp, phase } from "./math";

// The vault door the visitor scrolls through. Everything is modelled at a door
// radius of 1 and scaled to the page's slot.
//
// Scroll: dials line up -> wheel turns and bolts draw back -> door swings ->
// the camera goes through the opening.

const BOLTS = 16;
const lathe = (points, segments = 128) => {
  const geometry = new THREE.LatheGeometry(
    points.map(([r, z]) => new THREE.Vector2(r, z)),
    segments
  );
  geometry.rotateX(Math.PI / 2); // turn the axis towards the camera
  return geometry;
};

const Dial = ({ inner, outer, z, texture, colors, dialRef }) => {
  const face = useMemo(
    () => planarUVs(new THREE.RingGeometry(inner, outer, 128), outer),
    [inner, outer]
  );
  return (
    <group ref={dialRef} position-z={z}>
      <mesh geometry={face}>
        <meshStandardMaterial color={colors.enamel} metalness={0.55} roughness={0.38} />
      </mesh>
      <mesh geometry={face} position-z={0.003}>
        <meshStandardMaterial map={texture} transparent metalness={0.1} roughness={0.5} depthWrite={false} />
      </mesh>
      {[inner, outer].map((radius) => (
        <mesh key={radius}>
          <torusGeometry args={[radius, 0.008, 12, 128]} />
          <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

const Door = ({ colors, still }) => {
  const root = useRef();
  const hinge = useRef();
  const outerDial = useRef();
  const innerDial = useRef();
  const wheel = useRef();
  const bolts = useRef([]);

  const parts = useMemo(() => {
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-14, -14).lineTo(14, -14).lineTo(14, 14).lineTo(-14, 14).closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 1.03, 0, Math.PI * 2, true);
    wallShape.holes.push(hole);
    return {
      wall: new THREE.ShapeGeometry(wallShape, 96),
      frame: lathe([[1.03, -0.4], [1.03, 0.06], [1.06, 0.1], [1.15, 0.1], [1.19, 0.05], [1.24, 0.05], [1.26, 0]]),
      slab: lathe([
        [0, -0.3], [0.8, -0.3], [0.82, -0.22], [0.92, -0.22], [0.93, -0.14], [1.01, -0.12],
        [1.01, 0.02], [0.985, 0.045], [0.87, 0.045], [0.86, 0.07], [0.84, 0.07], [0.83, 0.05], [0, 0.05],
      ]),
      plate: planarUVs(new THREE.CircleGeometry(0.46, 96), 0.46),
      relief: guilloche(),
    };
  }, []);

  const scales = useMemo(
    () => ({
      outer: dialScale({ ticks: 100, major: 5, numbers: true, inner: 0.66 / 0.82, color: "#f1f5f4" }),
      inner: dialScale({ ticks: 60, major: 5, inner: 0.48 / 0.63, color: "#f1f5f4", size: 1024 }),
    }),
    []
  );

  useFrame(({ size, clock }) => {
    const section = slotElement("door")?.closest("section");
    const p = sectionProgress(section, size.height);
    const slot = measure("door", size, 0.6);
    const group = root.current;
    group.visible = Boolean(slot) && p < 0.93;
    if (!group.visible) return;

    const aligned = phase(p, 0, 0.3);
    const unlocked = phase(p, 0.24, 0.42);
    const open = phase(p, 0.38, 0.74);
    const through = phase(p, 0.46, 0.92);

    const scale = slot.width / 2;
    group.scale.setScalar(scale);
    // The opening moves to the middle of the screen, then past the camera.
    const centre = phase(p, 0.3, 0.62);
    group.position.set(
      lerp(slot.x, 0, centre),
      lerp(slot.y, 0, centre),
      -DEPTH + through * (DEPTH + scale * 0.5)
    );

    const idle = still ? 0 : clock.elapsedTime * 0.05 * (1 - aligned);
    outerDial.current.rotation.z = (1 - aligned) * 2.3 + idle + input.spin.door;
    innerDial.current.rotation.z = -(1 - aligned) * 3.4 - idle * 1.7 - input.spin.door * 1.6;
    wheel.current.rotation.z = -unlocked * Math.PI * 1.5 + input.spin.door * 0.8;
    bolts.current.forEach((bolt) => {
      bolt.position.y = 0.945 - unlocked * 0.075;
    });
    hinge.current.rotation.y = open * 2.05;

    // Lean towards the mouse until the door starts to open.
    const lean = 1 - open;
    hinge.current.children[0].rotation.set(-input.py * 0.045 * lean, input.px * 0.06 * lean, 0);
  });

  const steel = <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.26} />;
  const brass = <meshStandardMaterial color={colors.brass} metalness={1} roughness={0.24} />;

  return (
    <group ref={root}>
      <mesh geometry={parts.wall}>
        <meshBasicMaterial color={colors.wall} fog={false} toneMapped={false} />
      </mesh>
      <mesh geometry={parts.frame}>
        <meshStandardMaterial color={colors.enamel} metalness={0.7} roughness={0.34} side={THREE.DoubleSide} />
      </mesh>
      {/* Hinge blocks on the right */}
      {[0.34, -0.34].map((y) => (
        <mesh key={y} position={[1.14, y, 0.12]}>
          <cylinderGeometry args={[0.06, 0.06, 0.26, 32]} />
          {steel}
        </mesh>
      ))}
      {/* The fixed mark the dials are read against */}
      <mesh position={[0, 1.105, 0.12]} rotation-z={Math.PI}>
        <coneGeometry args={[0.035, 0.09, 3]} />
        <meshStandardMaterial color={colors.mark} emissive={colors.mark} emissiveIntensity={0.7} />
      </mesh>

      <group ref={hinge} position-x={1.04}>
        <group>
          <group position-x={-1.04}>
            <mesh geometry={parts.slab}>
              <meshStandardMaterial color={colors.steel} metalness={1} roughness={0.32} side={THREE.DoubleSide} />
            </mesh>
            <Dial inner={0.66} outer={0.82} z={0.062} texture={scales.outer} colors={colors} dialRef={outerDial} />
            <Dial inner={0.48} outer={0.63} z={0.066} texture={scales.inner} colors={colors} dialRef={innerDial} />
            <mesh geometry={parts.plate} position-z={0.056}>
              <meshPhysicalMaterial
                color={colors.steel}
                metalness={1}
                roughness={0.24}
                bumpMap={parts.relief}
                bumpScale={2.2}
                iridescence={1}
                iridescenceIOR={1.9}
                iridescenceThicknessMaximum={260}
              />
            </mesh>

            {Array.from({ length: BOLTS }, (_, index) => (
              <group key={index} rotation-z={((index + 0.5) / BOLTS) * Math.PI * 2}>
                <mesh
                  ref={(mesh) => {
                    if (mesh) bolts.current[index] = mesh;
                  }}
                  position={[0, 0.945, 0.06]}
                >
                  <cylinderGeometry args={[0.032, 0.032, 0.13, 24]} />
                  {brass}
                </mesh>
              </group>
            ))}

            {/* Hand wheel */}
            <group ref={wheel} position-z={0.2}>
              <mesh>
                <torusGeometry args={[0.3, 0.022, 20, 96]} />
                {steel}
              </mesh>
              {Array.from({ length: 5 }, (_, index) => (
                <group key={index} rotation-z={(index / 5) * Math.PI * 2}>
                  <mesh position-y={0.18}>
                    <cylinderGeometry args={[0.014, 0.022, 0.36, 20]} />
                    {steel}
                  </mesh>
                  <mesh position-y={0.385}>
                    <sphereGeometry args={[0.036, 32, 24]} />
                    {brass}
                  </mesh>
                </group>
              ))}
              <mesh rotation-x={Math.PI / 2} position-z={-0.04}>
                <cylinderGeometry args={[0.075, 0.1, 0.2, 48]} />
                {steel}
              </mesh>
              <mesh position-z={0.06} scale-z={0.4}>
                <sphereGeometry args={[0.062, 32, 24]} />
                {brass}
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

export default Door;
