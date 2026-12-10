export type PhotoSizeId = '4x5' | '3x4' | '2x3' | '3.5x4.5' | '1x1';
export type FramePresetId = 'none' | 'thin-white' | 'classic-double' | 'rounded' | 'studio-card';
export type AttirePresetId = 'none' | 'navy-suit' | 'black-blazer' | 'white-shirt';

export interface PhotoSizePreset {
  id: PhotoSizeId;
  labelEn: string;
  labelKm: string;
  dimensionsCm: string;
  widthPx: number;
  heightPx: number;
  aspectRatio: number;
}

export interface BackgroundPreset {
  id: string;
  nameEn: string;
  nameKm: string;
  hex: string;
}

export interface FramePreset {
  id: FramePresetId;
  labelEn: string;
  labelKm: string;
}

export interface AttirePreset {
  id: AttirePresetId;
  labelEn: string;
  labelKm: string;
}

export const PHOTO_SIZE_PRESETS: PhotoSizePreset[] = [
  {
    id: '4x5',
    labelEn: '4 × 5 cm (ID Standard)',
    labelKm: '4 × 5 cm (រូបថតស្តង់ដារ)',
    dimensionsCm: '4 × 5 cm',
    widthPx: 945,
    heightPx: 1181,
    aspectRatio: 4 / 5,
  },
  {
    id: '3x4',
    labelEn: '3 × 4 cm (Student / Card)',
    labelKm: '3 × 4 cm (រូបកាតសិស្ស)',
    dimensionsCm: '3 × 4 cm',
    widthPx: 709,
    heightPx: 945,
    aspectRatio: 3 / 4,
  },
  {
    id: '2x3',
    labelEn: '2 × 3 cm (Compact ID)',
    labelKm: '2 × 3 cm (រូបតូច)',
    dimensionsCm: '2 × 3 cm',
    widthPx: 472,
    heightPx: 709,
    aspectRatio: 2 / 3,
  },
  {
    id: '3.5x4.5',
    labelEn: '3.5 × 4.5 cm (Passport / Visa)',
    labelKm: '3.5 × 4.5 cm (លិខិតឆ្លងដែន)',
    dimensionsCm: '3.5 × 4.5 cm',
    widthPx: 827,
    heightPx: 1063,
    aspectRatio: 3.5 / 4.5,
  },
  {
    id: '1x1',
    labelEn: '5 × 5 cm (1:1 Square)',
    labelKm: '5 × 5 cm (ការ៉េ 1:1)',
    dimensionsCm: '5 × 5 cm',
    widthPx: 1000,
    heightPx: 1000,
    aspectRatio: 1,
  },
];

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  { id: 'royal-blue', nameEn: 'Studio Blue', nameKm: 'ខៀវស្តង់ដារ', hex: '#1d4ed8' },
  { id: 'deep-navy', nameEn: 'Deep Navy', nameKm: 'ទឹកប៊ិចចាស់', hex: '#0f2b5b' },
  { id: 'sky-blue', nameEn: 'Sky Blue', nameKm: 'ខៀវផ្ទៃមេឃ', hex: '#0ea5e9' },
  { id: 'crimson-red', nameEn: 'Studio Red', nameKm: 'ក្រហម', hex: '#b91c1c' },
  { id: 'pure-white', nameEn: 'Pure White', nameKm: 'សសុទ្ធ', hex: '#ffffff' },
  { id: 'studio-gray', nameEn: 'Soft Gray', nameKm: 'ប្រផេះស្រាល', hex: '#64748b' },
  { id: 'warm-cream', nameEn: 'Cream Studio', nameKm: 'ពណ៌គ្រីម', hex: '#f3efe6' },
  { id: 'emerald', nameEn: 'Emerald', nameKm: 'បៃតងចាស់', hex: '#0f766e' },
];

export const FRAME_PRESETS: FramePreset[] = [
  { id: 'none', labelEn: 'No Frame', labelKm: 'គ្មានស៊ុម' },
  { id: 'thin-white', labelEn: 'Clean Border', labelKm: 'ស៊ុមសស្អាត' },
  { id: 'classic-double', labelEn: 'Classic Double', labelKm: 'ស៊ុមពីរជាន់' },
  { id: 'rounded', labelEn: 'Soft Rounded', labelKm: 'កែងមូល' },
  { id: 'studio-card', labelEn: 'Studio Print Card', labelKm: 'កាតស្ទូឌីយោ' },
];

export const ATTIRE_PRESETS: AttirePreset[] = [
  { id: 'none', labelEn: 'Original Outfit', labelKm: 'សម្លៀកបំពាក់ដើម' },
  { id: 'navy-suit', labelEn: 'Navy Suit + Tie', labelKm: 'អាវធំខៀវ + ក្រវ៉ាត់ក' },
  { id: 'black-blazer', labelEn: 'Black Blazer + Tie', labelKm: 'អាវធំខ្មៅ + ក្រវ៉ាត់ក' },
  { id: 'white-shirt', labelEn: 'Formal White Shirt', labelKm: 'អាវសាច់ក្រណាត់ស' },
];

export interface DrawRect {
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

/**
 * Computes cover-scaled rectangle centered in (dstW, dstH) with zoom and normalized pan offsets.
 */
export function computeCoverDrawRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  zoom = 1,
  panX = 0,
  panY = 0
): DrawRect {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) {
    return { dx: 0, dy: 0, dw: dstW, dh: dstH };
  }
  const safeZoom = Math.max(0.4, Math.min(3.5, zoom));
  const baseScale = Math.max(dstW / srcW, dstH / srcH);
  const scale = baseScale * safeZoom;
  const dw = srcW * scale;
  const dh = srcH * scale;
  const dx = (dstW - dw) / 2 + panX * dstW;
  const dy = (dstH - dh) / 2 + panY * dstH;
  return { dx, dy, dw, dh };
}

export interface PrintSheetCell {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PrintSheetLayout {
  sheetW: number;
  sheetH: number;
  cols: number;
  rows: number;
  rotated: boolean;
  positions: PrintSheetCell[];
}

/**
 * Arranges as many copies of the target ID photo as fit cleanly on a 4R sheet (6x4 in @ 300 DPI = 1800x1200 px).
 */
export function computePrintSheetGrid(
  photoW: number,
  photoH: number,
  sheetW = 1800,
  sheetH = 1200,
  gapPx = 36,
  marginPx = 48
): PrintSheetLayout {
  // Scale down photo proportionally so a 4x5 (945x1181) fits multiple ID prints at ~300 DPI true physical size:
  // True physical 300 DPI: 1 cm = 118.11 px => 4x5 cm = 472x590 px, 3x4 cm = 354x472 px
  const physicalScale = photoW > 750 ? 0.5 : 0.56;
  const cellW = Math.round(photoW * physicalScale);
  const cellH = Math.round(photoH * physicalScale);

  const usableW = Math.max(100, sheetW - marginPx * 2);
  const usableH = Math.max(100, sheetH - marginPx * 2);

  const calc = (w: number, h: number) => {
    const cols = Math.max(1, Math.floor((usableW + gapPx) / (w + gapPx)));
    const rows = Math.max(1, Math.floor((usableH + gapPx) / (h + gapPx)));
    return { cols, rows, count: cols * rows };
  };

  const upright = calc(cellW, cellH);
  const rotatedCalc = calc(cellH, cellW);

  const useRotated = rotatedCalc.count > upright.count;
  const cols = useRotated ? rotatedCalc.cols : upright.cols;
  const rows = useRotated ? rotatedCalc.rows : upright.rows;
  const finalW = useRotated ? cellH : cellW;
  const finalH = useRotated ? cellW : cellH;

  const totalGridW = cols * finalW + (cols - 1) * gapPx;
  const totalGridH = rows * finalH + (rows - 1) * gapPx;
  const startX = Math.round((sheetW - totalGridW) / 2);
  const startY = Math.round((sheetH - totalGridH) / 2);

  const positions: PrintSheetCell[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      positions.push({
        x: startX + c * (finalW + gapPx),
        y: startY + r * (finalH + gapPx),
        w: finalW,
        h: finalH,
      });
    }
  }

  return {
    sheetW,
    sheetH,
    cols,
    rows,
    rotated: useRotated,
    positions,
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function adjustHexBrightness(hex: string, delta: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = clampByte(parseInt(full.slice(0, 2), 16) + delta);
  const g = clampByte(parseInt(full.slice(2, 4), 16) + delta);
  const b = clampByte(parseInt(full.slice(4, 6), 16) + delta);
  return `rgb(${r}, ${g}, ${b})`;
}

export function drawBackgroundWithSpotlight(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  hexColor: string,
  spotlight: boolean
): void {
  if (!spotlight) {
    ctx.fillStyle = hexColor;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  const grad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.42,
    width * 0.08,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  grad.addColorStop(0, adjustHexBrightness(hexColor, 34));
  grad.addColorStop(0.58, hexColor);
  grad.addColorStop(1, adjustHexBrightness(hexColor, -34));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Renders crisp studio formal collar / blazer vector graphics aligned to the lower shoulder zone.
 */
export function drawAttireOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  attireId: AttirePresetId,
  verticalOffsetPx = 0
): void {
  if (attireId === 'none') return;

  ctx.save();
  ctx.translate(0, verticalOffsetPx);

  const cx = width * 0.5;
  const shoulderTop = height * 0.725;
  const neckCenterY = height * 0.745;
  const bottomY = height + 40;

  const jacketColor =
    attireId === 'navy-suit' ? '#172554' : attireId === 'black-blazer' ? '#111827' : '#f8fafc';
  const jacketLapel =
    attireId === 'navy-suit' ? '#1e3a8a' : attireId === 'black-blazer' ? '#1f2937' : '#e2e8f0';

  if (attireId === 'white-shirt') {
    // Crisp formal white dress shirt
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.14, shoulderTop - height * 0.01);
    ctx.quadraticCurveTo(cx - width * 0.34, shoulderTop + height * 0.04, -20, height * 0.88);
    ctx.lineTo(-20, bottomY);
    ctx.lineTo(width + 20, bottomY);
    ctx.lineTo(width + 20, height * 0.88);
    ctx.quadraticCurveTo(cx + width * 0.34, shoulderTop + height * 0.04, cx + width * 0.14, shoulderTop - height * 0.01);
    ctx.quadraticCurveTo(cx, neckCenterY + height * 0.06, cx - width * 0.14, shoulderTop - height * 0.01);
    ctx.closePath();
    ctx.fill();

    // Subtle placket & folded collar
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = Math.max(2, width * 0.004);
    ctx.beginPath();
    ctx.moveTo(cx, neckCenterY + height * 0.045);
    ctx.lineTo(cx, bottomY);
    ctx.stroke();

    // Collar wings
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.135, shoulderTop - height * 0.015);
    ctx.lineTo(cx, neckCenterY + height * 0.048);
    ctx.lineTo(cx - width * 0.16, neckCenterY + height * 0.085);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + width * 0.135, shoulderTop - height * 0.015);
    ctx.lineTo(cx, neckCenterY + height * 0.048);
    ctx.lineTo(cx + width * 0.16, neckCenterY + height * 0.085);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Suit jacket torso + shoulders
  ctx.fillStyle = jacketColor;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.15, shoulderTop);
  ctx.quadraticCurveTo(cx - width * 0.38, shoulderTop + height * 0.045, -24, height * 0.89);
  ctx.lineTo(-24, bottomY);
  ctx.lineTo(width + 24, bottomY);
  ctx.lineTo(width + 24, height * 0.89);
  ctx.quadraticCurveTo(cx + width * 0.38, shoulderTop + height * 0.045, cx + width * 0.15, shoulderTop);
  ctx.lineTo(cx, height * 0.94);
  ctx.closePath();
  ctx.fill();

  // Inner crisp white dress shirt V
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.125, shoulderTop - height * 0.005);
  ctx.lineTo(cx, height * 0.94);
  ctx.lineTo(cx + width * 0.125, shoulderTop - height * 0.005);
  ctx.quadraticCurveTo(cx, neckCenterY + height * 0.045, cx - width * 0.125, shoulderTop - height * 0.005);
  ctx.closePath();
  ctx.fill();

  // Tie
  const tieColor = attireId === 'navy-suit' ? '#991b1b' : '#1e3a8a';
  ctx.fillStyle = tieColor;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.028, neckCenterY + height * 0.036);
  ctx.lineTo(cx + width * 0.028, neckCenterY + height * 0.036);
  ctx.lineTo(cx + width * 0.018, neckCenterY + height * 0.072);
  ctx.lineTo(cx + width * 0.038, height * 0.94);
  ctx.lineTo(cx - width * 0.038, height * 0.94);
  ctx.lineTo(cx - width * 0.018, neckCenterY + height * 0.072);
  ctx.closePath();
  ctx.fill();

  // Tie knot highlight
  ctx.fillStyle = adjustHexBrightness(tieColor, 20);
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.03, neckCenterY + height * 0.036);
  ctx.lineTo(cx + width * 0.03, neckCenterY + height * 0.036);
  ctx.lineTo(cx + width * 0.018, neckCenterY + height * 0.074);
  ctx.lineTo(cx - width * 0.018, neckCenterY + height * 0.074);
  ctx.closePath();
  ctx.fill();

  // White shirt collar flaps
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = Math.max(1.5, width * 0.003);
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.125, shoulderTop - height * 0.005);
  ctx.lineTo(cx - width * 0.022, neckCenterY + height * 0.042);
  ctx.lineTo(cx - width * 0.095, neckCenterY + height * 0.09);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + width * 0.125, shoulderTop - height * 0.005);
  ctx.lineTo(cx + width * 0.022, neckCenterY + height * 0.042);
  ctx.lineTo(cx + width * 0.095, neckCenterY + height * 0.09);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suit lapels
  ctx.fillStyle = jacketLapel;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.15, shoulderTop);
  ctx.lineTo(cx - width * 0.21, height * 0.81);
  ctx.lineTo(cx - width * 0.14, height * 0.835);
  ctx.lineTo(cx - width * 0.175, height * 0.855);
  ctx.lineTo(cx, height * 0.945);
  ctx.lineTo(cx - width * 0.115, shoulderTop + height * 0.012);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx + width * 0.15, shoulderTop);
  ctx.lineTo(cx + width * 0.21, height * 0.81);
  ctx.lineTo(cx + width * 0.14, height * 0.835);
  ctx.lineTo(cx + width * 0.175, height * 0.855);
  ctx.lineTo(cx, height * 0.945);
  ctx.lineTo(cx + width * 0.115, shoulderTop + height * 0.012);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawFrameOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  frameId: FramePresetId
): void {
  if (frameId === 'none') return;

  ctx.save();
  const unit = Math.min(width, height);

  if (frameId === 'thin-white') {
    const border = Math.max(8, Math.round(unit * 0.025));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = border * 2;
    ctx.strokeRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.lineWidth = Math.max(1.5, unit * 0.003);
    ctx.strokeRect(border, border, width - border * 2, height - border * 2);
  } else if (frameId === 'classic-double') {
    const outer = Math.max(10, Math.round(unit * 0.032));
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = outer * 2;
    ctx.strokeRect(0, 0, width, height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = Math.max(2, unit * 0.006);
    ctx.strokeRect(outer * 1.15, outer * 1.15, width - outer * 2.3, height - outer * 2.3);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = Math.max(1.5, unit * 0.003);
    ctx.strokeRect(outer * 1.5, outer * 1.5, width - outer * 3, height - outer * 3);
  } else if (frameId === 'rounded') {
    const pad = Math.max(10, Math.round(unit * 0.025));
    const r = Math.round(unit * 0.08);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.moveTo(pad + r, pad);
    ctx.arcTo(width - pad, pad, width - pad, height - pad, r);
    ctx.arcTo(width - pad, height - pad, pad, height - pad, r);
    ctx.arcTo(pad, height - pad, pad, pad, r);
    ctx.arcTo(pad, pad, width - pad, pad, r);
    ctx.closePath();
    ctx.fill('evenodd');
  } else if (frameId === 'studio-card') {
    const side = Math.round(unit * 0.032);
    const bottom = Math.round(height * 0.095);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, side);
    ctx.fillRect(0, 0, side, height);
    ctx.fillRect(width - side, 0, side, height);
    ctx.fillRect(0, height - bottom, width, bottom);

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
    ctx.lineWidth = Math.max(1.5, unit * 0.003);
    ctx.strokeRect(side, side, width - side * 2, height - side - bottom);
  }

  ctx.restore();
}

/**
 * Generates an instant clean portrait illustration data URL so users can preview
 * 4x5 ID styling and AI/edge background cutout without needing to pick a file first.
 */
export function createDemoPortraitDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 950;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Warm sunlit studio gray-tan wall so color contrast with new BG is unmistakable
  const bg = ctx.createLinearGradient(0, 0, 760, 950);
  bg.addColorStop(0, '#cbd5e1');
  bg.addColorStop(1, '#94a3b8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 760, 950);

  // Subtle room depth band
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.arc(380, 340, 290, 0, Math.PI * 2);
  ctx.fill();

  // Student shoulders & dark navy jacket
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(275, 650);
  ctx.quadraticCurveTo(130, 685, 60, 950);
  ctx.lineTo(700, 950);
  ctx.quadraticCurveTo(630, 685, 485, 650);
  ctx.closePath();
  ctx.fill();

  // Inner white collar shirt
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(310, 650);
  ctx.lineTo(380, 810);
  ctx.lineTo(450, 650);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#d9a484';
  ctx.beginPath();
  ctx.roundRect(334, 520, 92, 160, 32);
  ctx.fill();

  // Chin shadow
  ctx.fillStyle = 'rgba(130, 74, 48, 0.25)';
  ctx.beginPath();
  ctx.ellipse(380, 560, 48, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#d9a484';
  ctx.beginPath();
  ctx.ellipse(254, 412, 18, 36, -0.1, 0, Math.PI * 2);
  ctx.ellipse(506, 412, 18, 36, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Hair back
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(380, 330, 142, 162, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face
  const skinGrad = ctx.createRadialGradient(365, 385, 30, 380, 410, 175);
  skinGrad.addColorStop(0, '#f0c4a6');
  skinGrad.addColorStop(1, '#dba482');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(380, 405, 122, 152, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair top contour
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.moveTo(255, 370);
  ctx.quadraticCurveTo(252, 215, 382, 210);
  ctx.quadraticCurveTo(510, 215, 505, 370);
  ctx.quadraticCurveTo(468, 285, 382, 285);
  ctx.quadraticCurveTo(295, 290, 255, 370);
  ctx.closePath();
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(302, 366);
  ctx.quadraticCurveTo(332, 355, 360, 366);
  ctx.moveTo(400, 366);
  ctx.quadraticCurveTo(428, 355, 458, 366);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(332, 396, 20, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(428, 396, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(332, 396, 9, 0, Math.PI * 2);
  ctx.arc(428, 396, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(335, 393, 2.8, 0, Math.PI * 2);
  ctx.arc(431, 393, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Nose & gentle smile
  ctx.strokeStyle = '#b47b5c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(380, 405);
  ctx.quadraticCurveTo(392, 442, 380, 454);
  ctx.stroke();

  ctx.strokeStyle = '#a35648';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(345, 492);
  ctx.quadraticCurveTo(380, 514, 415, 492);
  ctx.stroke();

  return canvas.toDataURL('image/png');
}
