/* eslint-disable react/no-unknown-property, react/prop-types */
import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor, Preload } from "@react-three/drei";

import { useTheme } from "../theme";
import Carousel from "./Carousel";
import Door from "./Door";
import Lock from "./Lock";
import { AfterComputer, Computer, Planet } from "./Models";
import Tunnel from "./Tunnel";
import TwoKeys from "./TwoKeys";
import { input, prefersReducedMotion } from "./input";
import { FOV } from "./layout";
import { palettes } from "./palette";

// The one 3D scene behind the whole page. It is fixed to the window; the
// objects in it follow their slots in the page (see layout.js).

// Without WebGL the page still has all its content on a plain background.
class StageBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Spin left over from a drag slows down by itself.
const Momentum = () => {
  useFrame((_, delta) => {
    for (const name of Object.keys(input.velocity)) {
      input.spin[name] += input.velocity[name] * delta;
      input.velocity[name] *= Math.exp(-delta * 3);
    }
  });
  return null;
};

// Tells the page once the scene has really been drawn, so the still picture of
// the door (.hero-poster in src/index.css) can make way for it.
const FirstFrames = () => {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) document.documentElement.dataset.stage = "ready";
  });
  useEffect(() => () => delete document.documentElement.dataset.stage, []);
  return null;
};

// Soft panels for the metal to reflect. Rendered here once, not downloaded.
const Studio = ({ colors, theme }) => (
  <>
    <ambientLight intensity={0.5 * colors.light} />
    <directionalLight position={[-5, 7, 8]} intensity={2 * colors.light} />
    <directionalLight position={[8, -3, 4]} intensity={0.7} color="#9fd8dd" />
    <Environment key={theme} resolution={256} frames={1}>
      <color attach="background" args={[theme === "light" ? "#8fa3a6" : "#0b2227"]} />
      <Lightformer intensity={4} position={[-4, 5, 6]} scale={[9, 3, 1]} target={[0, 0, 0]} />
      <Lightformer intensity={2.2} position={[6, 1, 5]} scale={[2, 9, 1]} target={[0, 0, 0]} color="#d5f3f2" />
      <Lightformer intensity={2.6} position={[-7, -2, 3]} scale={[1.4, 7, 1]} target={[0, 0, 0]} color="#ffd9a3" />
      <Lightformer intensity={1.2} position={[0, -6, 3]} scale={[10, 2, 1]} target={[0, 0, 0]} color="#7fc0c7" />
      <Lightformer form="ring" intensity={2} position={[2, 2, 9]} scale={3} target={[0, 0, 0]} />
    </Environment>
  </>
);

const Dust = ({ colors, still }) => {
  const ref = useRef();
  const positions = useMemo(() => {
    const values = new Float32Array(900);
    for (let i = 0; i < values.length; i += 3) {
      values[i] = Math.sin(i * 12.9) * 4;
      values[i + 1] = Math.sin(i * 78.2) * 4;
      values[i + 2] = -4 - Math.abs(Math.sin(i * 37.7)) * 22;
    }
    return values;
  }, []);
  useFrame((_, delta) => {
    if (!still) ref.current.rotation.z += delta * 0.02;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={colors.brass} size={0.035} transparent opacity={0.6} depthWrite={false} />
    </points>
  );
};

const Stage = () => {
  const theme = useTheme();
  const colors = palettes[theme];
  const [still] = useState(prefersReducedMotion);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.75));

  return (
    <StageBoundary>
      <Canvas
        className="stage-canvas"
        dpr={dpr}
        camera={{ position: [0, 0, 0], fov: FOV, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        resize={{ scroll: false }}
      >
        {/* Slower devices get a lower resolution instead of dropped frames. */}
        <PerformanceMonitor onDecline={() => setDpr((value) => Math.max(1, value - 0.35))} />
        <color attach="background" args={[colors.wall]} />
        <fog attach="fog" args={[colors.fog, 7, 34]} />
        <Studio colors={colors} theme={theme} />
        <FirstFrames />
        <Momentum />
        <Tunnel colors={colors} still={still} />
        <Dust colors={colors} still={still} />
        <Door colors={colors} still={still} />
        <Lock colors={colors} />
        <Carousel colors={colors} still={still} />
        <TwoKeys colors={colors} />
        <Suspense fallback={null}>
          {/* One after the other, so the PC, which is seen first, isn't slowed
              down by the planet's download. <Preload> prepares everything on
              the GPU, so scrolling doesn't stall when an object is first seen. */}
          <Computer still={still} />
          <Preload all />
          <AfterComputer>
            <Suspense fallback={null}>
              <Planet colors={colors} still={still} />
              <Preload all />
            </Suspense>
          </AfterComputer>
        </Suspense>
      </Canvas>
    </StageBoundary>
  );
};

export default Stage;
