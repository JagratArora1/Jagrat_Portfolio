// Surface textures, drawn on canvases at start-up so there is nothing to download.
import * as THREE from "three";

const makeCanvas = (size) => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext("2d")];
};

// Guilloché: the interlaced rosettes engraved on banknotes and safe doors.
// Used as a height map, so light catches the lines as the surface turns.
export const guilloche = (size = 1024) => {
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.translate(size / 2, size / 2);
  ctx.strokeStyle = "rgba(255,255,255,0.75)";
  ctx.lineWidth = size / 340;
  const bands = [
    { radius: 0.41, wave: 0.07, petals: 24, lines: 7 },
    { radius: 0.27, wave: 0.08, petals: 16, lines: 7 },
    { radius: 0.13, wave: 0.07, petals: 8, lines: 6 },
  ];
  for (const { radius, wave, petals, lines } of bands) {
    for (let line = 0; line < lines; line += 1) {
      const shift = (line / lines) * Math.PI * 2;
      ctx.beginPath();
      for (let step = 0; step <= 1440; step += 1) {
        const angle = (step / 1440) * Math.PI * 2;
        const r = size * (radius + wave * Math.sin(petals * angle + shift));
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
};

// A dial scale: tick marks around the edge, with numerals when `numbers` is set.
export const dialScale = ({ ticks, major, numbers, inner, color, size = 2048 }) => {
  const [canvas, ctx] = makeCanvas(size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const draw = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    ctx.fillStyle = color;
    const outer = size / 2;
    const band = outer * (1 - inner);
    for (let tick = 0; tick < ticks; tick += 1) {
      ctx.save();
      ctx.rotate((tick / ticks) * Math.PI * 2);
      const isMajor = tick % major === 0;
      const length = band * (isMajor ? 0.36 : 0.2);
      const width = size * (isMajor ? 0.004 : 0.002);
      ctx.fillRect(-width / 2, -outer + band * 0.08, width, length);
      if (numbers && isMajor) {
        ctx.font = `700 ${band * 0.36}px Anybody, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(String(tick), 0, -outer + band * 0.84);
      }
      ctx.restore();
    }
    texture.needsUpdate = true;
  };
  draw();
  if (numbers) document.fonts?.load("700 40px Anybody").then(draw, () => {});
  return texture;
};

// A technology logo printed on a round enamel face.
export const badge = (url) => {
  const size = 256;
  const [canvas, ctx] = makeCanvas(size);
  ctx.fillStyle = "#f3f6f5";
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const image = new Image();
  image.onload = () => {
    const scale = (size * 0.58) / Math.max(image.width, image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    ctx.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
    texture.needsUpdate = true;
  };
  image.src = url;
  return texture;
};

// Flat discs and rings get UVs that map the texture straight on from the front.
export const planarUVs = (geometry, radius) => {
  const { position, uv } = geometry.attributes;
  for (let index = 0; index < position.count; index += 1) {
    uv.setXY(
      index,
      position.getX(index) / (2 * radius) + 0.5,
      position.getY(index) / (2 * radius) + 0.5
    );
  }
  return geometry;
};
