// The key and the lock it opens, in one coordinate system: x runs along the
// key, y up. The pins ride on `keyHeight`, so the lock really works.
import * as THREE from "three";

export const PIN_X = [-0.3, -0.15, 0, 0.15, 0.3];
const CUTS = [-0.13, -0.085, -0.15, -0.095, -0.12];
const PEAK = -0.055;
const TIP = 0.42;
export const REST = -0.17; // where a pin sits with no key in the lock
export const SHEAR = 0.06; // pins must meet here for the lock to turn
export const AXIS = -0.1; // height of the axis the key turns about

export const PIN_LENGTH = CUTS.map((cut) => SHEAR - cut);

export const keyHeight = (x) => {
  if (x > TIP) return REST;
  const cuts = CUTS.map((cut, i) => cut + Math.max(0, Math.abs(x - PIN_X[i]) - 0.014) * 1.35);
  return Math.max(REST, Math.min(PEAK, ...cuts, PEAK - (x - 0.36) * 1.92));
};

export const keyGeometry = () => {
  const shape = new THREE.Shape();
  shape.moveTo(-0.56, -0.2);
  shape.lineTo(TIP - 0.02, -0.2);
  for (let x = TIP; x > -0.46; x -= 0.004) shape.lineTo(x, keyHeight(x));
  shape.lineTo(-0.46, 0);
  shape.lineTo(-0.56, 0);
  // Bow: a rounded head with a hole for the ring
  shape.absarc(-0.74, AXIS, 0.2, 0.5, Math.PI * 2 - 0.5, false);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(-0.82, AXIS, 0.055, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.034, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 40,
  });
  return geometry.translate(0, 0, -0.017);
};

export const springGeometry = () => {
  const turns = 7;
  const points = Array.from({ length: 141 }, (_, i) => {
    const t = i / 140;
    const angle = t * turns * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * 0.034, t, Math.sin(angle) * 0.034);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 220, 0.005, 6);
};
