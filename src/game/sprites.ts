import { DOOR_THEMES } from './doors';
import { getSpritePack, type ExtractedFrame } from './spriteImages';
import type {
  AreaId,
  BossId,
  CutsceneActorPose,
  ElevatorRuntime,
  EnemyKind,
  LadderDef,
  ObstacleDef,
  PlayerAnimState,
  PropDef,
  PuzzleNodeKind,
  WeaponId,
} from './types';
import { WEAPONS } from './weapons';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawFrameAnchored(
  ctx: CanvasRenderingContext2D,
  frame: ExtractedFrame,
  scale: number,
  offsetX = 0,
  offsetY = 0,
  useFlash = false
): void {
  const drawW = frame.w * scale;
  const drawH = frame.h * scale;
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    useFlash && frame.flashCanvas ? frame.flashCanvas : frame.canvas,
    Math.round(-drawW / 2 + offsetX),
    Math.round(-drawH + offsetY),
    Math.round(drawW),
    Math.round(drawH)
  );
  ctx.imageSmoothingEnabled = prevSmooth;
}

export function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  facing: 1 | -1,
  anim: PlayerAnimState,
  time: number,
  invulnFlash: boolean,
  scaleX = 1,
  scaleY = 1,
  weaponId: WeaponId = 'ashen_blade',
  classicIdle = false
): void {
  const cx = Math.round(x + w / 2);
  const bottom = Math.round(y + h);
  const weapon = WEAPONS[weaponId];

  ctx.save();
  ctx.translate(cx, bottom);
  ctx.scale(facing * scaleX, scaleY);

  if (invulnFlash && Math.floor(time * 24) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const pack = getSpritePack();
  if (pack.hero.length === 8) {
    const hasExtra = pack.heroExtra.length === 8;
    const hasInteract = pack.heroInteract.length >= 4;
    const refH = Math.max(1, pack.hero[0].h);
    const targetBodyH = 60;
    const baseScale = targetBodyH / refH;

    let frame: ExtractedFrame = pack.hero[0];
    let frameScale = baseScale;
    let offsetX = 0;
    let offsetY = 0;
    let useFlash = false;

    const idleFluidOk = pack.heroIdleFluid.length >= 4 && pack.heroIdleFluid[0].h > 10;
    const jumpFluidOk = pack.heroJumpFluid.length >= 4 && pack.heroJumpFluid[0].h > 10;
    const walkFluidOk = pack.heroWalkFluid.length >= 4 && pack.heroWalkFluid[0].h > 10;
    const runFluidOk = pack.heroRunFluid.length >= 4 && pack.heroRunFluid[0].h > 10;
    const interactFluidOk = pack.heroInteractFluid.length >= 8 && pack.heroInteractFluid[0].h > 10;

    const pickFrame = (arr: ExtractedFrame[], idx: number, fallback: ExtractedFrame): ExtractedFrame => {
      const cand = arr[idx];
      return cand && cand.h > 8 ? cand : fallback;
    };

    // Normalized scaling so switching sheets NEVER pops character height
    const fitToTarget = (f: ExtractedFrame, mult = 1): number =>
      (targetBodyH / Math.max(1, f.h)) * mult;

    // T1 unified true-alpha PNG sprite sheets (model-sheet locked; classicIdle stays strictly on pack.hero[0])
    const useV2Hero =
      !classicIdle &&
      pack.heroV2Locomotion.length >= 8 &&
      pack.heroV2Actions.length >= 8 &&
      pack.heroV2Interact.length >= 8 &&
      pack.heroV2Actions[1].h > 10;

    if (useV2Hero) {
      const loco = pack.heroV2Locomotion; // 0..3=walk, 4..7=run
      const act = pack.heroV2Actions; // 0=idleFront,1=idleSide,2=jump,3=fall,4=dash,5=windup,6=slash,7=heavySlam
      const inter = pack.heroV2Interact; // 0=climbA,1=climbB,2=crouch,3=pullLever,4=kneelInspect,5=lanternRaise,6=hurt,7=kneelResolve
      if (anim.name === 'walk') {
        const idx = Math.floor(anim.timer * 8.5) % 4;
        frame = pickFrame(loco, idx, act[1]);
        frameScale = fitToTarget(frame, 1.0);
        offsetY = -Math.abs(Math.sin(anim.timer * Math.PI * 3.4)) * 0.9;
      } else if (anim.name === 'run') {
        const idx = 4 + (Math.floor(anim.timer * 12) % 4);
        frame = pickFrame(loco, idx, act[4]);
        frameScale = fitToTarget(frame, 0.99);
        offsetY = -Math.abs(Math.sin(anim.timer * Math.PI * 4.6)) * 1.4;
      } else if (anim.name === 'climb') {
        const idx = Math.floor(anim.timer * 7) % 2;
        frame = pickFrame(inter, idx, act[1]);
        frameScale = fitToTarget(frame, 1.02);
      } else if (anim.name === 'crouch') {
        frame = pickFrame(inter, 2, act[1]);
        frameScale = fitToTarget(frame, 0.88);
      } else if (anim.name === 'jump' || anim.name === 'doubleJump') {
        frame = pickFrame(act, 2, act[1]);
        frameScale = fitToTarget(frame, anim.name === 'doubleJump' ? 1.03 : 1.0);
      } else if (anim.name === 'fall') {
        frame = pickFrame(act, 3, act[1]);
        frameScale = fitToTarget(frame, 1.04);
      } else if (anim.name === 'land') {
        const p = Math.min(1, anim.timer / 0.16);
        frame = p < 0.5 ? pickFrame(inter, 2, act[1]) : pickFrame(inter, 7, act[1]);
        frameScale = fitToTarget(frame, p < 0.5 ? 0.88 : 0.94);
      } else if (anim.name === 'dash') {
        frame = pickFrame(act, 4, act[1]);
        frameScale = fitToTarget(frame, 0.98);
      } else if (
        anim.name === 'attackLight' ||
        anim.name === 'attackLight2' ||
        anim.name === 'attackLight3' ||
        anim.name === 'attackDash'
      ) {
        const p = Math.min(1, anim.timer / weapon.lightDuration);
        if (anim.name === 'attackDash') {
          frame = pickFrame(act, 4, act[6]);
          offsetX = 12;
        } else if (p < 0.28) {
          frame = pickFrame(act, 5, act[6]);
          offsetX = -3;
        } else if (anim.name === 'attackLight3') {
          frame = pickFrame(act, 7, act[6]);
          offsetX = 10;
        } else {
          frame = pickFrame(act, 6, act[1]);
          offsetX = 10;
        }
        frameScale = fitToTarget(frame, 1.03);
      } else if (anim.name === 'attackHeavy' || anim.name === 'attackPlunge') {
        const p = Math.min(1, anim.timer / weapon.heavyDuration);
        if (anim.name === 'attackPlunge') {
          frame = pickFrame(act, 7, act[6]);
          offsetY = 3;
        } else if (p < 0.42) {
          frame = pickFrame(act, 5, act[6]);
          offsetX = -4;
        } else {
          frame = pickFrame(act, 7, act[6]);
          offsetX = 12;
        }
        frameScale = fitToTarget(frame, 1.06);
      } else if (anim.name === 'hurt' || anim.name === 'knockback') {
        frame = pickFrame(inter, 6, act[1]);
        frameScale = fitToTarget(frame, 0.96);
        useFlash = anim.name === 'hurt' && Math.floor(time * 20) % 2 === 0;
      } else if (anim.name === 'interact' || anim.name === 'reachMemory') {
        frame = pickFrame(inter, 4, act[1]);
        frameScale = fitToTarget(frame, 0.9);
      } else if (anim.name === 'pullLever') {
        frame = pickFrame(inter, 3, act[1]);
        frameScale = fitToTarget(frame, 0.98);
        offsetX = 4;
      } else if (anim.name === 'kindleBrazier' || anim.name === 'soulPulse') {
        frame = pickFrame(inter, 5, act[1]);
        frameScale = fitToTarget(frame, 1.04);
      } else if (anim.name === 'lookUp') {
        frame = pickFrame(inter, 5, act[1]);
        frameScale = fitToTarget(frame, 1.02);
      } else if (anim.name === 'death') {
        frame = pickFrame(inter, 7, act[1]);
        frameScale = fitToTarget(frame, 0.86);
      } else if (anim.name === 'getUp') {
        const p = Math.min(1, anim.timer / 1.4);
        frame = p < 0.5 ? pickFrame(inter, 7, act[1]) : p < 0.85 ? pickFrame(inter, 4, act[1]) : act[1];
        frameScale = fitToTarget(frame, p < 0.85 ? 0.9 : 1.0);
      } else {
        // Gentle idle breathing between neutral standing views
        frame = Math.floor(time * 1.1) % 6 === 0 ? act[0] : act[1];
        frameScale = fitToTarget(frame, 1.0);
        offsetY = Math.sin(time * 2.1) * 0.7;
      }
    } else if (anim.name === 'walk') {
      if (pack.heroWalk.length >= 4 && walkFluidOk) {
        // 8-frame seamless interleaved stride cycle!
        const walkCycle: ExtractedFrame[] = [
          pack.heroWalk[0],
          pack.heroWalkFluid[0],
          pack.heroWalk[1],
          pack.heroWalkFluid[1],
          pack.heroWalk[2],
          pack.heroWalkFluid[2],
          pack.heroWalk[3],
          pack.heroWalkFluid[3],
        ];
        const idx = Math.floor(anim.timer * 11.5) % walkCycle.length;
        frame = walkCycle[idx] && walkCycle[idx].h > 8 ? walkCycle[idx] : pack.heroWalk[idx % pack.heroWalk.length];
        frameScale = fitToTarget(frame, 1.0);
        offsetY = -Math.abs(Math.sin(anim.timer * Math.PI * 3.6)) * 1.1;
      } else if (pack.heroWalk.length >= 4) {
        const idx = Math.floor(anim.timer * 8.5) % pack.heroWalk.length;
        frame = pack.heroWalk[idx];
        frameScale = fitToTarget(pack.heroWalk[0], 1.0);
      } else {
        frame = pack.hero[Math.floor(anim.timer * 7) % 2 === 0 ? 1 : 2];
      }
    } else if (anim.name === 'run') {
      if (pack.heroRun.length >= 4 && runFluidOk) {
        // 8-frame dynamic sprint cycle!
        const runCycle: ExtractedFrame[] = [
          pack.heroRun[0],
          pack.heroRunFluid[0],
          pack.heroRun[1],
          pack.heroRunFluid[1],
          pack.heroRun[2],
          pack.heroRunFluid[2],
          pack.heroRun[3],
          pack.heroRunFluid[3],
        ];
        const idx = Math.floor(anim.timer * 15) % runCycle.length;
        frame = runCycle[idx] && runCycle[idx].h > 8 ? runCycle[idx] : pack.heroRun[idx % pack.heroRun.length];
        frameScale = fitToTarget(frame, 0.99);
        offsetY = -Math.abs(Math.sin(anim.timer * Math.PI * 4.8)) * 1.8;
      } else if (pack.heroRun.length >= 4) {
        const idx = Math.floor(anim.timer * 11.5) % pack.heroRun.length;
        frame = pack.heroRun[idx];
        frameScale = fitToTarget(pack.heroRun[0], 0.99);
      } else {
        const seq = [1, 3, 2, 3];
        frame = pack.hero[seq[Math.floor(anim.timer * 10) % seq.length]];
      }
    } else if (anim.name === 'crouch' && (hasExtra || interactFluidOk)) {
      frame = interactFluidOk ? pickFrame(pack.heroInteractFluid, 4, pack.heroExtra[0]) : pack.heroExtra[0];
      frameScale = fitToTarget(frame, 0.86);
    } else if (anim.name === 'doubleJump') {
      if (jumpFluidOk) {
        frame = Math.floor(anim.timer * 16) % 2 === 0 ? pack.heroJumpFluid[2] : (hasExtra ? pack.heroExtra[1] : pack.hero[4]);
        frameScale = fitToTarget(frame, 1.03);
      } else {
        frame = hasExtra ? pack.heroExtra[1] : pack.hero[4];
        if (hasExtra) frameScale = fitToTarget(pack.heroExtra[0], 1.04);
      }
    } else if (anim.name === 'jump') {
      if (jumpFluidOk) {
        // Sequential launch -> rising -> apex tuck progression
        const phase = anim.timer % 0.65;
        if (phase < 0.08) {
          frame = pickFrame(pack.heroJumpFluid, 0, pack.hero[4]);
        } else if (phase < 0.28) {
          frame = pickFrame(pack.heroJumpFluid, 1, pack.hero[4]);
        } else {
          frame = Math.floor(anim.timer * 8) % 2 === 0 ? pack.hero[4] : pickFrame(pack.heroJumpFluid, 2, pack.hero[4]);
        }
        frameScale = fitToTarget(frame, 1.01);
      } else {
        frame = pack.hero[4];
      }
    } else if (anim.name === 'fall') {
      if (jumpFluidOk) {
        frame = Math.floor(anim.timer * 7) % 2 === 0 ? pickFrame(pack.heroJumpFluid, 3, pack.hero[5]) : pack.hero[5];
        frameScale = fitToTarget(frame, 1.0);
      } else {
        frame = pack.hero[5];
      }
    } else if (anim.name === 'land') {
      if (interactFluidOk) {
        const p = Math.min(1, anim.timer / 0.16);
        frame = p < 0.5 ? pickFrame(pack.heroInteractFluid, 4, pack.hero[5]) : pickFrame(pack.heroInteractFluid, 5, pack.hero[0]);
        frameScale = fitToTarget(frame, p < 0.5 ? 0.88 : 0.94);
      } else {
        frame = pack.hero[5];
      }
    } else if (anim.name === 'dash') {
      frame = pack.hero[6];
    } else if (
      anim.name === 'attackLight' ||
      anim.name === 'attackLight2' ||
      anim.name === 'attackLight3' ||
      anim.name === 'attackDash'
    ) {
      const p = Math.min(1, anim.timer / weapon.lightDuration);
      if (p < 0.22 && hasExtra && anim.name !== 'attackDash') {
        frame = pack.heroExtra[2];
        frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.02;
        offsetX = -3;
      } else if (anim.name === 'attackLight2' && hasExtra) {
        frame = pack.heroExtra[1];
        frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.06;
        offsetX = 11;
      } else if (anim.name === 'attackLight3' && hasExtra) {
        frame = pack.heroExtra[3];
        frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.06;
        offsetX = 14;
      } else if (anim.name === 'attackDash') {
        frame = pack.hero[6];
        offsetX = 14;
      } else {
        frame = pack.hero[7];
        offsetX = 10;
      }
    } else if (anim.name === 'attackHeavy' || anim.name === 'attackPlunge') {
      const p = Math.min(1, anim.timer / weapon.heavyDuration);
      if (hasExtra) {
        if (anim.name === 'attackPlunge') {
          frame = pack.heroExtra[3];
          frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.08;
          offsetY = 4;
        } else if (p < 0.42) {
          frame = pack.heroExtra[2];
          frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.06;
          offsetX = -4;
        } else {
          frame = pack.heroExtra[3];
          frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 1.06;
          offsetX = 14;
        }
      } else {
        frame = pack.hero[7];
        offsetX = 11;
      }
    } else if (anim.name === 'hurt' || anim.name === 'knockback') {
      frame = hasExtra ? pack.heroExtra[4] : pack.hero[5];
      if (hasExtra) frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 0.94;
      useFlash = anim.name === 'hurt' && Math.floor(time * 20) % 2 === 0;
    } else if (anim.name === 'interact' && (hasExtra || interactFluidOk)) {
      if (interactFluidOk) {
        const idx = Math.floor(anim.timer * 3.2) % 2;
        frame = idx === 0 ? pickFrame(pack.heroInteractFluid, 0, pack.heroExtra[5]) : pickFrame(pack.heroInteractFluid, 1, pack.heroExtra[5]);
        frameScale = fitToTarget(frame, idx === 0 ? 0.98 : 0.88);
      } else {
        frame = pack.heroExtra[5];
        frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 0.86;
      }
    } else if (anim.name === 'pullLever') {
      if (interactFluidOk && Math.floor(anim.timer * 4.5) % 2 === 1) {
        frame = pickFrame(pack.heroInteractFluid, 2, pack.heroInteract[0] ?? pack.hero[7]);
      } else {
        frame = hasInteract ? pack.heroInteract[0] : hasExtra ? pack.heroExtra[5] : pack.hero[7];
      }
      frameScale = fitToTarget(frame, 0.98);
      offsetX = 4;
    } else if (anim.name === 'reachMemory') {
      if (interactFluidOk) {
        const seq = [pack.heroInteractFluid[0], pack.heroInteractFluid[7], pack.heroInteract[1] ?? pack.heroInteractFluid[0]];
        const chosen = seq[Math.floor(anim.timer * 2.2) % seq.length];
        frame = chosen && chosen.h > 8 ? chosen : pack.hero[0];
      } else {
        frame = hasInteract ? pack.heroInteract[1] : hasExtra ? pack.heroExtra[6] : pack.hero[0];
      }
      frameScale = fitToTarget(frame, 1.01);
      offsetX = 3;
    } else if (anim.name === 'kindleBrazier') {
      if (interactFluidOk) {
        const phase = Math.floor(anim.timer * 3.2) % 3;
        const cand = phase === 0 ? pack.heroInteractFluid[7] : phase === 1 ? pack.heroInteractFluid[3] : pack.heroInteract[2];
        frame = cand && cand.h > 8 ? cand : pack.hero[0];
      } else {
        frame = hasInteract ? pack.heroInteract[2] : hasExtra ? pack.heroExtra[5] : pack.hero[0];
      }
      frameScale = fitToTarget(frame, 0.99);
      offsetX = 2;
    } else if (anim.name === 'lookUp') {
      if (interactFluidOk && Math.floor(anim.timer * 1.4) % 2 === 1) {
        frame = pickFrame(pack.heroInteractFluid, 6, pack.heroInteract[3] ?? pack.hero[0]);
      } else {
        frame = hasInteract ? pack.heroInteract[3] : pack.hero[0];
      }
      frameScale = fitToTarget(frame, 1.01);
    } else if (anim.name === 'soulPulse' && (hasExtra || interactFluidOk)) {
      frame = interactFluidOk && Math.floor(anim.timer * 8) % 2 === 0
        ? pickFrame(pack.heroInteractFluid, 3, pack.heroExtra[6])
        : pack.heroExtra[6];
      frameScale = fitToTarget(frame, 1.05);
    } else if (anim.name === 'death') {
      if (hasExtra) {
        frame = pack.heroExtra[7];
        frameScale = (targetBodyH / Math.max(1, pack.heroExtra[0].h)) * 0.72;
      } else {
        const p = Math.min(1, anim.timer / 0.7);
        ctx.translate(-p * 8, p * 4);
        ctx.rotate(-p * 1.48);
        ctx.globalAlpha *= Math.max(0.25, 1 - p * 0.65);
      }
    } else if (anim.name === 'getUp') {
      const p = Math.min(1, anim.timer / 1.4);
      if (hasExtra && p < 0.35) {
        frame = pack.heroExtra[7];
        frameScale = fitToTarget(pack.heroExtra[0], 0.72);
      } else if (interactFluidOk && p < 0.6) {
        frame = pickFrame(pack.heroInteractFluid, 4, pack.heroExtra[5] ?? pack.hero[0]);
        frameScale = fitToTarget(frame, 0.86);
      } else if (interactFluidOk && p < 0.85) {
        frame = pickFrame(pack.heroInteractFluid, 5, pack.hero[0]);
        frameScale = fitToTarget(frame, 0.94);
      } else if (hasExtra && p < 0.9) {
        frame = pack.heroExtra[5];
        frameScale = fitToTarget(pack.heroExtra[0], 0.86);
      } else {
        frame = pack.hero[0];
      }
    } else {
      if (!classicIdle && idleFluidOk) {
        // Gentle 6-beat breathing, cloak ripple, and soft blinking eye cycle
        const idleSeq: ExtractedFrame[] = [
          pack.hero[0],
          pack.heroIdleFluid[0],
          pack.heroIdleFluid[1],
          pack.heroIdleFluid[2],
          pack.heroIdleFluid[1],
          pack.heroIdleFluid[3],
        ];
        const idx = Math.floor(time * 2.4) % idleSeq.length;
        frame = idleSeq[idx] && idleSeq[idx].h > 8 ? idleSeq[idx] : pack.hero[0];
        frameScale = fitToTarget(frame, 1.0);
        offsetY = Math.sin(time * 2.2) * 0.9;
      } else {
        frame = pack.hero[0];
        offsetY = Math.sin(time * 2.5) * 1.1;
      }
    }

    // Soft ground shadow
    if (anim.name !== 'jump' && anim.name !== 'fall' && anim.name !== 'doubleJump') {
      ctx.fillStyle = 'rgba(0,0,0,0.44)';
      ctx.beginPath();
      ctx.ellipse(0, -1, 15, 3.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    drawFrameAnchored(ctx, frame, frameScale, offsetX, offsetY, useFlash);

    // Real generated weapon illustration flashed in hand on non-default weapons & swings
    const weaponIdx =
      weaponId === 'mirror_shard'
        ? 1
        : weaponId === 'bell_hammer'
        ? 2
        : weaponId === 'lantern_scythe'
        ? 3
        : 0;
    const isAttacking =
      anim.name === 'attackLight' ||
      anim.name === 'attackLight2' ||
      anim.name === 'attackLight3' ||
      anim.name === 'attackDash' ||
      anim.name === 'attackHeavy' ||
      anim.name === 'attackPlunge';

    if (isAttacking && pack.weaponIcons[weaponIdx]) {
      const wf = pack.weaponIcons[weaponIdx];
      const isHeavyMove = anim.name === 'attackHeavy' || anim.name === 'attackPlunge';
      const dur = isHeavyMove ? weapon.heavyDuration : weapon.lightDuration;
      const rawP = Math.min(1, anim.timer / dur);
      // Anticipation pullback -> crisp eased snap follow-through!
      const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
      let swingAngle = 0;
      let reachPush = 0;
      let trailStart = 0;
      let trailEnd = 0;
      let pivotY = -28;
      if (anim.name === 'attackLight') {
        const s = rawP < 0.2 ? -rawP / 0.2 * 0.25 : easeOut((rawP - 0.2) / 0.8);
        swingAngle = -1.7 + s * 2.95;
        reachPush = Math.sin(Math.min(1, rawP) * Math.PI) * 9;
        trailStart = -1.75;
        trailEnd = swingAngle;
      } else if (anim.name === 'attackLight2') {
        const s = rawP < 0.18 ? -rawP / 0.18 * 0.2 : easeOut((rawP - 0.18) / 0.82);
        swingAngle = 1.4 - s * 3.05;
        reachPush = Math.sin(Math.min(1, rawP) * Math.PI) * 11;
        trailStart = swingAngle;
        trailEnd = 1.45;
      } else if (anim.name === 'attackLight3') {
        const s = rawP < 0.24 ? -rawP / 0.24 * 0.3 : easeOut((rawP - 0.24) / 0.76);
        swingAngle = -2.25 + s * 3.65;
        reachPush = Math.sin(Math.min(1, rawP) * Math.PI) * 14;
        trailStart = -2.2;
        trailEnd = swingAngle;
      } else if (anim.name === 'attackDash') {
        const s = easeOut(rawP);
        swingAngle = 0.08 + Math.sin(rawP * Math.PI) * 0.1;
        reachPush = 8 + s * 16;
        pivotY = -25;
      } else if (anim.name === 'attackPlunge') {
        swingAngle = Math.PI * 0.5 + 0.12;
        reachPush = 4;
        pivotY = -18;
      } else {
        // heavy overhead cleave
        const s = rawP < 0.38 ? -Math.sin((rawP / 0.38) * Math.PI * 0.5) * 0.35 : easeOut((rawP - 0.38) / 0.62);
        swingAngle = -2.35 + s * 3.7;
        reachPush = rawP > 0.38 ? Math.sin(((rawP - 0.38) / 0.62) * Math.PI) * 16 : -4;
        trailStart = -2.3;
        trailEnd = swingAngle;
      }

      // Luminous crescent blade smear trail behind the sword
      if (rawP > (isHeavyMove ? 0.32 : 0.16) && rawP < 0.92 && anim.name !== 'attackDash' && anim.name !== 'attackPlunge') {
        const trailAlpha = Math.sin(((rawP - 0.16) / 0.76) * Math.PI) * (isHeavyMove ? 0.62 : 0.46);
        const arcR = (isHeavyMove ? weapon.heavyReach : weapon.reach) * 0.72;
        ctx.save();
        ctx.translate(10 + reachPush * 0.35, pivotY);
        ctx.strokeStyle = isHeavyMove ? weapon.heavyColor : weapon.slashColor;
        ctx.globalAlpha = Math.max(0, trailAlpha);
        ctx.lineWidth = isHeavyMove ? 14 : 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, arcR, trailStart - Math.PI / 2, trailEnd - Math.PI / 2, false);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = Math.max(0, trailAlpha * 0.7);
        ctx.lineWidth = isHeavyMove ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, arcR + 2, trailStart - Math.PI / 2 + 0.15, trailEnd - Math.PI / 2, false);
        ctx.stroke();
        ctx.restore();
      } else if (anim.name === 'attackDash' && rawP > 0.1 && rawP < 0.85) {
        ctx.save();
        ctx.globalAlpha = Math.sin(rawP * Math.PI) * 0.72;
        ctx.strokeStyle = weapon.slashColor;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(4, -24);
        ctx.lineTo(weapon.reach * 0.98, -24);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(10, -24);
        ctx.lineTo(weapon.reach, -24);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(10 + reachPush, pivotY);
      ctx.rotate(swingAngle);
      const ws = (weaponId === 'lantern_scythe' ? 58 : weaponId === 'bell_hammer' ? 54 : 48) / Math.max(1, wf.h);
      ctx.drawImage(wf.canvas, -wf.w * ws * 0.22, -wf.h * ws * 0.86, wf.w * ws, wf.h * ws);
      ctx.restore();
    }

    // Real generated slash VFX frames (weapon-specific + combo step!)
    if (isAttacking && pack.slashVfx.length >= 8) {
      const isHeavy = anim.name === 'attackHeavy' || anim.name === 'attackPlunge';
      const dur = isHeavy ? weapon.heavyDuration : weapon.lightDuration;
      const p = Math.min(1, anim.timer / dur);
      if (p > (isHeavy ? 0.28 : 0.16) && p < 0.96) {
        const vfxIdx =
          anim.name === 'attackHeavy'
            ? weaponId === 'bell_hammer'
              ? 4
              : weaponId === 'lantern_scythe'
              ? 5
              : 2
            : anim.name === 'attackPlunge'
            ? 7
            : anim.name === 'attackLight3'
            ? weaponId === 'mirror_shard'
              ? 3
              : 7
            : anim.name === 'attackLight2'
            ? 1
            : anim.name === 'attackDash'
            ? 6
            : weaponId === 'mirror_shard'
            ? 1
            : weaponId === 'lantern_scythe'
            ? 5
            : weaponId === 'bell_hammer'
            ? 2
            : 0;
        const vf = pack.slashVfx[vfxIdx];
        if (vf && vf.w > 4) {
          const targetVfxW = isHeavy ? weapon.heavyReach * 1.15 : weapon.reach * 1.12;
          const vs = targetVfxW / Math.max(1, vf.w);
          const fade = Math.sin(Math.min(1, (p - 0.15) / 0.82) * Math.PI);
          ctx.save();
          ctx.globalAlpha = Math.max(0, fade * (isHeavy ? 0.95 : 0.88));
          const vx = anim.name === 'attackHeavy' && weaponId === 'bell_hammer' ? 28 : 34 + p * 18;
          const vy = anim.name === 'attackPlunge' ? -10 : -28;
          ctx.drawImage(vf.canvas, vx - (vf.w * vs) / 2, vy - (vf.h * vs) / 2, vf.w * vs, vf.h * vs);
          ctx.restore();
        }
      }
    } else if (anim.name === 'soulPulse') {
      const p = Math.min(1, anim.timer / 0.4);
      ctx.strokeStyle = `rgba(182, 212, 236, ${1 - p})`;
      ctx.lineWidth = 4 - p * 3;
      ctx.beginPath();
      ctx.arc(0, -28, 16 + p * 130, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  // Fallback minimalist silhouette while loading
  const bob = Math.sin(time * 2.5) * 1.2;
  px(ctx, -8, -42 + bob, 16, 40, '#141720');
  px(ctx, 1, -38 + bob, 2, 2, '#eef2f5');
  px(ctx, 4, -38 + bob, 2, 2, '#cbd6e0');
  ctx.restore();
}

export function drawGhost(
  ctx: CanvasRenderingContext2D,
  character: 'mother' | 'love',
  x: number,
  y: number,
  time: number,
  alpha = 1,
  pose: CutsceneActorPose = 'idle',
  facing: 1 | -1 = -1
): void {
  if (alpha <= 0.01) return;
  const isWalking = pose === 'walk';
  const floatY =
    pose === 'sit' || pose === 'kneel'
      ? Math.sin(time * 1.6) * 0.8
      : isWalking
      ? -Math.abs(Math.sin(time * 6.8)) * 3.2
      : Math.sin(time * 1.9) * 4.4;

  // Delicate breathing scale modulation for organic living presence
  const breathScaleY = 1 + Math.sin(time * 2.1 + (character === 'mother' ? 0 : 1.4)) * 0.016;
  const breathScaleX = 1 - Math.sin(time * 2.1 + (character === 'mother' ? 0 : 1.4)) * 0.008;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + floatY));
  ctx.scale(facing * breathScaleX, breathScaleY);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));

  const glowColor =
    character === 'mother' ? 'rgba(176, 208, 236, 0.28)' : 'rgba(202, 198, 245, 0.26)';
  const pulseR = 58 + Math.sin(time * 2.6) * 7;
  const grad = ctx.createRadialGradient(0, -38, 4, 0, -38, pulseR);
  grad.addColorStop(0, glowColor);
  grad.addColorStop(0.55, character === 'mother' ? 'rgba(148, 190, 224, 0.1)' : 'rgba(176, 168, 224, 0.1)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -38, pulseR, 0, Math.PI * 2);
  ctx.fill();

  // Gentle drifting spirit motes orbiting Mother / Beloved
  const moteColor = character === 'mother' ? '#b8dcf5' : '#dfd4fa';
  for (let i = 0; i < 6; i++) {
    const phase = time * (0.75 + (i % 3) * 0.18) + i * 1.15;
    const mx = Math.sin(phase * 1.2 + i) * (18 + (i % 3) * 9);
    const my = -10 - ((phase * 16) % 72);
    const ma = Math.sin((((phase * 16) % 72) / 72) * Math.PI) * 0.55 * alpha;
    if (ma > 0.05) {
      ctx.save();
      ctx.globalAlpha = ma;
      ctx.fillStyle = moteColor;
      const ms = i % 2 === 0 ? 2 : 3;
      ctx.fillRect(Math.round(mx), Math.round(my), ms, ms);
      ctx.restore();
    }
  }

  const pack = getSpritePack();
  const targetH = character === 'mother' ? 86 : 78;
  const ext = character === 'mother' ? pack.motherExt : pack.loveExt;
  const ok = (f?: ExtractedFrame | null): f is ExtractedFrame => Boolean(f && f.h > 8);
  let frame: ExtractedFrame | null = null;

  if (character === 'mother') {
    const mv2 = pack.motherV2;
    if (mv2.length >= 8 && ok(mv2[0])) {
      // Unified T1 Mother sheet: 0=idle, 1=blink, 2=walkA, 3=walkB, 4=reach, 5=kneelComfort, 6=heartSmile, 7=wave
      if (pose === 'walk') {
        frame = mv2[Math.floor(time * 5.2) % 2 === 0 ? 2 : 3];
      } else if (pose === 'reach') {
        frame = Math.floor(time * 1.8) % 3 === 0 ? mv2[0] : mv2[4];
      } else if (pose === 'comfort' || pose === 'kneel') {
        frame = Math.floor(time * 1.5) % 2 === 0 ? mv2[5] : mv2[6];
      } else if (pose === 'heart') {
        frame = Math.floor(time * 1.6) % 2 === 0 ? mv2[6] : mv2[1];
      } else if (pose === 'wave') {
        frame = mv2[7];
      } else if (pose === 'lookUp') {
        frame = Math.floor(time * 1.5) % 3 === 1 ? mv2[1] : mv2[0];
      } else {
        const idx = Math.floor(time * 1.4) % 7;
        frame = idx === 3 ? mv2[1] : mv2[0];
      }
    } else {
      // Fallback to legacy frames while PNG loads
      const mf = pack.motherFluid;
      const baseIdle = ok(pack.ghosts[0]) ? pack.ghosts[0] : ok(mf[0]) ? mf[0] : null;
      if (pose === 'walk') {
        const cycle = [ext[0], mf[2], ext[1], mf[3]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 6.4) % cycle.length];
      } else if (pose === 'reach') {
        const cycle = [mf[4], pack.ghosts[1], mf[4], mf[0]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 2.1) % cycle.length];
      } else if (pose === 'comfort') {
        const cycle = [mf[5], ext[2], mf[4]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.8) % cycle.length];
      } else if (pose === 'kneel') {
        const cycle = [mf[5], ext[2]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.4) % cycle.length];
      } else if (pose === 'wave') {
        const cycle = [ext[3], mf[7]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 3.8) % cycle.length];
      } else if (pose === 'heart') {
        const cycle = [mf[1], mf[4], baseIdle].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.6) % cycle.length];
      } else if (pose === 'lookUp') {
        const cycle = [mf[0], mf[1], baseIdle].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.5) % cycle.length];
      } else {
        const cycle = [baseIdle, mf[0], mf[1], mf[0], baseIdle, mf[4]].filter(ok);
        if (cycle.length) {
          const seqIdx = Math.floor(time * 1.65) % 8;
          frame = cycle[seqIdx === 2 ? 2 : seqIdx === 6 ? 1 : seqIdx % Math.max(1, Math.min(2, cycle.length))];
        }
      }
      if (!frame && pack.ghosts.length === 4) {
        frame = pose === 'reach' || pose === 'comfort' ? pack.ghosts[1] : pack.ghosts[0];
      }
    }
  } else {
    // Beloved (love)
    const lv2 = pack.loveV2;
    if (lv2.length >= 8 && ok(lv2[0])) {
      // Unified T1 Love sheet: 0=idle, 1=blink, 2=walkA, 3=walkB, 4=reach, 5=sorrow, 6=heartSmile, 7=wave
      if (pose === 'walk') {
        frame = lv2[Math.floor(time * 5.8) % 2 === 0 ? 2 : 3];
      } else if (pose === 'reach') {
        frame = Math.floor(time * 1.9) % 3 === 0 ? lv2[0] : lv2[4];
      } else if (pose === 'comfort') {
        frame = Math.floor(time * 1.8) % 2 === 0 ? lv2[4] : lv2[6];
      } else if (pose === 'heart') {
        frame = Math.floor(time * 1.8) % 2 === 0 ? lv2[6] : lv2[1];
      } else if (pose === 'wave') {
        frame = lv2[7];
      } else if (pose === 'sit' || pose === 'kneel') {
        frame = lv2[5];
      } else if (pose === 'lookUp') {
        frame = Math.floor(time * 1.6) % 3 === 1 ? lv2[1] : lv2[0];
      } else {
        const idx = Math.floor(time * 1.5) % 7;
        frame = idx === 3 ? lv2[1] : lv2[0];
      }
    } else {
      const lf = pack.loveFluid;
      const le = pack.loveExprFluid;
      const baseIdle = ok(pack.ghosts[2]) ? pack.ghosts[2] : ok(lf[0]) ? lf[0] : null;
      if (pose === 'walk') {
        const cycle = [ext[0], le[0], le[1], lf[3], ext[1], le[2], le[3]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 7.8) % cycle.length];
      } else if (pose === 'reach') {
        const cycle = [lf[4], le[6], lf[5], ext[2]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 2.4) % cycle.length];
      } else if (pose === 'comfort') {
        const cycle = [ext[2], lf[5], le[6], lf[6]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 2.0) % cycle.length];
      } else if (pose === 'heart') {
        const cycle = [ext[3], lf[6], le[5]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.9) % cycle.length];
      } else if (pose === 'wave') {
        const cycle = [lf[7], le[7]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 3.8) % cycle.length];
      } else if (pose === 'sit') {
        frame = ok(pack.ghosts[3]) ? pack.ghosts[3] : ok(le[4]) ? le[4] : baseIdle;
      } else if (pose === 'kneel') {
        const cycle = [le[4], pack.ghosts[3], le[5]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.5) % cycle.length];
      } else if (pose === 'lookUp') {
        const cycle = [lf[0], lf[1], le[5]].filter(ok);
        if (cycle.length) frame = cycle[Math.floor(time * 1.7) % cycle.length];
      } else {
        const cycle = [baseIdle, lf[0], lf[1], le[5], lf[0], le[0]].filter(ok);
        if (cycle.length) {
          frame = cycle[Math.floor(time * 2.1) % cycle.length];
        }
      }
      if (!frame && pack.ghosts.length === 4) {
        frame = pose === 'sit' ? pack.ghosts[3] : pack.ghosts[2];
      }
    }
  }

  if (frame) {
    // Gentle waving/swaying body rhythm
    if (pose === 'wave') {
      ctx.rotate(Math.sin(time * 4.8) * 0.032);
    } else if (!isWalking && pose !== 'sit' && pose !== 'kneel') {
      ctx.rotate(Math.sin(time * 1.45 + (character === 'mother' ? 0.4 : 1.8)) * 0.014);
    }
    drawFrameAnchored(ctx, frame, targetH / Math.max(1, frame.h));
    ctx.restore();
    return;
  }

  px(ctx, -8, -48, 16, 48, '#c8d6e2');
  ctx.restore();
}

export function drawEnemy(
  ctx: CanvasRenderingContext2D,
  kind: EnemyKind,
  x: number,
  y: number,
  w: number,
  h: number,
  facing: 1 | -1,
  state: 'idle' | 'patrol' | 'watch' | 'flee' | 'windup' | 'attack' | 'hurt' | 'dead',
  time: number,
  deadTimer = 0
): void {
  ctx.save();
  ctx.translate(Math.round(x + w / 2), Math.round(y + h));
  ctx.scale(facing, 1);

  if (state === 'dead') {
    const p = Math.min(1, deadTimer / 0.45);
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.translate(0, p * 8);
    ctx.scale(1 + p * 0.3, 1 - p * 0.72);
  }

  const telegraph = state === 'windup';
  const hitFlash = state === 'hurt';
  const pack = getSpritePack();

  // Select real generated sprite sheet frames for every enemy kind
  let frame: ExtractedFrame | null = null;
  let refH = 100;
  let targetH = h;
  let offsetY = 0;

  const hasMotion = pack.enemiesMotion.length >= 8;
  // enemiesMotion: [0:watcherIdleB, 1:watcherLunge, 2:chargerSnarl, 3:chargerSkid, 4:sentinelGuard, 5:sentinelSlam, 6:spitterCharge, 7:fleerBlink]
  if (kind === 'watcher' && pack.watcher.length >= 4) {
    refH = pack.watcher[0].h;
    targetH = 74;
    if (state === 'attack' && hasMotion) {
      frame = Math.floor(time * 16) % 2 === 0 ? pack.enemiesMotion[1] : pack.watcher[3];
    } else if (state === 'idle' && hasMotion && Math.floor(time * 2.2) % 2 === 1) {
      frame = pack.enemiesMotion[0];
    } else {
      const idx =
        state === 'attack'
          ? 3
          : state === 'windup'
          ? 2
          : state === 'patrol'
          ? Math.floor(time * 7) % 2
          : 0;
      frame = pack.watcher[idx];
    }
  } else if (kind === 'charger' && pack.charger.length >= 4) {
    refH = pack.charger[0].h;
    targetH = 54;
    if (state === 'windup' && hasMotion) {
      frame = Math.floor(time * 14) % 2 === 0 ? pack.enemiesMotion[2] : pack.charger[2];
    } else if (state === 'hurt' && hasMotion) {
      frame = pack.enemiesMotion[3];
    } else {
      const idx =
        state === 'attack'
          ? 3
          : state === 'windup'
          ? 2
          : state === 'patrol'
          ? Math.floor(time * 9) % 2 === 0
            ? 1
            : 5 < pack.charger.length
            ? 5
            : 0
          : 0;
      frame = pack.charger[idx];
    }
  } else if (kind === 'fleer' && pack.fleer.length >= 2) {
    refH = pack.fleer[0].h;
    targetH = 52;
    offsetY = -12 + Math.sin(time * 5.2 + x * 0.05) * 6;
    if (state === 'flee' && hasMotion && Math.floor(time * 10) % 2 === 0) {
      frame = pack.enemiesMotion[7];
    } else {
      frame = state === 'flee' ? pack.fleer[1] : pack.fleer[0];
    }
  } else if (kind === 'spitter' && pack.spitter.length >= 2) {
    refH = pack.spitter[0].h;
    targetH = 66;
    offsetY = -14 + Math.sin(time * 3.4 + x * 0.03) * 6;
    if (state === 'windup' && hasMotion) {
      frame = pack.enemiesMotion[6];
    } else {
      frame = state === 'windup' || state === 'attack' ? pack.spitter[1] : pack.spitter[0];
    }
  } else if (kind === 'sentinel' && pack.sentinel.length >= 4) {
    refH = pack.sentinel[0].h;
    targetH = 88;
    if (state === 'windup' && hasMotion) {
      frame = pack.enemiesMotion[4];
    } else if (state === 'attack' && hasMotion) {
      frame = Math.floor(time * 14) % 2 === 0 ? pack.enemiesMotion[5] : pack.sentinel[3];
    } else {
      const idx =
        state === 'attack'
          ? 3
          : state === 'windup'
          ? 2
          : state === 'patrol'
          ? Math.floor(time * 6) % 2
          : 0;
      frame = pack.sentinel[idx];
    }
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, -1, w * 0.58, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (frame) {
    drawFrameAnchored(ctx, frame, targetH / Math.max(1, refH), 0, offsetY, hitFlash);
  } else {
    px(ctx, -w / 2, -h, w, h, hitFlash ? '#eae5dc' : '#1b1d24');
  }

  if (state === 'attack' && pack.enemyVfx.length >= 8) {
    const vfxIdx =
      kind === 'watcher'
        ? 0
        : kind === 'charger'
        ? 1
        : kind === 'sentinel'
        ? 2
        : kind === 'spitter'
        ? 4
        : 3;
    const vf = pack.enemyVfx[vfxIdx];
    if (vf && vf.w > 4) {
      const targetW = kind === 'sentinel' ? 92 : kind === 'watcher' ? 68 : 60;
      const vs = targetW / Math.max(1, vf.w);
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.drawImage(vf.canvas, 18 - (vf.w * vs) * 0.25, -h * 0.58 - (vf.h * vs) / 2 + offsetY, vf.w * vs, vf.h * vs);
      ctx.restore();
    }
  }

  if (telegraph) {
    ctx.strokeStyle = 'rgba(224, 86, 86, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -h * 0.55 + offsetY, 18 + Math.sin(time * 28) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawBoss(
  ctx: CanvasRenderingContext2D,
  id: BossId,
  x: number,
  y: number,
  w: number,
  h: number,
  facing: 1 | -1,
  state: string,
  phase: number,
  time: number,
  hitFlash: boolean,
  shieldActive: boolean,
  deadProgress: number,
  moveName = ''
): void {
  const cx = Math.round(x + w / 2);
  const bottom = Math.round(y + h);
  const bob = Math.sin(time * (phase > 1 ? 4.2 : 2.6)) * 4;
  const telegraph = state === 'windup';

  ctx.save();
  ctx.translate(cx, bottom);
  ctx.scale(facing, 1);

  if (deadProgress > 0) {
    ctx.globalAlpha = Math.max(0, 1 - deadProgress);
    ctx.translate(0, deadProgress * 18);
    ctx.scale(1 + deadProgress * 0.2, 1 - deadProgress * 0.55);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.ellipse(0, -2, w * 0.65, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const pack = getSpritePack();
  let frame: ExtractedFrame | null = null;
  let refH = 120;
  let targetH = 156;
  let hoverY = 0;

  const hasBossExtra = pack.bossesExtra.length >= 8;
  // bossesExtra: [0:denialLunge, 1:denialShield, 2:envyDaggers, 3:envyWhip, 4:wrathLeap, 5:wrathSlam, 6:despairKneel, 7:despairSummon]
  if (id === 'denial' && pack.denial.length >= 4) {
    refH = pack.denial[0].h;
    targetH = 156;
    if (shieldActive && hasBossExtra) {
      frame = pack.bossesExtra[1];
    } else if (state === 'attack' && hasBossExtra && (moveName === 'lunge' || moveName === 'dash' || Math.floor(time * 10) % 2 === 0)) {
      frame = pack.bossesExtra[0];
    } else {
      frame =
        state === 'attack'
          ? pack.denial[3]
          : state === 'windup' || shieldActive
          ? pack.denial[2]
          : state === 'approach'
          ? pack.denial[1]
          : pack.denial[0];
    }
    hoverY = state === 'approach' ? bob : bob * 0.3;
  } else if (id === 'greed' && pack.greed.length >= 4) {
    refH = pack.greed[0].h;
    targetH = 152;
    const ga = pack.greedAttacks;
    if (ga.length >= 4 && (state === 'windup' || state === 'attack')) {
      if (moveName === 'vault_crush' || moveName === 'slam') {
        frame = state === 'windup' ? ga[0] : ga[1];
      } else if (moveName === 'gilded_leap') {
        frame = state === 'windup' ? ga[0] : ga[2];
        if (state === 'attack') hoverY = -12 + Math.sin(time * 18) * 6;
      } else if (moveName === 'chain_sweep' || moveName === 'coin_barrage' || moveName === 'toss') {
        frame = state === 'windup' ? ga[0] : ga[3];
      }
    }
    if (!frame) {
      frame =
        state === 'attack'
          ? pack.greed[3]
          : state === 'windup' || shieldActive
          ? pack.greed[2]
          : state === 'approach'
          ? pack.greed[1]
          : pack.greed[0];
    }
  } else if (id === 'envy' && pack.envy.length >= 4) {
    refH = pack.envy[0].h;
    targetH = 156;
    hoverY = bob * 1.1;
    if (state === 'attack' && hasBossExtra) {
      frame = moveName === 'whip' || moveName === 'sweep' ? pack.bossesExtra[3] : pack.bossesExtra[2];
    } else if (state === 'windup' && hasBossExtra) {
      frame = pack.bossesExtra[2];
    } else {
      frame =
        state === 'attack'
          ? pack.envy[3]
          : state === 'windup'
          ? pack.envy[2]
          : state === 'approach'
          ? pack.envy[1]
          : pack.envy[0];
    }
  } else if (id === 'apathy' && pack.apathy.length >= 4) {
    refH = pack.apathy[0].h;
    targetH = 156;
    const aa = pack.apathyAttacks;
    if (aa.length >= 8 && (state === 'windup' || state === 'attack' || shieldActive)) {
      if (shieldActive || moveName === 'regen') {
        frame = aa[6];
      } else if (moveName === 'mire_cleave' || moveName === 'sweep') {
        frame = state === 'windup' ? aa[0] : aa[1];
      } else if (moveName === 'heavy_grasp') {
        frame = state === 'windup' ? aa[4] : aa[5];
      } else if (moveName === 'spores_volley') {
        frame = aa[2];
        if (state === 'attack') hoverY = -4;
      } else if (moveName === 'sinkhole_erupt' || moveName === 'roots') {
        frame = state === 'windup' ? aa[4] : phase >= 2 ? aa[7] : aa[3];
      }
    }
    if (!frame) {
      frame =
        state === 'attack'
          ? pack.apathy[3]
          : state === 'windup' || shieldActive
          ? pack.apathy[2]
          : state === 'approach'
          ? pack.apathy[1]
          : pack.apathy[0];
    }
  } else if (id === 'wrath' && pack.wrath.length >= 6) {
    refH = pack.wrath[0].h;
    targetH = 166;
    if (state === 'attack' && hasBossExtra) {
      frame = moveName === 'leap' || moveName === 'jump' ? pack.bossesExtra[4] : pack.bossesExtra[5];
      if (moveName === 'leap' || moveName === 'jump') hoverY = -14;
    } else if (state === 'windup' && hasBossExtra) {
      frame = pack.bossesExtra[4];
    } else {
      frame =
        state === 'attack'
          ? pack.wrath[5]
          : state === 'windup'
          ? pack.wrath[2]
          : state === 'approach'
          ? Math.floor(time * 6) % 2 === 0
            ? pack.wrath[1]
            : pack.wrath[4]
          : Math.floor(time * 2.5) % 2 === 0
          ? pack.wrath[0]
          : pack.wrath[3];
    }
  } else if (id === 'despair' && pack.despair.length >= 4) {
    refH = pack.despair[0].h;
    targetH = 178;
    hoverY = bob * 1.2;
    if (hasBossExtra && state === 'windup') {
      frame = pack.bossesExtra[7];
    } else if (hasBossExtra && phase >= 4 && state === 'idle') {
      frame = pack.bossesExtra[6];
    } else {
      frame =
        state === 'attack'
          ? pack.despair[2]
          : state === 'windup' || shieldActive || (phase >= 4 && state === 'idle')
          ? pack.despair[3]
          : state === 'approach'
          ? pack.despair[1]
          : pack.despair[0];
    }
  }

  // Boss shield / phase aura
  if (shieldActive) {
    const sc =
      id === 'denial'
        ? 'rgba(182, 214, 242, 0.8)'
        : id === 'greed'
        ? 'rgba(222, 188, 118, 0.78)'
        : 'rgba(148, 186, 146, 0.75)';
    ctx.strokeStyle = sc;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -targetH * 0.48 + hoverY, w * 0.92, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'despair') {
    ctx.strokeStyle =
      phase === 4
        ? 'rgba(240, 240, 255, 0.5)'
        : phase === 3
        ? 'rgba(130, 150, 195, 0.36)'
        : 'rgba(180, 195, 220, 0.2)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -92 + hoverY, 78 + Math.sin(time * 5) * 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (frame) {
    drawFrameAnchored(ctx, frame, targetH / Math.max(1, refH), 0, hoverY, hitFlash);
  } else {
    px(ctx, -w / 2, -h, w, h, hitFlash ? '#f5efe2' : '#1b1f29');
  }

  // Dedicated heavy-attack shockwave arcs for Greed & Apathy
  if (state === 'attack') {
    if (id === 'greed' && (moveName === 'vault_crush' || moveName === 'chain_sweep' || moveName === 'gilded_leap')) {
      ctx.save();
      ctx.strokeStyle = 'rgba(242, 198, 102, 0.86)';
      ctx.lineWidth = 5;
      const rad = moveName === 'chain_sweep' ? 98 : 80;
      ctx.beginPath();
      ctx.arc(28, -targetH * 0.32 + hoverY, rad, -Math.PI * 0.45, Math.PI * 0.38);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 242, 200, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(28, -targetH * 0.32 + hoverY, rad - 10, -Math.PI * 0.35, Math.PI * 0.3);
      ctx.stroke();
      ctx.restore();
    } else if (id === 'apathy' && (moveName === 'mire_cleave' || moveName === 'heavy_grasp' || moveName === 'spores_volley')) {
      ctx.save();
      ctx.strokeStyle =
        moveName === 'spores_volley' ? 'rgba(156, 214, 134, 0.78)' : 'rgba(122, 178, 118, 0.85)';
      ctx.lineWidth = 4;
      const rad = moveName === 'heavy_grasp' ? 104 : 78;
      ctx.beginPath();
      if (moveName === 'spores_volley') {
        ctx.arc(0, -targetH * 0.68, 42 + Math.sin(time * 24) * 8, 0, Math.PI * 2);
      } else {
        ctx.arc(26, -targetH * 0.28, rad, -Math.PI * 0.5, Math.PI * 0.32);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  if (state === 'attack' && pack.enemyVfx.length >= 8) {
    const vfxIdx =
      id === 'denial'
        ? 6
        : id === 'greed'
        ? 2
        : id === 'envy'
        ? 1
        : id === 'apathy'
        ? 3
        : id === 'wrath'
        ? 7
        : 0;
    const vf = pack.enemyVfx[vfxIdx];
    if (vf && vf.w > 4) {
      const targetW = 138;
      const vs = targetW / Math.max(1, vf.w);
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.drawImage(
        vf.canvas,
        36 - (vf.w * vs) * 0.25,
        -targetH * 0.45 - (vf.h * vs) / 2 + hoverY,
        vf.w * vs,
        vf.h * vs
      );
      ctx.restore();
    }
  }

  if (telegraph) {
    ctx.strokeStyle =
      id === 'greed'
        ? 'rgba(242, 198, 102, 0.9)'
        : id === 'apathy'
        ? 'rgba(138, 204, 130, 0.88)'
        : 'rgba(224, 92, 96, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -h * 0.5, w * 0.68 + Math.sin(time * 24) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

// ==================== MODELED ARCHITECTURAL ROOM & WORLD PROPS ====================

export function drawProp(
  ctx: CanvasRenderingContext2D,
  prop: PropDef,
  time: number,
  areaId: AreaId = 'prologue',
  doorOpenProgress = 0
): void {
  const { x, y, w, h, kind } = prop;
  ctx.save();

  switch (kind) {
    case 'bed': {
      // Detailed carved oak gothic bed frame with posts, draped blanket, quilt folds & pillow
      // Soft floor contact shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(x - 10, y + h - 4, w + 20, 10);
      // Tall carved headboard & footboard posts
      px(ctx, x, y - 16, 14, h + 16, '#211915');
      px(ctx, x + 2, y - 22, 10, 8, '#382a23'); // finial knob
      px(ctx, x + 10, y + 6, w * 0.25, 22, '#2b211c'); // curved headboard panel
      px(ctx, x + 14, y - 2, 10, 10, '#3a2d25');
      px(ctx, x + w - 12, y + 14, 12, h - 14, '#211915');
      px(ctx, x + w - 11, y + 8, 10, 7, '#382a23');
      // Wooden bed base & legs
      px(ctx, x + 8, y + h - 26, w - 16, 16, '#362922');
      px(ctx, x + 8, y + h - 26, w - 16, 3, '#4f3c31');
      px(ctx, x + 8, y + h - 10, 10, 10, '#18120e');
      px(ctx, x + w - 18, y + h - 10, 10, 10, '#18120e');
      // Mattress
      px(ctx, x + 12, y + h - 44, w - 24, 20, '#6a6c73');
      px(ctx, x + 12, y + h - 44, w - 24, 4, '#8d919a');
      // Rumpled worn wool blanket draped over side
      px(ctx, x + 52, y + h - 48, w - 62, 22, '#3d4554');
      px(ctx, x + 56, y + h - 46, w - 70, 5, '#596478'); // fold light
      px(ctx, x + 68, y + h - 36, 38, 18, '#303642'); // drape flap
      px(ctx, x + 120, y + h - 34, 42, 14, '#363d4a');
      // Pressed crumpled pillow
      px(ctx, x + 18, y + h - 54, 42, 14, '#92959d');
      px(ctx, x + 22, y + h - 52, 32, 6, '#b7bbc2');
      px(ctx, x + 28, y + h - 48, 18, 3, '#737680');
      break;
    }
    case 'nightstand': {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x - 4, y + h - 4, w + 8, 8);
      px(ctx, x, y, w, h, '#281f1a');
      px(ctx, x - 3, y, w + 6, 6, '#46352c'); // table top
      // Two drawers with brass pulls
      px(ctx, x + 6, y + 12, w - 12, 16, '#1c1512');
      px(ctx, x + 8, y + 14, w - 16, 12, '#332720');
      px(ctx, x + w / 2 - 3, y + 19, 6, 3, '#a69163');
      px(ctx, x + 6, y + 34, w - 12, 16, '#1c1512');
      px(ctx, x + 8, y + 36, w - 16, 12, '#332720');
      px(ctx, x + w / 2 - 3, y + 41, 6, 3, '#a69163');
      // Ceramic water pitcher + faint candle stub
      px(ctx, x + 10, y - 16, 12, 16, '#9aa1ab');
      px(ctx, x + 12, y - 20, 8, 4, '#c7cdd6');
      px(ctx, x + 28, y - 10, 6, 10, '#d9cfc0');
      px(ctx, x + 30, y - 15, 2, 5, '#ffd27d');
      // Soft flickering amber candle halo
      const candleFlicker = 0.22 + Math.sin(time * 9) * 0.04;
      const cg = ctx.createRadialGradient(x + 31, y - 15, 2, x + 31, y - 15, 36);
      cg.addColorStop(0, `rgba(255, 206, 120, ${candleFlicker})`);
      cg.addColorStop(1, 'rgba(255, 170, 80, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(x + 31, y - 15, 36, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'rug': {
      // Rich woven gothic carpet with diamond medallion & fringed tassels
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(x - 4, y + 3, w + 8, h);
      px(ctx, x, y, w, h, '#301d21');
      px(ctx, x + 10, y + 2, w - 20, h - 4, '#47282e');
      px(ctx, x + 28, y + 5, w - 56, h - 10, '#2c191d');
      // Gold embroidered diamond medallions along center
      for (let rx = x + 46; rx < x + w - 46; rx += 64) {
        ctx.fillStyle = '#806947';
        ctx.beginPath();
        ctx.moveTo(rx, y + h / 2);
        ctx.lineTo(rx + 14, y + 3);
        ctx.lineTo(rx + 28, y + h / 2);
        ctx.lineTo(rx + 14, y + h - 3);
        ctx.closePath();
        ctx.fill();
      }
      // Subtle fringe tassels
      for (let fx = x - 8; fx < x; fx += 4) px(ctx, fx, y + 1, 3, h - 2, '#695848');
      for (let fx = x + w; fx < x + w + 8; fx += 4) px(ctx, fx, y + 1, 3, h - 2, '#695848');
      for (let rx = x + 4; rx < x + w - 4; rx += 14) {
        px(ctx, rx, y, 4, 2, '#7d6850');
        px(ctx, rx, y + h - 2, 4, 2, '#7d6850');
      }
      break;
    }
    case 'bookshelf': {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x - 4, y + h - 4, w + 8, 8);
      px(ctx, x, y, w, h, '#1e1714');
      px(ctx, x - 4, y, w + 8, 8, '#382a23'); // cornice
      for (let sy = y + 26; sy < y + h - 12; sy += 32) {
        px(ctx, x + 4, sy, w - 8, 5, '#30231c'); // shelf plank
        // Books with varied muted gothic spines
        const colors = ['#403235', '#2a333d', '#3e3d33', '#2e252e', '#4d3b2e'];
        for (let bx = x + 8; bx < x + w - 16; bx += 9) {
          if (((bx + sy) % 5) === 0) continue; // missing book gap
          const bh = 16 + ((bx * 3) % 8);
          px(ctx, bx, sy - bh, 7, bh, colors[(bx + sy) % colors.length]);
          px(ctx, bx + 1, sy - bh + 2, 5, 2, 'rgba(220,210,190,0.22)');
        }
      }
      break;
    }
    case 'clock': {
      // Grand gothic pendulum clock with stopped hands & ornate pediment
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(x - 6, y + h - 4, w + 12, 8);
      px(ctx, x - 4, y + h - 18, w + 8, 18, '#231c18');
      px(ctx, x, y + 18, w, h - 36, '#2b221c');
      px(ctx, x + 6, y + 22, w - 12, h - 44, '#1b1613');
      // Crown hood
      px(ctx, x - 6, y + 10, w + 12, 12, '#3a2e25');
      px(ctx, x + w * 0.25, y, w * 0.5, 12, '#30251e');
      // Pale aged dial face with Roman numerals & gently swinging pendulum
      const cx = x + w / 2;
      const cy = y + 48;
      ctx.fillStyle = '#d4ccb8';
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#75634b';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(40,32,26,0.5)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (w * 0.25), cy + Math.sin(a) * (w * 0.25));
        ctx.lineTo(cx + Math.cos(a) * (w * 0.31), cy + Math.sin(a) * (w * 0.31));
        ctx.stroke();
      }
      // Stopped hands at 10:15
      px(ctx, cx - 1, cy - 13, 2.5, 14, '#1c1814');
      px(ctx, cx, cy - 1, 15, 2.5, '#1c1814');
      px(ctx, cx - 2.5, cy - 2.5, 5, 5, '#69563f');
      // Pendulum glass bay
      px(ctx, x + 12, y + 82, w - 24, h - 110, '#12151a');
      px(ctx, x + 12, y + 82, 4, h - 110, 'rgba(182,202,226,0.16)');
      const pendX = cx;
      px(ctx, pendX - 1, y + 86, 2, h - 135, '#8c7a56');
      ctx.fillStyle = '#b59d69';
      ctx.beginPath();
      ctx.arc(pendX, y + h - 46, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,244,210,0.45)';
      ctx.beginPath();
      ctx.arc(pendX - 2, y + h - 49, 3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'photos': {
      // Cluster of crooked torn framed photos with faint tape & cracks
      const frames = [
        { ox: 0, oy: 6, fw: 32, fh: 38, tilt: -0.09 },
        { ox: 42, oy: 0, fw: 36, fh: 28, tilt: 0.08 },
        { ox: 18, oy: 52, fw: 28, fh: 34, tilt: 0.04 },
      ];
      for (const f of frames) {
        ctx.save();
        ctx.translate(x + f.ox + f.fw / 2, y + f.oy + f.fh / 2);
        ctx.rotate(f.tilt);
        px(ctx, -f.fw / 2, -f.fh / 2, f.fw, f.fh, '#473c33');
        px(ctx, -f.fw / 2 + 3, -f.fh / 2 + 3, f.fw - 6, f.fh - 6, '#9e9b93');
        px(ctx, -f.fw / 2 + 5, -f.fh / 2 + 5, f.fw - 10, f.fh - 10, '#2a2e38');
        // Ghostly tiny silhouettes
        px(ctx, -4, -6, 6, 6, '#cfd6df');
        px(ctx, -6, 1, 10, 8, '#6c7a8c');
        // Tear slash
        px(ctx, -2, -f.fh / 2 + 4, 2, f.fh - 8, '#13151b');
        ctx.restore();
      }
      break;
    }
    case 'window': {
      // Tall pointed gothic window with stormy night sky, drifting rain on glass, & volumetric moonlight shafts
      const beamGrad = ctx.createLinearGradient(x, y, x + 90, y + h + 210);
      beamGrad.addColorStop(0, 'rgba(176, 206, 236, 0.25)');
      beamGrad.addColorStop(0.65, 'rgba(148, 178, 212, 0.08)');
      beamGrad.addColorStop(1, 'rgba(148, 178, 212, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 40);
      ctx.lineTo(x + w - 8, y + 40);
      ctx.lineTo(x + w + 150, y + h + 175);
      ctx.lineTo(x - 65, y + h + 175);
      ctx.closePath();
      ctx.fill();

      // Stone gothic arch frame
      ctx.fillStyle = '#212630';
      ctx.beginPath();
      ctx.moveTo(x - 8, y + h);
      ctx.lineTo(x - 8, y + 85);
      ctx.quadraticCurveTo(x - 4, y + 10, x + w / 2, y - 14);
      ctx.quadraticCurveTo(x + w + 4, y + 10, x + w + 8, y + 85);
      ctx.lineTo(x + w + 8, y + h);
      ctx.closePath();
      ctx.fill();

      // Moonlit night sky pane clip
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h - 8);
      ctx.lineTo(x + 6, y + 88);
      ctx.quadraticCurveTo(x + 10, y + 20, x + w / 2, y + 2);
      ctx.quadraticCurveTo(x + w - 10, y + 20, x + w - 6, y + 88);
      ctx.lineTo(x + w - 6, y + h - 8);
      ctx.closePath();
      ctx.clip();

      const nightG = ctx.createLinearGradient(0, y, 0, y + h);
      nightG.addColorStop(0, '#1e2c42');
      nightG.addColorStop(0.55, '#3b516e');
      nightG.addColorStop(1, '#182130');
      ctx.fillStyle = nightG;
      ctx.fillRect(x, y, w, h);

      // Pale moon glow
      const mg = ctx.createRadialGradient(x + w * 0.62, y + 66, 4, x + w * 0.62, y + 66, 56);
      mg.addColorStop(0, 'rgba(232, 240, 250, 0.92)');
      mg.addColorStop(0.35, 'rgba(182, 206, 232, 0.35)');
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.fillRect(x, y, w, h);

      // Bare tree silhouette outside window
      ctx.strokeStyle = '#0d131d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 36, y + h);
      ctx.quadraticCurveTo(x + 58, y + h * 0.6, x + 76, y + 120);
      ctx.moveTo(x + 60, y + 170);
      ctx.lineTo(x + 122, y + 128);
      ctx.stroke();

      // Animated rain streaks across window glass!
      ctx.strokeStyle = 'rgba(210, 230, 248, 0.36)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const rx = x + ((i * 23 + time * 18) % w);
        const ry = y + ((i * 41 + time * 160) % h);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 16);
      }
      ctx.stroke();
      ctx.restore();

      // Leaded diamond stained glass lattice, mullions, velvet curtains & stone sill
      ctx.save();
      ctx.strokeStyle = 'rgba(20, 26, 36, 0.38)';
      ctx.lineWidth = 1;
      for (let lx = x; lx < x + w + h; lx += 28) {
        ctx.beginPath();
        ctx.moveTo(lx, y + 18);
        ctx.lineTo(lx - h * 0.65, y + h - 8);
        ctx.stroke();
      }
      ctx.restore();
      px(ctx, x + w / 2 - 3, y + 6, 6, h - 14, '#181c24');
      px(ctx, x + 6, y + h * 0.56, w - 12, 6, '#181c24');
      // Heavy draped dark-burgundy velvet curtains framing both sides
      const drawCurtain = (side: -1 | 1) => {
        const bx = side === -1 ? x - 22 : x + w + 22;
        const innerTop = side === -1 ? x + 28 : x + w - 28;
        const tieX = side === -1 ? x + 4 : x + w - 4;
        ctx.fillStyle = '#331c22';
        ctx.beginPath();
        ctx.moveTo(bx, y + 2);
        ctx.lineTo(innerTop, y + 18);
        ctx.quadraticCurveTo(tieX + side * 6, y + h * 0.52, tieX - side * 8, y + h * 0.64);
        ctx.quadraticCurveTo(innerTop - side * 12, y + h * 0.85, side === -1 ? x + 16 : x + w - 16, y + h + 16);
        ctx.lineTo(bx, y + h + 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#522c36';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Brass tieback cord
        ctx.strokeStyle = '#9e824c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(bx, y + h * 0.62);
        ctx.lineTo(tieX - side * 6, y + h * 0.64);
        ctx.stroke();
      };
      drawCurtain(-1);
      drawCurtain(1);
      px(ctx, x - 26, y - 4, w + 52, 6, '#5c4b36'); // brass curtain rod
      px(ctx, x - 14, y + h - 8, w + 28, 12, '#3a4252');
      px(ctx, x - 14, y + h - 8, w + 28, 3, '#58647a');
      break;
    }
    case 'portrait': {
      // Ornate gilt frame with serene painted oil portrait of Mother
      const cx = x + w / 2;
      const cy = y + h * 0.43;
      // Outer drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(x - 2, y + 4, w + 10, h + 6);
      // Outer gilded frame & inner dark bevel
      px(ctx, x - 5, y - 5, w + 10, h + 10, '#2e241b');
      px(ctx, x - 2, y - 2, w + 4, h + 4, '#735e40');
      px(ctx, x + 1, y + 1, w - 2, h - 2, '#967c54');
      px(ctx, x + 5, y + 5, w - 10, h - 10, '#4a3b2a');
      // Corner brass rosettes
      ctx.fillStyle = '#c4a97a';
      for (const [rx, ry] of [[x + 1, y + 1], [x + w - 4, y + 1], [x + 1, y + h - 4], [x + w - 4, y + h - 4]]) {
        ctx.fillRect(rx, ry, 3, 3);
      }
      // Deep charcoal canvas ground
      px(ctx, x + 8, y + 8, w - 16, h - 16, '#1b2029');
      // Soft moonlight halo vignette behind head
      const pg = ctx.createRadialGradient(cx, cy, 6, cx, cy, w * 0.48);
      pg.addColorStop(0, 'rgba(176, 200, 228, 0.32)');
      pg.addColorStop(0.55, 'rgba(106, 126, 152, 0.12)');
      pg.addColorStop(1, 'rgba(12, 16, 22, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(x + 8, y + 8, w - 16, h - 16);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 8, y + 8, w - 16, h - 16);
      ctx.clip();

      // Draped gothic shoulders & high-collared pale shawl
      const shawlG = ctx.createLinearGradient(cx, y + h * 0.56, cx, y + h - 8);
      shawlG.addColorStop(0, '#9cb0c4');
      shawlG.addColorStop(1, '#3b4656');
      ctx.fillStyle = shawlG;
      ctx.beginPath();
      ctx.moveTo(cx - 38, y + h - 6);
      ctx.quadraticCurveTo(cx - 32, y + h * 0.62, cx - 10, y + h * 0.56);
      ctx.lineTo(cx + 10, y + h * 0.56);
      ctx.quadraticCurveTo(cx + 32, y + h * 0.62, cx + 38, y + h - 6);
      ctx.closePath();
      ctx.fill();

      // Inner dark collar fold + silver brooch
      ctx.fillStyle = '#536275';
      ctx.beginPath();
      ctx.moveTo(cx - 10, y + h * 0.57);
      ctx.lineTo(cx, y + h * 0.72);
      ctx.lineTo(cx + 10, y + h * 0.57);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d8e3f0';
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.67, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Graceful neck shadow
      ctx.fillStyle = '#c4ccd6';
      ctx.fillRect(cx - 5, cy + 16, 10, 14);
      ctx.fillStyle = 'rgba(20, 24, 34, 0.25)';
      ctx.fillRect(cx - 5, cy + 16, 10, 5);

      // Hair back waves & chignon veil
      ctx.fillStyle = '#6f7887';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 19, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Soft oval painted face
      const faceG = ctx.createRadialGradient(cx - 3, cy - 4, 2, cx, cy, 17);
      faceG.addColorStop(0, '#eef2f7');
      faceG.addColorStop(0.75, '#cfd6df');
      faceG.addColorStop(1, '#98a3b3');
      ctx.fillStyle = faceG;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 13, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      // Parted silver hair sweeping temples
      ctx.fillStyle = '#b4bcc9';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy + 10);
      ctx.quadraticCurveTo(cx - 17, cy - 16, cx, cy - 17);
      ctx.quadraticCurveTo(cx + 17, cy - 16, cx + 16, cy + 10);
      ctx.quadraticCurveTo(cx + 12, cy - 8, cx, cy - 9);
      ctx.quadraticCurveTo(cx - 12, cy - 8, cx - 16, cy + 10);
      ctx.closePath();
      ctx.fill();

      // Subtle painted eyes, brows, nose shadow & serene mouth
      ctx.fillStyle = '#485263';
      ctx.fillRect(cx - 7, cy - 2, 4, 1.5);
      ctx.fillRect(cx + 3, cy - 2, 4, 1.5);
      ctx.fillStyle = '#2c3340';
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy + 1, 1.6, 1.1, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 5, cy + 1, 1.6, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(72, 82, 99, 0.35)';
      ctx.fillRect(cx - 0.5, cy + 1, 1.2, 5);
      ctx.strokeStyle = '#73686f';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy + 7.5, 4, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();

      // Subtle canvas oil craquelure highlight glaze across frame
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.beginPath();
      ctx.moveTo(x + 8, y + 8);
      ctx.lineTo(x + w * 0.55, y + 8);
      ctx.lineTo(x + 8, y + h * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'door':
    case 'exitDoor':
    case 'whiteDoor': {
      drawThemedDoor(
        ctx,
        areaId,
        x,
        y,
        w,
        h,
        prop.locked !== false,
        doorOpenProgress,
        time,
        kind === 'whiteDoor'
      );
      break;
    }
    case 'shrine': {
      // Gothic carved memory shrine with glowing pale flame
      px(ctx, x - 4, y + h - 14, w + 8, 14, '#242933');
      px(ctx, x + 6, y + 18, w - 12, h - 32, '#333947');
      px(ctx, x + 2, y + 6, w - 4, 16, '#444c5e');
      const flick = Math.sin(time * 7 + x) * 4;
      const sg = ctx.createRadialGradient(x + w / 2, y + 26, 2, x + w / 2, y + 26, 38 + flick);
      sg.addColorStop(0, 'rgba(202, 224, 248, 0.5)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 26, 38 + flick, 0, Math.PI * 2);
      ctx.fill();
      px(ctx, x + w / 2 - 4, y + 22, 8, 12, '#dcecf7');
      break;
    }
    case 'cage': {
      // Hanging iron prison cage swaying softly on chain
      const sway = Math.sin(time * 1.4 + x * 0.03) * 4;
      px(ctx, x + w / 2 - 1 + sway * 0.4, y - 140, 2, 140, '#3a3c45');
      px(ctx, x + sway, y, w, 6, '#2e3038');
      px(ctx, x + sway, y + h - 6, w, 6, '#2e3038');
      for (let bx = 0; bx < w; bx += 9) {
        px(ctx, x + bx + sway, y + 4, 3, h - 8, '#3d404a');
      }
      break;
    }
    case 'well': {
      px(ctx, x, y + 24, w, h - 24, '#2f343d');
      px(ctx, x - 4, y + 20, w + 8, 8, '#4a5260');
      px(ctx, x + 4, y, 6, 26, '#3b2e24');
      px(ctx, x + w - 10, y, 6, 26, '#3b2e24');
      px(ctx, x - 6, y - 8, w + 12, 12, '#2d231d');
      break;
    }
    case 'grave': {
      px(ctx, x - 3, y + h - 8, w + 6, 8, '#212529');
      px(ctx, x + 3, y + 10, w - 6, h - 18, '#3d434d');
      px(ctx, x + 6, y + 2, w - 12, 10, '#4c535f');
      px(ctx, x + w / 2 - 1, y + 16, 2, 18, '#23272e');
      px(ctx, x + w / 2 - 6, y + 22, 12, 2, '#23272e');
      break;
    }
    case 'banner': {
      const sway = Math.sin(time * 2.2 + x * 0.04) * 5;
      px(ctx, x - 4, y, w + 8, 6, '#594b3b');
      ctx.fillStyle = '#472529';
      ctx.beginPath();
      ctx.moveTo(x, y + 6);
      ctx.lineTo(x + w, y + 6);
      ctx.lineTo(x + w + sway, y + h);
      ctx.lineTo(x + w / 2 + sway * 0.8, y + h - 18);
      ctx.lineTo(x + sway, y + h);
      ctx.closePath();
      ctx.fill();
      px(ctx, x + w / 2 - 2 + sway * 0.3, y + 18, 4, h * 0.45, '#b89f6d');
      break;
    }
    case 'hangingDoor': {
      const sway = Math.sin(time * 1.4 + x * 0.02) * 4;
      px(ctx, x + sway, y, w, h, '#1b1d24');
      px(ctx, x + 4 + sway, y + 4, w - 8, h - 8, '#2b2f3b');
      px(ctx, x + w - 10 + sway, y + h / 2, 4, 4, '#cfd6df');
      break;
    }
    case 'mirror': {
      px(ctx, x, y, w, h, '#3a4150');
      px(ctx, x + 3, y + 3, w - 6, h - 6, '#8ea4bd');
      px(ctx, x + 6, y + 10, 4, h - 18, '#d4e2f0');
      px(ctx, x + w / 2, y + 8, 2, h - 14, '#1b1e26');
      break;
    }
    case 'cart': {
      px(ctx, x, y + 10, w, h - 22, '#3d3026');
      px(ctx, x + 6, y + h - 20, 18, 18, '#241c17');
      px(ctx, x + w - 24, y + h - 20, 18, 18, '#241c17');
      px(ctx, x + 10, y + 2, w - 24, 10, '#59483a');
      break;
    }
    case 'statue': {
      px(ctx, x, y + h - 16, w, 16, '#4c4654');
      px(ctx, x + 8, y + 18, w - 16, h - 34, '#6b6375');
      px(ctx, x + 12, y, w - 24, 18, '#7c7388');
      break;
    }
    case 'chain': {
      for (let cy = y; cy < y + h; cy += 12) {
        px(ctx, x + (cy % 24 === 0 ? 1 : 2), cy, 4, 9, '#444044');
      }
      break;
    }
    case 'pillar': {
      px(ctx, x, y, w, h, '#1d1f26');
      px(ctx, x + 4, y, 5, h, '#2c303a');
      px(ctx, x - 4, y, w + 8, 10, '#2a2d36');
      px(ctx, x - 4, y + h - 10, w + 8, 10, '#2a2d36');
      break;
    }
    case 'torch': {
      // Ornate wrought-iron gothic standing torch with 8-frame pixel-art animated flame & embers
      const cx = x + w / 2;
      const baseBottom = y + h;
      const pack = getSpritePack();
      const flick = Math.sin(time * 15 + x * 0.2) * 5;
      const glowY = y + Math.max(10, h * 0.26);
      const g = ctx.createRadialGradient(cx, glowY, 3, cx, glowY, 82 + flick);
      g.addColorStop(0, 'rgba(255, 192, 108, 0.44)');
      g.addColorStop(0.45, 'rgba(218, 108, 44, 0.16)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, glowY, 82 + flick, 0, Math.PI * 2);
      ctx.fill();

      if (pack.torchFrames.length >= 8) {
        const fIdx = Math.floor(time * 10.5 + x * 0.11) % pack.torchFrames.length;
        const tf = pack.torchFrames[fIdx];
        if (tf && tf.h > 8) {
          const targetH = Math.max(76, h * 1.38);
          const scale = targetH / tf.h;
          const dw = Math.round(tf.w * scale);
          const dh = Math.round(tf.h * scale);
          const prevSmooth = ctx.imageSmoothingEnabled;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(tf.canvas, Math.round(cx - dw / 2), Math.round(baseBottom - dh + 3), dw, dh);
          ctx.imageSmoothingEnabled = prevSmooth;
          // Soft ambient rising spark embers
          for (let s = 0; s < 2; s++) {
            const sp = (time * 1.15 + s * 0.5 + x * 0.03) % 1;
            const sx = cx + Math.sin(sp * 8 + s * 2.7 + x) * 6;
            const sy = glowY - sp * 32;
            ctx.fillStyle = `rgba(255, 208, 118, ${(1 - sp) * 0.85})`;
            ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
          }
          break;
        }
      }

      // Fallback before sprite sheet finishes loading
      px(ctx, cx - 3, y + 18, 6, h - 18, '#262120');
      px(ctx, cx - 8, y + 14, 16, 6, '#3d3330');
      if (pack.fireFrames.length >= 8) {
        const fIdx = Math.floor(time * 11 + x * 0.13) % pack.fireFrames.length;
        const ff = pack.fireFrames[fIdx];
        if (ff && ff.h > 4) {
          const fs = 34 / ff.h;
          ctx.drawImage(ff.canvas, cx - (ff.w * fs) / 2, y + 18 - ff.h * fs, ff.w * fs, ff.h * fs);
        }
      } else {
        px(ctx, cx - 5, y + 4 + flick * 0.2, 10, 12, '#d45a38');
        px(ctx, cx - 3, y + 7 + flick * 0.3, 6, 8, '#ffd480');
      }
      break;
    }
    case 'tree': {
      const tx = x + w / 2;
      const sway = Math.sin(time * 1.1 + x * 0.02) * 3;
      px(ctx, tx - 28, y + h - 8, 56, 8, '#0f1113');
      px(ctx, tx - 22, y + h - 16, 44, 10, '#14171a');
      ctx.fillStyle = '#14171a';
      ctx.beginPath();
      ctx.moveTo(tx - 13, y + h - 18);
      ctx.quadraticCurveTo(tx - 18, y + h * 0.55, tx - 7, y + 36);
      ctx.lineTo(tx + 7, y + 36);
      ctx.quadraticCurveTo(tx + 12, y + h * 0.58, tx + 14, y + h - 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#262b30';
      ctx.fillRect(tx - 5, y + 48, 3, h - 72);
      ctx.strokeStyle = '#14171a';
      ctx.lineCap = 'round';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(tx - 4, y + 66);
      ctx.quadraticCurveTo(tx - 32, y + 44, tx - 56 + sway, y + 26);
      ctx.moveTo(tx + 4, y + 54);
      ctx.quadraticCurveTo(tx + 34, y + 34, tx + 62 + sway, y + 18);
      ctx.moveTo(tx - 2, y + 40);
      ctx.quadraticCurveTo(tx - 14, y + 16, tx - 30 + sway, y - 6);
      ctx.moveTo(tx + 3, y + 38);
      ctx.quadraticCurveTo(tx + 20, y + 12, tx + 34 + sway, y - 4);
      ctx.stroke();
      px(ctx, tx - 46 + sway, y + 30, 3, 22, 'rgba(66, 80, 62, 0.75)');
      px(ctx, tx + 42 + sway, y + 26, 3, 26, 'rgba(66, 80, 62, 0.72)');
      break;
    }
    case 'ruinArch': {
      const colW = 20;
      px(ctx, x - 4, y + h - 12, colW + 8, 12, '#1f2329');
      px(ctx, x + w - colW - 4, y + h - 12, colW + 8, 12, '#1f2329');
      px(ctx, x, y + 34, colW, h - 46, '#232730');
      px(ctx, x + w - colW, y + 34, colW, h - 46, '#232730');
      ctx.fillStyle = '#252933';
      ctx.beginPath();
      ctx.moveTo(x - 4, y + 42);
      ctx.quadraticCurveTo(x, y, x + w / 2, y - 6);
      ctx.quadraticCurveTo(x + w, y, x + w + 4, y + 42);
      ctx.lineTo(x + w - colW + 2, y + 42);
      ctx.quadraticCurveTo(x + w - colW, y + 20, x + w / 2, y + 16);
      ctx.quadraticCurveTo(x + colW, y + 20, x + colW - 2, y + 42);
      ctx.closePath();
      ctx.fill();
      px(ctx, x + w / 2 - 7, y - 8, 14, 18, '#343a47');
      px(ctx, x + 12, y + 22, 4, 16, 'rgba(72, 88, 68, 0.7)');
      break;
    }
    case 'reeds': {
      const sway = Math.sin(time * 2.2 + x * 0.05) * 4;
      for (let i = 0; i < 4; i++) {
        px(ctx, x + i * 7 + sway * 0.4, y + h - 22 - (i % 2) * 8, 2, 22 + (i % 2) * 8, '#313d30');
      }
      break;
    }
    default: {
      px(ctx, x, y, w, h, '#2c303a');
      break;
    }
  }

  ctx.restore();
}

export function drawPuzzleNode(
  ctx: CanvasRenderingContext2D,
  kind: PuzzleNodeKind,
  x: number,
  y: number,
  activated: boolean,
  time: number,
  pullProgress?: number
): void {
  ctx.save();
  const pulse = Math.sin(time * 5.2 + x * 0.05) * 4;

  if (activated) {
    const color =
      kind === 'totem'
        ? 'rgba(130, 204, 160, 0.34)'
        : kind === 'rune' || kind === 'mirror_pillar'
        ? 'rgba(168, 210, 248, 0.38)'
        : 'rgba(242, 198, 128, 0.38)';
    const g = ctx.createRadialGradient(x, y - 34, 4, x, y - 34, 62 + pulse);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - 34, 62 + pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === 'brazier') {
    px(ctx, x - 14, y - 10, 28, 10, '#292c34');
    px(ctx, x - 6, y - 36, 12, 26, '#393e4a');
    px(ctx, x - 18, y - 44, 36, 10, '#464d5c');
    if (activated) {
      const pack = getSpritePack();
      if (pack.fireFrames.length >= 8) {
        const fIdx = Math.floor(time * 12 + x * 0.1) % pack.fireFrames.length;
        const ff = pack.fireFrames[fIdx];
        if (ff && ff.h > 4) {
          const fs = 48 / ff.h;
          ctx.drawImage(ff.canvas, x - (ff.w * fs) / 2, y - 40 - ff.h * fs, ff.w * fs, ff.h * fs);
        }
      } else {
        px(ctx, x - 9, y - 56 - pulse * 0.3, 18, 16, '#e89d58');
        px(ctx, x - 5, y - 62 - pulse * 0.4, 10, 14, '#fff1c9');
      }
    } else {
      px(ctx, x - 10, y - 46, 20, 4, '#1b1d24');
    }
  } else if (kind === 'lever') {
    const pack = getSpritePack();
    // Clean 7-frame sequential pull animation (skipping index 6 which snapped left)
    const leverSeq = [0, 1, 2, 3, 4, 5, 7];
    if (pack.leverFrames.length >= 8) {
      const t = activated ? Math.max(0, Math.min(1, pullProgress ?? 1)) : 0;
      const seqIdx = Math.min(leverSeq.length - 1, Math.floor(t * (leverSeq.length - 1) + 0.001));
      const lf = pack.leverFrames[leverSeq[seqIdx]];
      if (lf && lf.h > 8) {
        const targetH = 74;
        const scale = targetH / lf.h;
        const dw = Math.round(lf.w * scale);
        const dh = Math.round(lf.h * scale);
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(lf.canvas, Math.round(x - dw / 2), Math.round(y - dh + 2), dw, dh);
        ctx.imageSmoothingEnabled = prevSmooth;
        // Subtle pulsing golden aura around engaged crystal pommel
        if (activated && t >= 0.99) {
          const glowPulse = 0.25 + Math.sin(time * 4.5 + x) * 0.09;
          const orbG = ctx.createRadialGradient(x + 20, y - 34, 2, x + 20, y - 34, 24);
          orbG.addColorStop(0, `rgba(255, 224, 140, ${glowPulse})`);
          orbG.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = orbG;
          ctx.beginPath();
          ctx.arc(x + 20, y - 34, 24, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      px(ctx, x - 14, y - 12, 28, 12, '#30343d');
      ctx.strokeStyle = '#737985';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x + (activated ? 16 : -16), y - 48);
      ctx.stroke();
      ctx.fillStyle = activated ? '#e6c280' : '#808794';
      ctx.beginPath();
      ctx.arc(x + (activated ? 16 : -16), y - 48, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'rune' || kind === 'mirror_pillar') {
    px(ctx, x - 14, y - 64, 28, 64, '#2a303d');
    px(ctx, x - 10, y - 68, 20, 8, '#3d4657');
    px(ctx, x - 4, y - 48, 8, 28, activated ? '#c7e4ff' : '#4a5569');
    if (activated) {
      px(ctx, x - 2, y - 44, 4, 20, '#ffffff');
    }
  } else {
    // Purification Totem
    px(ctx, x - 12, y - 58, 24, 58, '#2d362f');
    px(ctx, x - 16, y - 42, 32, 10, '#3c4a3f');
    px(ctx, x - 6, y - 50, 12, 8, activated ? '#98e0b2' : '#634659');
  }

  // Subtle unlit beacon diamond above unactivated puzzle nodes so players spot puzzles easily!
  if (!activated) {
    const floatY = Math.sin(time * 3.8 + x) * 4;
    ctx.fillStyle = 'rgba(220, 232, 248, 0.72)';
    ctx.save();
    ctx.translate(x, y - 82 + floatY);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }

  ctx.restore();
}

export function drawWeaponPickup(
  ctx: CanvasRenderingContext2D,
  weaponId: WeaponId,
  x: number,
  y: number,
  time: number
): void {
  const w = WEAPONS[weaponId];
  const floatY = Math.sin(time * 3.2) * 6;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));

  // Stone altar pedestal
  px(ctx, -18, -14, 36, 14, '#2d323e');
  px(ctx, -14, -22, 28, 8, '#444c5e');

  // Radiant halo around floating relic weapon
  const g = ctx.createRadialGradient(0, -48 + floatY, 4, 0, -48 + floatY, 48);
  g.addColorStop(0, `${w.accentColor}88`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -48 + floatY, 48, 0, Math.PI * 2);
  ctx.fill();

  // Render actual generated weapon illustration!
  const pack = getSpritePack();
  const weaponIdx =
    weaponId === 'mirror_shard'
      ? 1
      : weaponId === 'bell_hammer'
      ? 2
      : weaponId === 'lantern_scythe'
      ? 3
      : 0;
  ctx.translate(0, -52 + floatY);
  if (pack.weaponIcons[weaponIdx]) {
    const wf = pack.weaponIcons[weaponIdx];
    const ws = 58 / Math.max(1, wf.h);
    ctx.rotate(Math.sin(time * 2.1) * 0.09);
    ctx.drawImage(wf.canvas, -(wf.w * ws) / 2, -(wf.h * ws) / 2, wf.w * ws, wf.h * ws);
  } else {
    ctx.rotate(Math.sin(time * 1.8) * 0.14 - 0.55);
    px(ctx, -2, -28, 4, 40, w.slashColor);
    px(ctx, -8, 10, 16, 4, '#7d8594');
  }

  ctx.restore();
}

export function drawCheckpointLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  lit: boolean,
  time: number
): void {
  const flick = lit ? Math.sin(time * 8 + x) * 0.08 + 1 : 0;
  ctx.save();
  px(ctx, x - 3, y - 54, 6, 54, '#292d36');
  px(ctx, x - 10, y - 6, 20, 6, '#1c1f26');
  px(ctx, x - 3, y - 56, 16, 4, '#292d36');
  px(ctx, x + 7, y - 52, 10, 14, '#1b1d24');
  if (lit) {
    const grad = ctx.createRadialGradient(x + 12, y - 45, 3, x + 12, y - 45, 96 * flick);
    grad.addColorStop(0, 'rgba(255, 206, 128, 0.4)');
    grad.addColorStop(1, 'rgba(235, 164, 86, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x + 12, y - 45, 96 * flick, 0, Math.PI * 2);
    ctx.fill();
    const pack = getSpritePack();
    if (pack.fireFrames.length >= 8) {
      const ff = pack.fireFrames[Math.floor(time * 12 + x * 0.07) % pack.fireFrames.length];
      if (ff && ff.h > 4) {
        const fs = 19 / ff.h;
        ctx.drawImage(ff.canvas, x + 12 - (ff.w * fs) / 2, y - 36 - ff.h * fs, ff.w * fs, ff.h * fs);
      }
    } else {
      px(ctx, x + 9, y - 50, 6, 10, '#f2d9a2');
      px(ctx, x + 10, y - 48, 4, 6, '#fff7e6');
    }
  } else {
    px(ctx, x + 9, y - 50, 6, 10, '#3a3f4d');
  }
  ctx.restore();
}

function traceJigsawPiecePath(ctx: CanvasRenderingContext2D, size: number): void {
  const s = size / 2;
  const tab = s * 0.34;
  ctx.beginPath();
  ctx.moveTo(-s, -s);
  // Top edge with outward tab
  ctx.lineTo(-tab * 0.65, -s);
  ctx.bezierCurveTo(-tab * 0.65, -s - tab * 1.15, tab * 0.65, -s - tab * 1.15, tab * 0.65, -s);
  ctx.lineTo(s, -s);
  // Right edge with outward tab
  ctx.lineTo(s, -tab * 0.65);
  ctx.bezierCurveTo(s + tab * 1.15, -tab * 0.65, s + tab * 1.15, tab * 0.65, s, tab * 0.65);
  ctx.lineTo(s, s);
  // Bottom edge with inward slot
  ctx.lineTo(tab * 0.65, s);
  ctx.bezierCurveTo(tab * 0.65, s - tab * 0.95, -tab * 0.65, s - tab * 0.95, -tab * 0.65, s);
  ctx.lineTo(-s, s);
  // Left edge with inward slot
  ctx.lineTo(-s, tab * 0.65);
  ctx.bezierCurveTo(-s + tab * 0.95, tab * 0.65, -s + tab * 0.95, -tab * 0.65, -s, -tab * 0.65);
  ctx.closePath();
}

export function drawMemoryCollectible(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'photo' | 'letter' | 'object' | 'echo',
  time: number
): void {
  const fy = Math.sin(time * 2.9 + x * 0.04) * 5.5;
  const tilt = Math.sin(time * 1.7 + x * 0.02) * 0.1;
  const isWarm = kind === 'letter' || kind === 'object';
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y + fy));

  // Ethereal halo behind keepsake
  const pulse = 1 + Math.sin(time * 4.2 + x * 0.03) * 0.12;
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 38 * pulse);
  g.addColorStop(0, isWarm ? 'rgba(244, 214, 150, 0.65)' : 'rgba(182, 218, 250, 0.65)');
  g.addColorStop(0.55, isWarm ? 'rgba(218, 178, 110, 0.2)' : 'rgba(152, 198, 240, 0.2)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 38 * pulse, 0, Math.PI * 2);
  ctx.fill();

  const pack = getSpritePack();
  // Use 2-frame animated story collectible sprites when loaded:
  // col 0=letter, 1=pocketWatch(object), 2=teacup(echo fallback), 3=familyPhoto(photo)
  const useFrameB = Math.floor(time * 3.6 + x * 0.05) % 2 === 1;
  const row = useFrameB && pack.collectiblesFrameB.length >= 4 ? pack.collectiblesFrameB : pack.collectiblesFrameA;
  const colIdx = kind === 'letter' ? 0 : kind === 'object' ? 1 : kind === 'photo' ? 3 : 2;
  const sprite =
    kind === 'echo' && pack.worldObstacles.length >= 8
      ? pack.worldObstacles[7] // crystal echo shard
      : row[colIdx];

  if (sprite && sprite.w > 4 && sprite.h > 4) {
    ctx.rotate(tilt * 0.6);
    const targetSize = 36;
    const sc = targetSize / Math.max(sprite.w, sprite.h);
    const dw = sprite.w * sc;
    const dh = sprite.h * sc;
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite.canvas, -dw / 2, -dh / 2, dw, dh);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
    return;
  }

  ctx.rotate(tilt);

  // Interlocking jigsaw puzzle piece fallback while loading
  traceJigsawPiecePath(ctx, 22);
  if (isWarm && pack.letterBgImage) {
    ctx.save();
    ctx.clip();
    ctx.drawImage(pack.letterBgImage, -18, -18, 36, 36);
    ctx.fillStyle = 'rgba(255, 228, 168, 0.24)';
    ctx.fillRect(-20, -20, 40, 40);
    ctx.restore();
  } else {
    const fillGrad = ctx.createLinearGradient(-12, -12, 12, 12);
    if (isWarm) {
      fillGrad.addColorStop(0, '#f3e1b8');
      fillGrad.addColorStop(1, '#c49d64');
    } else {
      fillGrad.addColorStop(0, '#e3f1fc');
      fillGrad.addColorStop(1, '#84aacb');
    }
    ctx.fillStyle = fillGrad;
    ctx.fill();
  }

  ctx.lineWidth = 1.8;
  ctx.strokeStyle = isWarm ? '#fff2cf' : '#eef7ff';
  ctx.stroke();
  ctx.restore();
}

export interface ObstacleRenderState {
  x: number;
  y: number;
  angle: number;
  active: boolean;
  warning: boolean;
  shakeOffset: number;
  fallen: boolean;
  alpha: number;
}

/**
 * Renders animated dynamic world hazards & interactive platforms using
 * worldObstacles sprite sheet (0=pendulum, 1=spikesRetracted, 2=spikesExtended,
 * 3=crusherBlock, 4=floatingRunePlatform, 5=crackedBridgePlank).
 */
export function drawObstacle(
  ctx: CanvasRenderingContext2D,
  def: ObstacleDef,
  st: ObstacleRenderState,
  time: number
): void {
  if (st.alpha <= 0.02) return;
  const pack = getSpritePack();
  const frames = pack.worldObstacles;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, st.alpha));

  if (def.kind === 'pendulum') {
    const pivotX = def.x;
    const pivotY = def.y;
    const len = def.h;
    ctx.translate(pivotX, pivotY);
    // Overhead iron & masonry support beam so the pendulum never floats in mid-air
    px(ctx, -42, -16, 84, 14, '#272b35');
    px(ctx, -40, -14, 80, 3, '#4c5466');
    px(ctx, -6, -pivotY, 12, pivotY - 12, 'rgba(34, 39, 49, 0.72)');
    // Anchor bracket & pivot bolt
    px(ctx, -12, -6, 24, 12, '#3a404c');
    px(ctx, -4, -3, 8, 6, '#909aad');
    ctx.rotate(st.angle);
    // Chain & rod
    ctx.strokeStyle = '#5c6370';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, len - 18);
    ctx.stroke();
    // Danger glow at tip
    const bladeGlow = ctx.createRadialGradient(0, len, 4, 0, len, 42);
    bladeGlow.addColorStop(0, 'rgba(220, 92, 92, 0.28)');
    bladeGlow.addColorStop(1, 'rgba(220, 92, 92, 0)');
    ctx.fillStyle = bladeGlow;
    ctx.beginPath();
    ctx.arc(0, len, 42, 0, Math.PI * 2);
    ctx.fill();

    if (frames[0] && frames[0].w > 4) {
      const f = frames[0];
      const sc = Math.max(def.w, 64) / Math.max(1, f.w);
      ctx.drawImage(f.canvas, -(f.w * sc) / 2, len - (f.h * sc) * 0.65, f.w * sc, f.h * sc);
    } else {
      ctx.fillStyle = '#aeb6c4';
      ctx.beginPath();
      ctx.arc(0, len, 24, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
    }
  } else if (def.kind === 'spikes') {
    const ox = def.x;
    const oy = def.y;
    const count = Math.max(1, Math.round(def.w / 32));
    const segW = def.w / count;
    // Recessed iron base strip embedded cleanly on ground
    px(ctx, ox - 2, oy + def.h - 4, def.w + 4, 6, '#232832');
    // Warning crimson glow before popping up
    if (st.warning && !st.active) {
      ctx.fillStyle = `rgba(224, 78, 78, ${0.32 + Math.sin(time * 28) * 0.18})`;
      ctx.fillRect(ox, oy + def.h - 10, def.w, 12);
    }
    const spikeFrame = st.active ? frames[2] : frames[1];
    for (let i = 0; i < count; i++) {
      const sx = ox + i * segW;
      if (spikeFrame && spikeFrame.w > 4) {
        ctx.drawImage(spikeFrame.canvas, sx, oy, segW, def.h);
      } else if (st.active) {
        ctx.fillStyle = '#c8cfd9';
        ctx.beginPath();
        ctx.moveTo(sx + 2, oy + def.h);
        ctx.lineTo(sx + segW / 2, oy + 4);
        ctx.lineTo(sx + segW - 2, oy + def.h);
        ctx.closePath();
        ctx.fill();
      } else {
        px(ctx, sx + 2, oy + def.h - 6, segW - 4, 6, '#3b4250');
      }
    }
  } else if (def.kind === 'crusher') {
    const cx = st.x + st.shakeOffset;
    const cy = st.y;
    // Grounded ceiling mount gantry + heavy guide chains + faint slam lane rails
    const landY = def.y + def.h + (def.range ?? 136);
    ctx.strokeStyle = 'rgba(130, 142, 165, 0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(def.x + 2, def.y);
    ctx.lineTo(def.x + 2, landY);
    ctx.moveTo(def.x + def.w - 2, def.y);
    ctx.lineTo(def.x + def.w - 2, landY);
    ctx.stroke();
    ctx.setLineDash([]);
    px(ctx, def.x - 10, def.y - 148, def.w + 20, 14, '#242934');
    px(ctx, def.x - 8, def.y - 146, def.w + 16, 3, '#4c5466');
    px(ctx, def.x + 12, def.y - 134, 4, cy - (def.y - 134), '#555d6e');
    px(ctx, def.x + def.w - 16, def.y - 134, 4, cy - (def.y - 134), '#555d6e');
    if (st.warning) {
      ctx.fillStyle = 'rgba(235, 90, 76, 0.22)';
      ctx.fillRect(cx - 2, cy + def.h, def.w + 4, (def.range ?? 136));
    }
    if (frames[3] && frames[3].w > 4) {
      ctx.drawImage(frames[3].canvas, cx, cy, def.w, def.h);
    } else {
      px(ctx, cx, cy, def.w, def.h, '#3a3f4a');
      px(ctx, cx + 4, cy + def.h - 8, def.w - 8, 8, '#c0c7d1');
    }
  } else if (def.kind === 'movingPlatform') {
    const mx = st.x;
    const my = st.y;
    // Subtle rune glow under platform
    const g = ctx.createRadialGradient(mx + def.w / 2, my + def.h, 4, mx + def.w / 2, my + def.h, def.w * 0.55);
    g.addColorStop(0, 'rgba(138, 198, 244, 0.32)');
    g.addColorStop(1, 'rgba(138, 198, 244, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(mx - 12, my, def.w + 24, def.h + 28);

    if (frames[4] && frames[4].w > 4) {
      ctx.drawImage(frames[4].canvas, mx - 4, my - 4, def.w + 8, def.h + 12);
    } else {
      px(ctx, mx, my, def.w, def.h, '#2e3a4a');
      px(ctx, mx + 6, my + 2, def.w - 12, 3, '#a4d2f4');
    }
  } else if (def.kind === 'crumbleBridge') {
    const bx = st.x + st.shakeOffset;
    const by = st.y;
    if (st.fallen) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.2, st.alpha * 0.65);
      ctx.strokeStyle = '#c8b498';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(bx + 1, by + 1, def.w - 2, def.h - 2);
      ctx.setLineDash([]);
      ctx.restore();
    } else {
      if (frames[5] && frames[5].w > 4) {
        ctx.drawImage(frames[5].canvas, bx, by - 2, def.w, def.h + 6);
      } else {
        px(ctx, bx, by, def.w, def.h, '#4a382c');
        px(ctx, bx + 4, by + 2, def.w - 8, 3, '#6e5645');
      }
      if (st.warning) {
        ctx.strokeStyle = 'rgba(235, 190, 120, 0.65)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, def.w, def.h);
      }
    }
  }

  ctx.restore();
}

export function drawSoulOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  vy: number,
  r: number,
  time: number
): void {
  ctx.save();
  const pulse = 1 + Math.sin(time * 9 + x * 0.1) * 0.14;
  // Trailing wisp tail opposite velocity
  const speed = Math.hypot(vx, vy);
  if (speed > 20) {
    const nx = -vx / speed;
    const ny = -vy / speed;
    ctx.strokeStyle = 'rgba(164, 218, 255, 0.45)';
    ctx.lineWidth = r * 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + nx * Math.min(18, speed * 0.06), y + ny * Math.min(18, speed * 0.06));
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(x, y, 0.5, x, y, r * 3.1 * pulse);
  glow.addColorStop(0, 'rgba(235, 248, 255, 0.92)');
  glow.addColorStop(0.35, 'rgba(144, 206, 250, 0.52)');
  glow.addColorStop(1, 'rgba(108, 178, 236, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.1 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5fbff';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawProjectileSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  vx: number,
  r: number,
  color: string
): boolean {
  const pack = getSpritePack();
  if (pack.enemyVfx.length < 8) return false;
  const lc = color.toLowerCase();
  const vfxIdx =
    lc.includes('9c') || lc.includes('7d') || lc.includes('green') || lc.includes('8e')
      ? 4 // toxic green spit
      : lc.includes('b') || lc.includes('d4') || lc.includes('e0f') || lc.includes('f0')
      ? 6 // mirror glass shard
      : lc.includes('ff') || lc.includes('e8') || lc.includes('d9')
      ? 7 // fiery ember blast
      : 5; // purple shadow orb
  const vf = pack.enemyVfx[vfxIdx];
  if (!vf || vf.w <= 4) return false;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (vx < 0) ctx.scale(-1, 1);
  const size = Math.max(24, r * 3.8);
  const vs = size / Math.max(1, vf.h);
  ctx.drawImage(vf.canvas, -(vf.w * vs) * 0.65, -(vf.h * vs) / 2, vf.w * vs, vf.h * vs);
  ctx.restore();
  return true;
}

export function drawLadder(
  ctx: CanvasRenderingContext2D,
  lad: LadderDef,
  _time: number
): void {
  const railColor =
    lad.style === 'iron' ? '#3d4452' : lad.style === 'brass' ? '#7a613b' : '#5e432c';
  const railHi =
    lad.style === 'iron' ? '#636e82' : lad.style === 'brass' ? '#b89458' : '#8a6442';
  const rungColor =
    lad.style === 'iron' ? '#4d5566' : lad.style === 'brass' ? '#9c7d48' : '#735337';
  const h = lad.bottomY - lad.topY;
  const railW = 4;

  ctx.save();
  // Soft backing shadow for readability against busy parallax
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(Math.round(lad.x + 2), Math.round(lad.topY), lad.w - 4, h);

  // Rungs
  const step = 18;
  for (let ry = lad.topY + 8; ry < lad.bottomY - 4; ry += step) {
    px(ctx, lad.x + railW, ry, lad.w - railW * 2, 4, rungColor);
    px(ctx, lad.x + railW, ry, lad.w - railW * 2, 1, railHi);
  }

  // Left & Right Rails
  px(ctx, lad.x, lad.topY - 2, railW, h + 4, railColor);
  px(ctx, lad.x, lad.topY - 2, 1, h + 4, railHi);
  px(ctx, lad.x + lad.w - railW, lad.topY - 2, railW, h + 4, railColor);
  px(ctx, lad.x + lad.w - railW, lad.topY - 2, 1, h + 4, railHi);

  // Brass mounting caps at top ledge
  px(ctx, lad.x - 2, lad.topY - 4, 8, 5, '#b89458');
  px(ctx, lad.x + lad.w - 6, lad.topY - 4, 8, 5, '#b89458');
  ctx.restore();
}

export function drawElevator(
  ctx: CanvasRenderingContext2D,
  rt: ElevatorRuntime,
  time: number
): void {
  const def = rt.def;
  const isBrass = def.style === 'brass';
  const frameDark = isBrass ? '#4c3b22' : '#252a36';
  const frameMid = isBrass ? '#785e36' : '#3d4557';
  const frameHi = isBrass ? '#c29e60' : '#738099';
  const cabH = 74;
  const cx = Math.round(rt.x);
  const cy = Math.round(rt.y);

  ctx.save();
  // Vertical suspension guide rails between start & end stations
  const minY = Math.min(def.y, def.endY) - cabH;
  const maxY = Math.max(def.y, def.endY);
  const centerX = Math.round(def.x + def.w / 2);
  ctx.strokeStyle = 'rgba(120, 130, 150, 0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(def.x + 12, minY);
  ctx.lineTo(def.x + 12, maxY);
  ctx.moveTo(def.x + def.w - 12, minY);
  ctx.lineTo(def.x + def.w - 12, maxY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Hoist chain up to gantry
  const topAnchorY = minY - 24;
  px(ctx, centerX - 2, topAnchorY, 4, cy - cabH - topAnchorY, '#49505e');

  // Station call-button sconces (start & end stations)
  const drawCallPost = (sx: number, sy: number, activeGlow: boolean) => {
    const pxPos = sx + def.w + 10;
    px(ctx, pxPos, sy - 42, 8, 42, frameDark);
    px(ctx, pxPos + 2, sy - 40, 4, 38, frameMid);
    const pulse = 0.65 + Math.sin(time * 4.2) * 0.25;
    if (activeGlow) {
      const grad = ctx.createRadialGradient(pxPos + 4, sy - 34, 1, pxPos + 4, sy - 34, 16);
      grad.addColorStop(0, `rgba(242, 192, 92, ${0.75 * pulse})`);
      grad.addColorStop(1, 'rgba(242, 192, 92, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pxPos + 4, sy - 34, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    px(ctx, pxPos + 1, sy - 37, 6, 6, activeGlow ? '#f5cb73' : '#586070');
  };
  drawCallPost(def.x, def.y, rt.t > 0.15);
  drawCallPost(def.endX, def.endY, rt.t < 0.85);

  // Back iron cab silhouette + warm hanging lantern
  ctx.fillStyle = 'rgba(12, 14, 20, 0.56)';
  ctx.fillRect(cx + 4, cy - cabH, def.w - 8, cabH);
  // Roof beam
  px(ctx, cx - 2, cy - cabH - 6, def.w + 4, 8, frameDark);
  px(ctx, cx, cy - cabH - 5, def.w, 2, frameHi);
  // Side stanchions
  px(ctx, cx + 2, cy - cabH, 5, cabH, frameMid);
  px(ctx, cx + def.w - 7, cy - cabH, 5, cabH, frameMid);

  // Inside warm lantern glow
  const glowR = 46;
  const lg = ctx.createRadialGradient(cx + def.w / 2, cy - cabH + 22, 2, cx + def.w / 2, cy - cabH + 22, glowR);
  lg.addColorStop(0, `rgba(245, 196, 108, ${rt.moving ? 0.36 : 0.24})`);
  lg.addColorStop(1, 'rgba(245, 196, 108, 0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(cx + def.w / 2, cy - cabH + 22, glowR, 0, Math.PI * 2);
  ctx.fill();
  px(ctx, cx + def.w / 2 - 4, cy - cabH + 10, 8, 10, '#f5c76e');

  // Animated sliding lattice doors (closed when traveling, open when docked)
  const closedFrac = 1 - Math.max(0, Math.min(1, rt.doorOpen));
  if (closedFrac > 0.04) {
    const halfMax = (def.w - 14) / 2;
    const doorW = Math.round(halfMax * closedFrac);
    ctx.fillStyle = frameMid;
    ctx.fillRect(cx + 7, cy - cabH + 2, doorW, cabH - 2);
    ctx.fillRect(cx + def.w - 7 - doorW, cy - cabH + 2, doorW, cabH - 2);
    ctx.fillStyle = frameHi;
    ctx.fillRect(cx + 7 + doorW - 2, cy - cabH + 2, 2, cabH - 2);
    ctx.fillRect(cx + def.w - 7 - doorW, cy - cabH + 2, 2, cabH - 2);
  }

  // Heavy platform deck
  px(ctx, cx - 2, cy, def.w + 4, def.h, frameDark);
  px(ctx, cx, cy, def.w, 3, frameHi);
  px(ctx, cx + 2, cy + 5, def.w - 4, def.h - 8, frameMid);

  ctx.restore();
}

export function drawStoryProp(
  ctx: CanvasRenderingContext2D,
  kind:
    | 'mirror'
    | 'teacup'
    | 'letter'
    | 'phone'
    | 'album'
    | 'curtain'
    | 'lantern'
    | 'tape'
    | 'brazier'
    | 'anchor',
  x: number,
  y: number,
  time: number,
  highlighted: boolean
): void {
  const pulse = 0.5 + Math.sin(time * 3.4) * 0.5;
  const bob = Math.sin(time * 2.2) * 2;
  ctx.save();

  // Warm pulsing beacon halo behind physical prop so players always spot story beats
  const isAnchor = kind === 'anchor';
  const glowColor = isAnchor
    ? 'rgba(246, 224, 168,'
    : kind === 'mirror' || kind === 'curtain'
    ? 'rgba(176, 206, 238,'
    : kind === 'phone' || kind === 'tape'
    ? 'rgba(228, 198, 146,'
    : 'rgba(242, 208, 134,';
  const glowR = (isAnchor ? 68 : highlighted ? 56 : 42) + pulse * 10;
  const g = ctx.createRadialGradient(x, y - 24, 3, x, y - 24, glowR);
  g.addColorStop(0, `${glowColor}${highlighted ? 0.52 : 0.34})`);
  g.addColorStop(0.55, `${glowColor}${highlighted ? 0.2 : 0.1})`);
  g.addColorStop(1, `${glowColor}0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y - 24, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal base shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 18, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (kind) {
    case 'mirror':
      px(ctx, x - 14, y - 46, 28, 42, '#4a3d31');
      px(ctx, x - 11, y - 43, 22, 36, '#8fa6bd');
      px(ctx, x - 7, y - 40, 6, 28, '#c8dff2');
      // Crack line
      ctx.strokeStyle = '#1b222c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 34);
      ctx.lineTo(x + 2, y - 24);
      ctx.lineTo(x + 8, y - 16);
      ctx.stroke();
      px(ctx, x - 16, y - 6, 32, 6, '#352a22');
      break;
    case 'teacup':
      px(ctx, x - 16, y - 20, 32, 20, '#3a2d24');
      px(ctx, x - 18, y - 22, 36, 4, '#544234');
      px(ctx, x - 6, y - 30, 12, 8, '#e3dacb');
      px(ctx, x + 6, y - 28, 3, 5, '#c6baa8');
      px(ctx, x - 8, y - 23, 16, 2, '#d5cab9');
      // Rising steam wisps
      ctx.fillStyle = `rgba(240, 232, 214, ${(0.35 + pulse * 0.35).toFixed(2)})`;
      ctx.fillRect(x - 3, y - 38 - bob * 1.6, 2, 6);
      ctx.fillRect(x + 2, y - 43 + bob * 1.1, 2, 5);
      break;
    case 'letter':
      px(ctx, x - 14, y - 16, 28, 16, '#3a2d24');
      px(ctx, x - 10, y - 23 + bob * 0.4, 20, 12, '#efe2c4');
      ctx.strokeStyle = '#b99f74';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 23 + bob * 0.4);
      ctx.lineTo(x, y - 16 + bob * 0.4);
      ctx.lineTo(x + 10, y - 23 + bob * 0.4);
      ctx.stroke();
      px(ctx, x - 2, y - 18 + bob * 0.4, 4, 4, '#9b4a42');
      break;
    case 'phone':
      // Classic station payphone / desk box
      px(ctx, x - 3, y - 42, 6, 42, '#2d323d');
      px(ctx, x - 11, y - 50, 22, 26, '#3f4756');
      px(ctx, x - 8, y - 46, 16, 10, '#1e242e');
      // Soft glowing 10:15 screen pulse
      px(ctx, x - 6, y - 44, 12, 6, pulse > 0.5 ? '#f4c97a' : '#8e7448');
      px(ctx, x - 14, y - 39, 4, 12, '#1f232b');
      px(ctx, x - 8, y - 31, 16, 3, '#697385');
      break;
    case 'album':
      px(ctx, x - 16, y - 18, 32, 18, '#362a23');
      px(ctx, x - 13, y - 24 + bob * 0.35, 12, 10, '#e8dcc0');
      px(ctx, x + 1, y - 24 + bob * 0.35, 12, 10, '#dcd0b4');
      px(ctx, x - 1, y - 25 + bob * 0.35, 2, 12, '#5e4332');
      px(ctx, x - 10, y - 21 + bob * 0.35, 6, 4, '#6a7482');
      px(ctx, x + 4, y - 21 + bob * 0.35, 6, 4, '#8b99a8');
      break;
    case 'curtain':
      px(ctx, x - 20, y - 56, 4, 56, '#4c3e32');
      px(ctx, x + 16, y - 56, 4, 56, '#4c3e32');
      px(ctx, x - 22, y - 58, 44, 5, '#6c563e');
      px(ctx, x - 16, y - 53, 32, 38, '#9eb6cc');
      // Draped closed curtain halves
      px(ctx, x - 16, y - 53, 14, 42, '#495264');
      px(ctx, x + 2, y - 53, 14, 42, '#495264');
      px(ctx, x - 1, y - 53, 2, 42, `rgba(235, 244, 255, ${(0.55 + pulse * 0.4).toFixed(2)})`);
      break;
    case 'tape':
      px(ctx, x - 15, y - 16, 30, 16, '#323741');
      px(ctx, x - 11, y - 24, 22, 12, '#4b5363');
      px(ctx, x - 8, y - 21, 5, 5, '#e8d9bc');
      px(ctx, x + 3, y - 21, 5, 5, '#e8d9bc');
      px(ctx, x - 6, y - 15, 12, 2, pulse > 0.5 ? '#f5b964' : '#7b6340');
      break;
    case 'brazier':
      px(ctx, x - 11, y - 24, 22, 24, '#3a3430');
      px(ctx, x - 15, y - 30, 30, 8, '#4e463f');
      px(ctx, x - 8, y - 36 - bob * 0.6, 16, 8, '#ef9f4a');
      px(ctx, x - 4, y - 42 - bob, 8, 8, '#f9e1a0');
      break;
    case 'anchor': {
      // Radiant golden-white Memory Anchor unlocked after defeating Wrath
      const cy = y - 34 + bob * 1.4;
      ctx.save();
      ctx.translate(x, cy);
      ctx.rotate(time * 0.9);
      ctx.fillStyle = '#f8e6b4';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(10, 0);
      ctx.lineTo(0, 14);
      ctx.lineTo(-10, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = `rgba(255, 244, 212, ${(0.55 + pulse * 0.4).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, cy, 20 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();
      px(ctx, x - 14, y - 6, 28, 6, '#5c5244');
      break;
    }
    case 'lantern':
    default:
      px(ctx, x - 3, y - 40, 6, 40, '#362e29');
      px(ctx, x - 8, y - 44, 16, 6, '#4f463d');
      px(ctx, x - 6, y - 38, 12, 14, '#f3c872');
      px(ctx, x - 3, y - 35, 6, 8, '#fff4d4');
      px(ctx, x - 10, y - 6, 20, 6, '#2d2621');
      break;
  }

  // Rising golden motes
  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.7 + i * 0.33) % 1;
    const mx = x + Math.sin(time * 2 + i * 2.1) * 14;
    const my = y - 14 - phase * 42;
    ctx.fillStyle = `rgba(250, 232, 184, ${(1 - phase) * (highlighted ? 0.85 : 0.5)})`;
    ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
  }

  // Subtle floating interaction diamond when player is close
  if (highlighted) {
    const dy = y - 64 + Math.sin(time * 5.2) * 3;
    ctx.fillStyle = '#fff1c6';
    ctx.beginPath();
    ctx.moveTo(x, dy - 6);
    ctx.lineTo(x + 5, dy);
    ctx.lineTo(x, dy + 6);
    ctx.lineTo(x - 5, dy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

export function drawThemedDoor(
  ctx: CanvasRenderingContext2D,
  areaId: AreaId,
  x: number,
  y: number,
  w: number,
  h: number,
  locked: boolean,
  openProgress: number,
  time: number,
  isWhitePortal: boolean
): void {
  const theme = DOOR_THEMES[areaId] ?? DOOR_THEMES.prologue;
  const pack = getSpritePack();
  const cx = x + w / 2;
  const cy = y + h / 2;
  const pulse = 0.5 + Math.sin(time * 2.8) * 0.5;
  const open = locked ? 0 : Math.max(0.12 * (0.65 + pulse * 0.35), Math.min(1, openProgress));

  ctx.save();

  // Floor contact shadow & spilling threshold light pool
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  ctx.beginPath();
  ctx.ellipse(cx, y + h + 2, w * 0.92, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!locked) {
    const glowR = w * (1.8 + open * 1.45) + pulse * 14;
    const lg = ctx.createRadialGradient(cx, cy, 6, cx, cy, glowR);
    lg.addColorStop(0, `${theme.glowRgba}${0.5 + open * 0.42})`);
    lg.addColorStop(0.42, `${theme.glowRgba}${0.18 + open * 0.24})`);
    lg.addColorStop(1, `${theme.glowRgba}0)`);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Expanding ground light rays spilling outward toward the hero
    const rayAlpha = 0.16 + open * 0.26;
    const rayG = ctx.createLinearGradient(cx, y + h, cx - 105 - open * 65, y + h + 14);
    rayG.addColorStop(0, `${theme.glowRgba}${rayAlpha.toFixed(2)})`);
    rayG.addColorStop(1, `${theme.glowRgba}0)`);
    ctx.fillStyle = rayG;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 12);
    ctx.lineTo(x + w - 4, y + h);
    ctx.lineTo(x - 110 - open * 65, y + h + 18);
    ctx.lineTo(x - 110 - open * 65, y + h - 8);
    ctx.closePath();
    ctx.fill();
  }

  // Animated inner portal core (swirling light behind frame)
  const innerX = x + 6;
  const innerY = y + 8;
  const innerW = w - 12;
  const innerH = h - 8;
  if (!locked) {
    const pg = ctx.createLinearGradient(innerX, innerY, innerX, innerY + innerH);
    pg.addColorStop(0, isWhitePortal ? '#ffffff' : theme.portalCore);
    pg.addColorStop(0.65, theme.portalColor);
    pg.addColorStop(1, isWhitePortal ? '#f4f8ff' : theme.portalCore);
    ctx.fillStyle = pg;
    ctx.fillRect(innerX, innerY, innerW, innerH);

    // Subtle shimmer veil scrolling upwards inside open portal
    ctx.save();
    ctx.beginPath();
    ctx.rect(innerX, innerY, innerW, innerH);
    ctx.clip();
    const bandY = innerY + innerH - ((time * 38) % (innerH + 34));
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(innerX, bandY, innerW, 18);
    ctx.restore();
  } else {
    ctx.fillStyle = '#181920';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  }

  // Animated inner door mechanism (double leaves, sliding shutter, or rising iron portcullis)
  const closedFrac = 1 - Math.max(0, Math.min(1, locked ? 0 : openProgress));
  if (closedFrac > 0.03 && theme.leafKind !== 'portal') {
    if (theme.leafKind === 'portcullis') {
      const dropH = Math.round(innerH * closedFrac);
      ctx.fillStyle = '#2d2825';
      for (let bx = innerX + 6; bx < innerX + innerW - 4; bx += 11) {
        ctx.fillRect(bx, innerY, 4, dropH);
      }
      if (dropH > 12) {
        ctx.fillRect(innerX, innerY + dropH - 8, innerW, 5);
        ctx.fillStyle = '#605249';
        ctx.fillRect(innerX, innerY + dropH - 8, innerW, 2);
      }
    } else {
      const halfW = Math.round((innerW / 2) * closedFrac);
      ctx.fillStyle = theme.leafKind === 'oak' ? '#2c201a' : '#262932';
      ctx.fillRect(innerX, innerY, halfW, innerH);
      ctx.fillRect(innerX + innerW - halfW, innerY, halfW, innerH);
      ctx.fillStyle = theme.leafKind === 'oak' ? '#4a3529' : '#4a5263';
      if (halfW > 4) {
        ctx.fillRect(innerX + halfW - 2, innerY, 2, innerH);
        ctx.fillRect(innerX + innerW - halfW, innerY, 2, innerH);
      }
    }
  }

  // Draw bespoke true-alpha PNG doorway archway frame when loaded!
  const sheetArr =
    theme.sheet === 'act1'
      ? pack.doorsAct1
      : theme.sheet === 'act2'
      ? pack.doorsAct2
      : [];
  const frame = sheetArr[theme.cellIndex];
  if (frame && frame.w > 12) {
    const drawW = Math.round(w * theme.renderScaleW);
    const drawH = Math.round(h * theme.renderScaleH);
    const drawX = Math.round(cx - drawW / 2);
    const drawY = Math.round(y + h - drawH + 3);
    ctx.drawImage(frame.canvas, drawX, drawY, drawW, drawH);
  } else {
    // Crisp fallback gothic arch lintel for prologue / ending / instant boot
    px(ctx, x - 10, y - 10, w + 20, 12, isWhitePortal ? '#c7ccd4' : '#2d241e');
    px(ctx, x - 10, y - 2, 12, h + 2, isWhitePortal ? '#c7ccd4' : '#2d241e');
    px(ctx, x + w - 2, y - 2, 12, h + 2, isWhitePortal ? '#c7ccd4' : '#2d241e');
    if (theme.leafKind === 'oak' && !locked && openProgress > 0.25) {
      // Swung oak door leaf perspective
      px(ctx, x - 16, y + 4, 16, h - 4, '#2d211b');
    }
    if (locked) {
      px(ctx, cx - 5, cy - 2, 10, 12, '#9e8b64');
      px(ctx, cx - 1, cy + 2, 2, 5, '#12100e');
    }
  }

  // Sealed lock rune cross when door is locked (vanishes dramatically when boss defeated!)
  if (locked) {
    ctx.strokeStyle = `rgba(218, 120, 102, ${(0.45 + pulse * 0.35).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, cy - 18);
    ctx.lineTo(x + w - 12, cy + 18);
    ctx.moveTo(x + w - 12, cy - 18);
    ctx.lineTo(x + 12, cy + 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 10 + pulse * 2, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Rising biome motes / fireflies inviting the player through the open door
    for (let i = 0; i < 6; i++) {
      const ph = (time * (0.45 + (i % 3) * 0.12) + i * 0.17) % 1;
      const mx = cx + Math.sin(time * 2.1 + i * 1.9) * (w * 0.58);
      const my = y + h - 8 - ph * (h * 0.95);
      ctx.fillStyle = theme.particleColor;
      ctx.globalAlpha = (1 - ph) * (0.45 + open * 0.45);
      ctx.fillRect(Math.round(mx), Math.round(my), 2, 2);
    }
  }

  ctx.restore();
}


