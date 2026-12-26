/* eslint-disable react/no-unknown-property, react/prop-types */
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { DEPTH, measure, sectionProgress, slotElement } from "./layout";
import { input } from "./input";
import { phase } from "./math";

// The inside of the vault: a round corridor lined with deposit boxes. Scrolling
// the page moves you down it; the rows wrap round, so it never ends. Boxes
// slide in and out of the wall on their own, more of them in Projects.

const AROUND = 22;
const ROWS = 26;
const ROW = 2;
const RADIUS = 5.2;
const LENGTH = ROWS * ROW;
const COUNT = AROUND * ROWS;

const Tunnel = ({ colors, still }) => {
  const mesh = useRef();
  const drift = useRef(0);

  const geometry = useMemo(() => {
    const parts = [
      new THREE.BoxGeometry(1.36, 1.1, 1.86).translate(0, 0.55, 0),
      new THREE.BoxGeometry(1.1, 0.05, 1.56).translate(0, -0.02, 0),
      new THREE.CylinderGeometry(0.13, 0.13, 0.12, 20).translate(0, -0.08, 0.36),
      new THREE.BoxGeometry(0.44, 0.1, 0.09).translate(0, -0.08, -0.3),
    ].map((part) => part.toNonIndexed());
    return mergeGeometries(parts);
  }, []);

  const seeds = useMemo(
    // Fixed pseudo-random numbers, so the wall looks the same on every visit.
    () => Array.from({ length: COUNT }, (_, i) => Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5) % 1),
    []
  );

  useLayoutEffect(() => {
    const tint = new THREE.Color();
    seeds.forEach((seed, index) => {
      mesh.current.setColorAt(index, tint.setScalar(0.72 + seed * 0.5));
    });
    mesh.current.instanceColor.needsUpdate = true;
  }, [seeds]);

  // Behind the text the corridor fades towards the page background, so it
  // stays readable.
  const fade = useRef({ uWall: { value: new THREE.Color() }, uFade: { value: 0 } });
  const addFade = useMemo(
    () => (shader) => {
      Object.assign(shader.uniforms, fade.current);
      shader.fragmentShader = shader.fragmentShader
        .replace("void main() {", "uniform vec3 uWall;\nuniform float uFade;\nvoid main() {")
        .replace(
          "#include <dithering_fragment>",
          "#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uWall, uFade);"
        );
    },
    []
  );
  useLayoutEffect(() => {
    // The shader mixes finished sRGB colours, so skip the usual conversion.
    fade.current.uWall.value.setStyle(colors.wall, THREE.LinearSRGBColorSpace);
  }, [colors]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ size, clock }, delta) => {
    const time = still ? 0 : clock.elapsedTime;
    if (!still) drift.current += delta * 0.12;

    // While the door is there, the corridor starts behind its wall.
    const heroProgress = sectionProgress(slotElement("door")?.closest("section"), size.height);
    const front =
      heroProgress < 0.93
        ? -DEPTH - 0.6 + phase(heroProgress, 0.46, 0.92) * (DEPTH + 2)
        : 4;
    mesh.current.visible = heroProgress > 0.3 || !measure("door", size);
    if (!mesh.current.visible) return;

    const about = document.getElementById("about")?.getBoundingClientRect().top ?? 0;
    fade.current.uFade.value = 0.68 * (1 - phase(about, size.height * 0.35, size.height));

    const travel = (window.scrollY / size.height) * 3.2 + drift.current;
    mesh.current.rotation.z = travel * 0.012;
    mesh.current.position.set(-input.px * 0.25, input.py * 0.25, 0);

    for (let row = 0; row < ROWS; row += 1) {
      const z = 4 - ((((row * ROW - travel) % LENGTH) + LENGTH) % LENGTH);
      for (let column = 0; column < AROUND; column += 1) {
        const index = row * AROUND + column;
        const seed = seeds[index];
        const angle = ((column + (row % 2) * 0.5) / AROUND) * Math.PI * 2;
        const slide = Math.max(0, Math.sin(time * 0.35 + seed * 60) - 0.55) * 1.5;
        const radius = RADIUS - slide;
        dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
        dummy.rotation.set(0, 0, angle - Math.PI / 2);
        dummy.scale.setScalar(z > front ? 0 : 1);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(index, dummy.matrix);
      }
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, COUNT]} frustumCulled={false}>
      <meshStandardMaterial color={colors.tunnel} metalness={0.5} roughness={0.5} onBeforeCompile={addFade} />
    </instancedMesh>
  );
};

export default Tunnel;
