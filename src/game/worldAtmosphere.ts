import type { AreaId } from './types';

export interface BiomeAtmosphereSpec {
  areaId: AreaId;
  farColor: string;
  midColor: string;
  foreColor: string;
  accentGlow: string;
  rayColor: string;
  particleColor: string;
  particleKind: 'firefly' | 'rainMote' | 'spark' | 'petal' | 'shard' | 'bird' | 'spore';
  /** Number of ambient living particles in viewport */
  particleCount: number;
  silhouetteKind:
    | 'interior'
    | 'woods'
    | 'city'
    | 'station'
    | 'valley'
    | 'swamp'
    | 'fortress'
    | 'rooftop'
    | 'void'
    | 'morning';
  /** 5-layer parallax speed factors (far backdrop -> near foreground) */
  parallaxSpeeds: [number, number, number, number, number];
}

export const BIOME_ATMOSPHERE: Record<AreaId, BiomeAtmosphereSpec> = {
  prologue: {
    areaId: 'prologue',
    farColor: 'rgba(20, 22, 28, 0.2)',
    midColor: 'rgba(30, 34, 42, 0.25)',
    foreColor: 'rgba(10, 11, 16, 0.45)',
    accentGlow: 'rgba(220, 200, 164, 0.14)',
    rayColor: 'rgba(182, 204, 232, 0.065)',
    particleColor: '#efe2c4',
    particleKind: 'rainMote',
    particleCount: 10,
    silhouetteKind: 'interior',
    parallaxSpeeds: [0, 0, 1, 1, 1.08],
  },
  woods: {
    areaId: 'woods',
    farColor: 'rgba(14, 22, 20, 0.22)',
    midColor: 'rgba(10, 16, 15, 0.18)',
    foreColor: 'rgba(5, 9, 8, 0.56)',
    accentGlow: 'rgba(164, 212, 164, 0.22)',
    rayColor: 'rgba(196, 228, 206, 0.085)',
    particleColor: '#d4f0a8',
    particleKind: 'firefly',
    particleCount: 22,
    silhouetteKind: 'woods',
    parallaxSpeeds: [0.18, 0.34, 0.56, 1, 1.24],
  },
  city: {
    areaId: 'city',
    farColor: 'rgba(20, 22, 32, 0.24)',
    midColor: 'rgba(12, 14, 22, 0.20)',
    foreColor: 'rgba(6, 7, 12, 0.58)',
    accentGlow: 'rgba(238, 194, 118, 0.34)',
    rayColor: 'rgba(238, 206, 148, 0.075)',
    particleColor: '#f0cf8c',
    particleKind: 'rainMote',
    particleCount: 16,
    silhouetteKind: 'city',
    parallaxSpeeds: [0.16, 0.32, 0.58, 1, 1.25],
  },
  station: {
    areaId: 'station',
    farColor: 'rgba(16, 24, 30, 0.24)',
    midColor: 'rgba(10, 16, 22, 0.22)',
    foreColor: 'rgba(5, 9, 13, 0.6)',
    accentGlow: 'rgba(146, 206, 224, 0.26)',
    rayColor: 'rgba(176, 218, 232, 0.075)',
    particleColor: '#b8e0ec',
    particleKind: 'rainMote',
    particleCount: 14,
    silhouetteKind: 'station',
    parallaxSpeeds: [0.18, 0.38, 0.62, 1, 1.26],
  },
  valley: {
    areaId: 'valley',
    farColor: 'rgba(26, 32, 46, 0.22)',
    midColor: 'rgba(16, 22, 34, 0.20)',
    foreColor: 'rgba(9, 12, 20, 0.54)',
    accentGlow: 'rgba(182, 214, 248, 0.28)',
    rayColor: 'rgba(202, 226, 252, 0.085)',
    particleColor: '#dceeff',
    particleKind: 'shard',
    particleCount: 16,
    silhouetteKind: 'valley',
    parallaxSpeeds: [0.14, 0.3, 0.52, 1, 1.22],
  },
  swamp: {
    areaId: 'swamp',
    farColor: 'rgba(14, 24, 22, 0.24)',
    midColor: 'rgba(9, 18, 16, 0.22)',
    foreColor: 'rgba(5, 11, 9, 0.58)',
    accentGlow: 'rgba(138, 212, 178, 0.24)',
    rayColor: 'rgba(154, 198, 178, 0.07)',
    particleColor: '#b2e4c8',
    particleKind: 'spore',
    particleCount: 22,
    silhouetteKind: 'swamp',
    parallaxSpeeds: [0.16, 0.35, 0.58, 1, 1.26],
  },
  fortress: {
    areaId: 'fortress',
    farColor: 'rgba(28, 18, 16, 0.24)',
    midColor: 'rgba(18, 11, 11, 0.22)',
    foreColor: 'rgba(10, 6, 6, 0.6)',
    accentGlow: 'rgba(246, 148, 72, 0.34)',
    rayColor: 'rgba(242, 152, 86, 0.075)',
    particleColor: '#f8a852',
    particleKind: 'spark',
    particleCount: 24,
    silhouetteKind: 'fortress',
    parallaxSpeeds: [0.18, 0.36, 0.6, 1, 1.25],
  },
  rooftop: {
    areaId: 'rooftop',
    farColor: 'rgba(46, 40, 56, 0.38)',
    midColor: 'rgba(28, 24, 38, 0.54)',
    foreColor: 'rgba(16, 14, 24, 0.5)',
    accentGlow: 'rgba(255, 222, 154, 0.3)',
    rayColor: 'rgba(255, 224, 162, 0.09)',
    particleColor: '#ffebc2',
    particleKind: 'bird',
    particleCount: 12,
    silhouetteKind: 'rooftop',
    parallaxSpeeds: [0.14, 0.28, 0.52, 1, 1.18],
  },
  void: {
    areaId: 'void',
    farColor: 'rgba(18, 22, 34, 0.42)',
    midColor: 'rgba(12, 15, 26, 0.62)',
    foreColor: 'rgba(8, 10, 18, 0.6)',
    accentGlow: 'rgba(220, 236, 255, 0.28)',
    rayColor: 'rgba(220, 236, 255, 0.075)',
    particleColor: '#e8f2ff',
    particleKind: 'shard',
    particleCount: 20,
    silhouetteKind: 'void',
    parallaxSpeeds: [0.1, 0.24, 0.48, 1, 1.2],
  },
  ending: {
    areaId: 'ending',
    farColor: 'rgba(248, 232, 198, 0.14)',
    midColor: 'rgba(232, 212, 178, 0.18)',
    foreColor: 'rgba(180, 158, 128, 0.12)',
    accentGlow: 'rgba(255, 242, 204, 0.3)',
    rayColor: 'rgba(255, 240, 198, 0.12)',
    particleColor: '#fff5da',
    particleKind: 'petal',
    particleCount: 14,
    silhouetteKind: 'morning',
    parallaxSpeeds: [0.12, 0.26, 0.48, 1, 1.1],
  },
};

function hashSeed(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/**
 * Renders T5 Layers 2 & 3 (far & mid parallax biome silhouettes + volumetric god-rays)
 * strictly behind world geometry so gameplay readability stays razor-crisp.
 */
export function renderBiomeDepthLayers(
  ctx: CanvasRenderingContext2D,
  areaId: AreaId,
  camX: number,
  vw: number,
  vh: number,
  time: number,
  bossCleared: boolean
): void {
  const spec = BIOME_ATMOSPHERE[areaId] ?? BIOME_ATMOSPHERE.woods;
  if (spec.silhouetteKind === 'interior' || spec.silhouetteKind === 'morning') {
    // Gentle volumetric window light shafts for interior Prologue / Ending
    ctx.save();
    for (let i = 0; i < 2; i++) {
      const sway = Math.sin(time * 0.4 + i * 2) * 18;
      const bx = vw * (0.28 + i * 0.34) + sway;
      const g = ctx.createLinearGradient(bx, 0, bx + 110, vh);
      g.addColorStop(0, spec.rayColor);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 120, 0);
      ctx.lineTo(bx + 240, vh);
      ctx.lineTo(bx + 70, vh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  ctx.save();

  // Diagonal volumetric light shafts behind architecture (brighten gently after boss victory)
  const rayMult = bossCleared ? 1.5 : 1;
  for (let i = 0; i < 3; i++) {
    const sway = Math.sin(time * (0.28 + i * 0.08) + i * 1.9) * 28;
    const base = (((i * 460 - camX * spec.parallaxSpeeds[1]) % (vw + 600)) + (vw + 600)) % (vw + 600) - 240;
    const x0 = base + sway;
    const g = ctx.createLinearGradient(x0, 0, x0 + 90, vh * 0.85);
    g.addColorStop(0, spec.rayColor.replace(/[\d.]+\)$/, (m) => `${(parseFloat(m) * rayMult).toFixed(3)})`));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + 88, 0);
    ctx.lineTo(x0 + 205, vh);
    ctx.lineTo(x0 + 70, vh);
    ctx.closePath();
    ctx.fill();
  }

  // Mid-ground parallax architectural/natural silhouettes (Layer 2b @ spec.parallaxSpeeds[2])
  const scrollMid = camX * spec.parallaxSpeeds[2];
  const tileW = spec.silhouetteKind === 'station' ? 320 : 260;
  const startIdx = Math.floor(scrollMid / tileW) - 1;
  const endIdx = Math.ceil((scrollMid + vw) / tileW) + 1;

  ctx.fillStyle = spec.midColor;
  for (let i = startIdx; i <= endIdx; i++) {
    const sx = Math.round(i * tileW - scrollMid);
    const r = hashSeed(i + 17);
    const r2 = hashSeed(i * 3 + 91);

    switch (spec.silhouetteKind) {
      case 'woods': {
        // Subtle distant mist wisps & soft mossy lantern flickers (no harsh vertical stripe bars!)
        const cx = sx + 100 + Math.round(r2 * 80);
        const mistY = vh - 190 + r * 40 + Math.sin(time * 0.45 + i) * 10;
        const mg = ctx.createRadialGradient(cx, mistY, 12, cx, mistY, 120 + r * 45);
        mg.addColorStop(0, 'rgba(148, 186, 168, 0.085)');
        mg.addColorStop(1, 'rgba(148, 186, 168, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.ellipse(cx, mistY, 120 + r * 45, 52, 0, 0, Math.PI * 2);
        ctx.fill();
        if (r > 0.62) {
          ctx.fillStyle = spec.accentGlow;
          ctx.beginPath();
          ctx.arc(cx, 250 + r2 * 40, 7 + Math.sin(time * 3 + i) * 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = spec.midColor;
        break;
      }
      case 'city': {
        // Victorian gables & occasional warmly lit apartment windows
        const bw = 120 + Math.round(r * 96);
        const bh = 250 + Math.round(r2 * 220);
        const by = vh - bh - 120;
        ctx.fillRect(sx + 16, by, bw, bh + 180);
        // Stepped gothic spire / chimney
        if (r > 0.5) {
          ctx.fillRect(sx + 34, by - 46, 26, 48);
          ctx.beginPath();
          ctx.moveTo(sx + 30, by - 46);
          ctx.lineTo(sx + 47, by - 88);
          ctx.lineTo(sx + 64, by - 46);
          ctx.closePath();
          ctx.fill();
        }
        // Subtle warm flickering windows
        for (let wy = by + 26; wy < vh - 190; wy += 36) {
          for (let wx = sx + 30; wx < sx + bw - 16; wx += 28) {
            if (hashSeed(wx * 0.13 + wy * 0.37) > 0.68) {
              const flk = 0.72 + Math.sin(time * 1.4 + wx + wy) * 0.18;
              ctx.fillStyle = `rgba(238, 198, 126, ${(0.28 * flk).toFixed(2)})`;
              ctx.fillRect(wx, wy, 10, 16);
            }
          }
        }
        ctx.fillStyle = spec.midColor;
        break;
      }
      case 'station': {
        // Soft overhead rain mist lamps (keeps painted gothic station architecture clean)
        if (r > 0.55) {
          ctx.fillStyle = spec.accentGlow;
          ctx.beginPath();
          ctx.arc(sx + 46, 170, 9 + Math.sin(time * 2.2 + i) * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = spec.midColor;
        break;
      }
      case 'valley': {
        // Shattered tilted pale monoliths & distant mirror spires
        const mh = 180 + Math.round(r * 190);
        const mx = sx + 90 + Math.round(r2 * 70);
        ctx.save();
        ctx.translate(mx, vh - 140);
        ctx.rotate((r - 0.5) * 0.24);
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(-14, -mh);
        ctx.lineTo(18, -mh + 28);
        ctx.lineTo(28, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }
      case 'swamp': {
        // Leaning bayou cypress silhouettes + arched broken viaduct
        const bx = sx + 55 + Math.round(r * 110);
        ctx.beginPath();
        ctx.moveTo(bx - 22, vh);
        ctx.lineTo(bx - 8, 220 + r2 * 90);
        ctx.lineTo(bx + 12, 220 + r2 * 90);
        ctx.lineTo(bx + 26, vh);
        ctx.closePath();
        ctx.fill();
        // Hanging reed veil
        ctx.fillRect(bx - 38, 250 + r * 40, 4, 86);
        ctx.fillRect(bx + 24, 240 + r2 * 50, 3, 94);
        break;
      }
      case 'fortress': {
        // Jagged obsidian battlements & distant rising ash plumes
        const cw = 136 + Math.round(r * 70);
        const ch = 220 + Math.round(r2 * 180);
        const cy = vh - ch - 130;
        ctx.fillRect(sx + 10, cy, cw, ch + 180);
        for (let bx = sx + 10; bx < sx + cw; bx += 28) {
          ctx.fillRect(bx, cy - 22, 16, 22);
        }
        if (r > 0.6) {
          const glowY = cy + 64;
          ctx.fillStyle = spec.accentGlow;
          ctx.beginPath();
          ctx.arc(sx + cw / 2, glowY, 16 + Math.sin(time * 3.5 + i) * 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = spec.midColor;
        }
        break;
      }
      case 'rooftop': {
        // Peaceful distant cathedral spires bathed in pale gold dawn
        const rw = 100 + Math.round(r * 80);
        const rh = 110 + Math.round(r2 * 120);
        ctx.fillRect(sx + 20, vh - rh - 140, rw, rh + 180);
        if (r > 0.5) {
          ctx.beginPath();
          ctx.moveTo(sx + 48, vh - rh - 140);
          ctx.lineTo(sx + 66, vh - rh - 210);
          ctx.lineTo(sx + 84, vh - rh - 140);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'void': {
        // Slowly bobbing floating fractured obsidian monoliths
        const bob = Math.sin(time * 0.6 + i * 1.4) * 14;
        const vy = 150 + r * 210 + bob;
        ctx.beginPath();
        ctx.moveTo(sx + 90, vy - 54);
        ctx.lineTo(sx + 126, vy);
        ctx.lineTo(sx + 96, vy + 70);
        ctx.lineTo(sx + 62, vy + 10);
        ctx.closePath();
        ctx.fill();
        break;
      }
    }
  }

  // Station exclusive: quiet ghostly distant night train gliding smoothly past every 14s!
  if (spec.silhouetteKind === 'station') {
    const cycle = (time * 130) % (vw + 1600);
    const tx = vw + 260 - cycle;
    const ty = 408;
    ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    for (let c = 0; c < 4; c++) {
      const cx = tx + c * 158;
      ctx.fillRect(cx, ty, 146, 56);
      ctx.fillStyle = 'rgba(235, 206, 142, 0.34)';
      for (let w = 0; w < 5; w++) {
        ctx.fillRect(cx + 12 + w * 26, ty + 14, 16, 16);
      }
      ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    }
  }

  ctx.restore();
}

/**
 * Renders T5 Layer 4 & Layer 5: living ambient fauna/motes & subtle bottom foreground framing
 * at 1.2x+ parallax without ever obscuring platforms, traps, or the player.
 */
export function renderBiomeForeground(
  ctx: CanvasRenderingContext2D,
  areaId: AreaId,
  camX: number,
  vw: number,
  vh: number,
  time: number
): void {
  const spec = BIOME_ATMOSPHERE[areaId] ?? BIOME_ATMOSPHERE.woods;
  ctx.save();

  // Layer 4: Living biome particles (fireflies, drifting spores, rising sparks, birds, shards, petals)
  for (let i = 0; i < spec.particleCount; i++) {
    const seed = hashSeed(i * 19.7 + 4.3);
    const seed2 = hashSeed(i * 41.2 + 88.1);
    const px =
      (((seed * vw * 1.4 - camX * 0.8 + Math.sin(time * (0.4 + seed2 * 0.6) + i) * 32) %
        (vw + 80)) +
        (vw + 80)) %
        (vw + 80) -
      40;

    let py = 0;
    if (spec.particleKind === 'spark' || spec.particleKind === 'spore') {
      const drift = (time * (28 + seed * 34) + seed2 * vh) % (vh + 40);
      py = vh + 20 - drift;
    } else if (spec.particleKind === 'petal' || spec.particleKind === 'rainMote') {
      const drift = (time * (18 + seed * 22) + seed2 * vh) % (vh + 40);
      py = -20 + drift;
    } else if (spec.particleKind === 'bird') {
      const bx = ((time * (52 + seed * 28) + seed2 * (vw + 400)) % (vw + 300)) - 150;
      const by = 110 + seed * 170 + Math.sin(time * 2.5 + i) * 14;
      const wing = Math.sin(time * 9 + i * 1.7) * 5;
      ctx.strokeStyle = 'rgba(20, 22, 34, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by + wing);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 9, by + wing);
      ctx.stroke();
      continue;
    } else {
      py = 110 + seed2 * (vh - 200) + Math.sin(time * (0.9 + seed) + i * 2.1) * 18;
    }

    const alpha = 0.28 + (Math.sin(time * (2.4 + seed * 2) + i * 1.3) * 0.5 + 0.5) * 0.52;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = spec.particleColor;
    const sz = spec.particleKind === 'firefly' ? 3 : spec.particleKind === 'shard' ? 3 : 2;
    ctx.fillRect(Math.round(px), Math.round(py), sz, sz);
  }
  ctx.globalAlpha = 1;

  // Layer 5: Subtle deep-parallax lower silhouette tufts (1.2x+) framing edges cleanly
  if (spec.silhouetteKind !== 'interior' && spec.silhouetteKind !== 'morning') {
    const scrollF = camX * spec.parallaxSpeeds[4];
    const step = 360;
    const startF = Math.floor(scrollF / step) - 1;
    const endF = Math.ceil((scrollF + vw) / step) + 1;
    ctx.fillStyle = spec.foreColor;
    for (let i = startF; i <= endF; i++) {
      const fx = Math.round(i * step - scrollF);
      const fh = 26 + Math.round(hashSeed(i * 11 + 3) * 32);
      ctx.beginPath();
      ctx.moveTo(fx, vh + 2);
      ctx.quadraticCurveTo(fx + 65, vh - fh, fx + 150, vh + 2);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}
