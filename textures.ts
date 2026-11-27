import * as THREE from 'three';

export interface ProceduralTextures {
  road: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  truckArt: THREE.CanvasTexture;
  shopSigns: THREE.CanvasTexture[];
  contactShadow: THREE.CanvasTexture;
  redCarpet: THREE.CanvasTexture;
  gta6Cover: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  // 1. Three-lane street asphalt texture
  const [roadCanvas, rCtx] = makeCanvas(512, 512);
  rCtx.fillStyle = '#2c303a';
  rCtx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 36 + Math.floor(Math.random() * 24);
    rCtx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    rCtx.fillRect(x, y, 2, 2);
  }

  // Outer saffron/yellow edge lines
  rCtx.fillStyle = '#facc15';
  rCtx.fillRect(14, 0, 12, 512);
  rCtx.fillRect(486, 0, 12, 512);

  // Dashed lane dividers (3 lanes: 1/3 and 2/3)
  rCtx.fillStyle = '#f8fafc';
  for (let y = 18; y < 512; y += 84) {
    rCtx.fillRect(172, y, 8, 48);
    rCtx.fillRect(332, y, 8, 48);
  }

  // Subtle center tire marks
  rCtx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  rCtx.fillRect(72, 0, 18, 512);
  rCtx.fillRect(247, 0, 18, 512);
  rCtx.fillRect(422, 0, 18, 512);

  const road = finalizeTexture(roadCanvas, maxAnisotropy, 1, 2);

  // 2. Colorful patterned bazaar sidewalk tiles
  const [swCanvas, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = '#d97706';
  sCtx.fillRect(0, 0, 256, 256);
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      sCtx.fillStyle = (gx + gy) % 2 === 0 ? '#ea580c' : '#f59e0b';
      sCtx.fillRect(gx * 64 + 3, gy * 64 + 3, 58, 58);
      sCtx.strokeStyle = '#fef3c7';
      sCtx.lineWidth = 2;
      sCtx.strokeRect(gx * 64 + 8, gy * 64 + 8, 48, 48);
    }
  }
  const sidewalk = finalizeTexture(swCanvas, maxAnisotropy, 1, 6);

  // 3. Desi Jingle Truck Art texture ("HORN OK PLEASE")
  const [taCanvas, tCtx] = makeCanvas(512, 256);
  const grad = tCtx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#be123c');
  grad.addColorStop(0.5, '#f59e0b');
  grad.addColorStop(1, '#047857');
  tCtx.fillStyle = grad;
  tCtx.fillRect(0, 0, 512, 256);

  // Decorative mandala scallops
  for (let x = 32; x < 512; x += 64) {
    tCtx.fillStyle = '#fef08a';
    tCtx.beginPath();
    tCtx.arc(x, 28, 18, 0, Math.PI * 2);
    tCtx.fill();
    tCtx.fillStyle = '#ec4899';
    tCtx.beginPath();
    tCtx.arc(x, 228, 18, 0, Math.PI * 2);
    tCtx.fill();
  }
  tCtx.fillStyle = '#0f172a';
  tCtx.fillRect(48, 66, 416, 124);
  tCtx.strokeStyle = '#fde047';
  tCtx.lineWidth = 6;
  tCtx.strokeRect(54, 72, 404, 112);

  tCtx.fillStyle = '#fef08a';
  tCtx.font = 'bold 42px sans-serif';
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  tCtx.fillText('HORN OK PLEASE', 256, 114);
  tCtx.fillStyle = '#38bdf8';
  tCtx.font = 'bold 26px sans-serif';
  tCtx.fillText('★ KING OF THE ROAD ★', 256, 156);

  const truckArt = finalizeTexture(taCanvas, maxAnisotropy, 1, 1);

  // 4. Funny Shop Signs
  const signTexts = [
    { title: 'CHAI PALACE', sub: 'EXTRA GINGER · 10 RS', bg: '#b45309', fg: '#fef3c7' },
    { title: 'TURBO SAMOSA', sub: 'HOT & CRISPY', bg: '#be123c', fg: '#fde047' },
    { title: 'GOAT BARBER', sub: 'FRESH HORN TRIM', bg: '#0f766e', fg: '#ecfeff' },
    { title: 'DESI KICKS', sub: 'SPEED SANDALS', bg: '#4338ca', fg: '#f8fafc' },
  ];
  const shopSigns = signTexts.map((item) => {
    const [sc, ctx] = makeCanvas(512, 160);
    ctx.fillStyle = item.bg;
    ctx.fillRect(0, 0, 512, 160);
    ctx.strokeStyle = item.fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 492, 140);
    ctx.fillStyle = item.fg;
    ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.title, 256, 78);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(item.sub, 256, 124);
    return finalizeTexture(sc, maxAnisotropy, 1, 1);
  });

  // 5. Soft radial contact shadow
  const [csCanvas, csCtx] = makeCanvas(128, 128);
  const rad = csCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  rad.addColorStop(0, 'rgba(10, 12, 20, 0.72)');
  rad.addColorStop(0.55, 'rgba(10, 12, 20, 0.35)');
  rad.addColorStop(1, 'rgba(10, 12, 20, 0)');
  csCtx.fillStyle = rad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(csCanvas, maxAnisotropy, 1, 1);

  // 6. VIP Red Carpet with gold border trim
  const [rcCanvas, rcCtx] = makeCanvas(256, 256);
  rcCtx.fillStyle = '#991b1b';
  rcCtx.fillRect(0, 0, 256, 256);
  rcCtx.fillStyle = '#b91c1c';
  for (let y = 0; y < 256; y += 32) {
    rcCtx.fillRect(16, y, 224, 16);
  }
  rcCtx.fillStyle = '#facc15';
  rcCtx.fillRect(0, 0, 14, 256);
  rcCtx.fillRect(242, 0, 14, 256);
  const redCarpet = finalizeTexture(rcCanvas, maxAnisotropy, 1, 4);

  // 7. GTA 6 Collector's Box Art (Vice Sunset Edition)
  const [gCanvas, gCtx] = makeCanvas(256, 360);
  const sunset = gCtx.createLinearGradient(0, 0, 0, 360);
  sunset.addColorStop(0, '#4c1d95');
  sunset.addColorStop(0.45, '#ec4899');
  sunset.addColorStop(0.75, '#f97316');
  sunset.addColorStop(1, '#0f172a');
  gCtx.fillStyle = sunset;
  gCtx.fillRect(0, 0, 256, 360);

  // Glowing sunset sun disc
  gCtx.fillStyle = '#fde047';
  gCtx.beginPath();
  gCtx.arc(128, 155, 62, 0, Math.PI * 2);
  gCtx.fill();

  // Palm silhouettes
  gCtx.fillStyle = '#09090b';
  gCtx.fillRect(0, 240, 256, 120);
  gCtx.fillRect(36, 150, 10, 100);
  gCtx.fillRect(210, 165, 9, 85);

  // Bold VI emblem + Title
  gCtx.fillStyle = '#ffffff';
  gCtx.font = '900 84px sans-serif';
  gCtx.textAlign = 'center';
  gCtx.fillText('VI', 128, 175);
  gCtx.fillStyle = '#fef08a';
  gCtx.font = '900 28px sans-serif';
  gCtx.fillText('GTA 6', 128, 62);
  gCtx.fillStyle = '#38bdf8';
  gCtx.font = 'bold 16px sans-serif';
  gCtx.fillText('GRAND PRIZE EDITION', 128, 295);
  gCtx.strokeStyle = '#facc15';
  gCtx.lineWidth = 8;
  gCtx.strokeRect(4, 4, 248, 352);
  const gta6Cover = finalizeTexture(gCanvas, maxAnisotropy, 1, 1);

  return {
    road,
    sidewalk,
    truckArt,
    shopSigns,
    contactShadow,
    redCarpet,
    gta6Cover,
  };
}
