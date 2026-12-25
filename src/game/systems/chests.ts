import type { AreaId, Rect } from '../types';

export type ChestStyle = 'wood' | 'iron' | 'gilded';

export interface ChestDef {
  id: string;
  areaId: AreaId;
  x: number;
  y: number; // ground/platform surface Y (chest sits squarely on top)
  style: ChestStyle;
  souls: number;
}

/**
 * Streamlined Souls-Only Chests:
 *   - Fewer, intentionally placed rewards (5 total across the campaign)
 *   - Opening bursts golden soul orbs directly into Karim's lantern — NO lore popup, NO clutter!
 *   - Persisted per save slot via `openedChests`.
 */
export const CHESTS_BY_AREA: Partial<Record<AreaId, ChestDef[]>> = {
  woods: [
    {
      id: 'chest_woods_1',
      areaId: 'woods',
      x: 1185,
      y: 410,
      style: 'wood',
      souls: 10,
    },
  ],
  city: [
    {
      id: 'chest_city_1',
      areaId: 'city',
      x: 1640,
      y: 392,
      style: 'iron',
      souls: 14,
    },
  ],
  valley: [
    {
      id: 'chest_valley_1',
      areaId: 'valley',
      x: 1990,
      y: 382,
      style: 'gilded',
      souls: 18,
    },
  ],
  fortress: [
    {
      id: 'chest_fortress_1',
      areaId: 'fortress',
      x: 1655,
      y: 392,
      style: 'gilded',
      souls: 22,
    },
  ],
  void: [
    {
      id: 'chest_void_1',
      areaId: 'void',
      x: 1030,
      y: 392,
      style: 'gilded',
      souls: 25,
    },
  ],
};

export const ALL_CHESTS: ChestDef[] = Object.values(CHESTS_BY_AREA).flatMap((list) => list ?? []);

export function findNearbyChest(
  chests: ChestDef[],
  openedChests: Set<string>,
  player: Rect
): ChestDef | null {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  for (const ch of chests) {
    if (openedChests.has(ch.id)) continue;
    if (Math.hypot(px - ch.x, py - (ch.y - 18)) < 68) {
      return ch;
    }
  }
  return null;
}

/** Draws a crisp pixel-art hinged chest with optional open glow & lid animation progress (0..1). */
export function drawChest(
  ctx: CanvasRenderingContext2D,
  ch: ChestDef,
  time: number,
  openProgress: number,
  highlight: boolean
): void {
  const x = Math.round(ch.x - 19);
  const y = Math.round(ch.y - 28);
  const w = 38;
  const h = 28;
  const bodyColor =
    ch.style === 'gilded' ? '#5e3c1f' : ch.style === 'iron' ? '#2c323e' : '#4f3524';
  const trimColor =
    ch.style === 'gilded' ? '#dfb65f' : ch.style === 'iron' ? '#7b8799' : '#9c7d48';
  const shadeColor =
    ch.style === 'gilded' ? '#3a2210' : ch.style === 'iron' ? '#1a1e26' : '#301f15';

  ctx.save();
  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
  ctx.fillRect(x - 3, ch.y - 3, w + 6, 5);

  // Subtle soul-glow beacon when closed & player approaches
  if (highlight && openProgress < 0.05) {
    const pulse = 0.5 + Math.sin(time * 4.5) * 0.5;
    const g = ctx.createRadialGradient(ch.x, ch.y - 16, 4, ch.x, ch.y - 16, 48 + pulse * 10);
    g.addColorStop(0, 'rgba(184, 226, 255, 0.48)');
    g.addColorStop(1, 'rgba(184, 226, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y - 16, 58, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pale-blue soul radiance when open
  if (openProgress > 0.05) {
    const og = ctx.createRadialGradient(ch.x, ch.y - 22, 2, ch.x, ch.y - 30, 52 * openProgress);
    og.addColorStop(0, `rgba(184, 226, 255, ${0.42 * openProgress})`);
    og.addColorStop(1, 'rgba(184, 226, 255, 0)');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(ch.x, ch.y - 26, 52, 0, Math.PI * 2);
    ctx.fill();
  }

  // Chest base box
  ctx.fillStyle = bodyColor;
  ctx.fillRect(x, y + 10, w, h - 10);
  ctx.fillStyle = shadeColor;
  ctx.fillRect(x, y + 22, w, 6);

  // Vertical reinforcing straps
  ctx.fillStyle = trimColor;
  ctx.fillRect(x, y + 10, 4, h - 10);
  ctx.fillRect(x + w - 4, y + 10, 4, h - 10);
  ctx.fillRect(x, y + 10, w, 2);

  // Open interior glow
  if (openProgress > 0.08) {
    ctx.fillStyle = '#18100a';
    ctx.fillRect(x + 3, y + 9, w - 6, 6);
    ctx.fillStyle = '#cdeaff';
    ctx.fillRect(x + 12, y + 10, 14, 3);
  }

  // Hinged lid lifting back cleanly as `openProgress` goes 0 -> 1
  const lidLift = Math.round(openProgress * 12);
  const lidH = Math.max(5, Math.round(11 - openProgress * 4));
  ctx.fillStyle = bodyColor;
  ctx.fillRect(x - 1, y + 1 - lidLift, w + 2, lidH);
  ctx.fillStyle = trimColor;
  ctx.fillRect(x - 1, y - lidLift, w + 2, 2);
  ctx.fillRect(x - 1, y + 1 - lidLift, 4, lidH);
  ctx.fillRect(x + w - 3, y + 1 - lidLift, 4, lidH);

  // Front clasp lock
  ctx.fillStyle = trimColor;
  ctx.fillRect(ch.x - 4, y + 10 - Math.round(lidLift * 0.25), 8, 8);
  ctx.fillStyle = '#18120c';
  ctx.fillRect(ch.x - 1, y + 13 - Math.round(lidLift * 0.25), 2, 3);

  ctx.restore();
}
