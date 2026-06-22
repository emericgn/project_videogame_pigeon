import { describe, expect, it } from 'vitest';
import {
  calculateCameraLookahead,
  calculateDepthFactor,
  calculateMovementCueState,
  calculatePlayerDepthScale,
  defaultMovementPolishTuning,
  resolveMovementFrame,
  resolveMovementIntent,
  type MovementPolishTuning,
} from '../../src/runtime/movementPolish';

const responsiveTuning = {
  ...defaultMovementPolishTuning,
  acceleration: 10_000,
  deceleration: 10_000,
  maxDeltaMs: 1_000,
} as const satisfies MovementPolishTuning;

describe('movement polish helpers', () => {
  it('normalizes diagonal keyboard input without overpowering cardinal movement', () => {
    const intent = resolveMovementIntent({
      down: true,
      left: false,
      right: true,
      up: false,
    });

    expect(intent.isMoving).toBe(true);
    expect(Math.hypot(intent.direction.x, intent.direction.y)).toBeCloseTo(1);
    expect(intent.direction.x).toBeCloseTo(Math.SQRT1_2);
    expect(intent.direction.y).toBeCloseTo(Math.SQRT1_2);
    expect(intent.facing).toBe('south');
  });

  it('cancels opposed keys into a stationary intent', () => {
    expect(
      resolveMovementIntent({
        down: false,
        left: true,
        right: true,
        up: false,
      }),
    ).toEqual({
      direction: { x: 0, y: 0 },
      isMoving: false,
    });
  });

  it('eases velocity toward the target speed for responsive starts', () => {
    const frame = resolveMovementFrame({
      currentVelocity: { x: 0, y: 0 },
      deltaMs: 16,
      hopActive: false,
      input: {
        down: false,
        left: false,
        right: true,
        up: false,
      },
      tuning: defaultMovementPolishTuning,
    });

    expect(frame.velocity.x).toBeCloseTo(38.4);
    expect(frame.velocity.y).toBe(0);
    expect(frame.delta.x).toBeCloseTo(0.6144);
    expect(frame.isMoving).toBe(true);
  });

  it('keeps diagonal movement capped to the configured walk speed', () => {
    const frame = resolveMovementFrame({
      currentVelocity: { x: 0, y: 0 },
      deltaMs: 1_000,
      hopActive: false,
      input: {
        down: true,
        left: false,
        right: true,
        up: false,
      },
      tuning: responsiveTuning,
    });

    expect(Math.hypot(frame.velocity.x, frame.velocity.y)).toBeCloseTo(
      responsiveTuning.walkSpeed,
    );
    expect(frame.speedRatio).toBeCloseTo(
      responsiveTuning.walkSpeed / responsiveTuning.hopSpeed,
    );
  });

  it('decelerates cleanly when movement input is released', () => {
    const frame = resolveMovementFrame({
      currentVelocity: { x: 120, y: 0 },
      deltaMs: 16,
      hopActive: false,
      input: {
        down: false,
        left: false,
        right: false,
        up: false,
      },
      tuning: defaultMovementPolishTuning,
    });

    expect(frame.intent.isMoving).toBe(false);
    expect(frame.velocity.x).toBeCloseTo(72);
    expect(frame.isMoving).toBe(true);
  });

  it('produces bounded depth, shadow, and camera cue values', () => {
    const depthFactor = calculateDepthFactor(720, 960);
    const cues = calculateMovementCueState({
      blockedPulse: 0.5,
      depthFactor,
      hopProgress: 0.5,
      speedRatio: 0.75,
      velocity: { x: 180, y: -90 },
    });
    const lookahead = calculateCameraLookahead(
      { x: 260, y: -260 },
      { maxSpeed: 260, maxX: 52, maxY: 28 },
    );

    expect(depthFactor).toBe(0.75);
    expect(calculatePlayerDepthScale(depthFactor)).toBeCloseTo(1.02);
    expect(cues.shadowAlpha).toBeGreaterThanOrEqual(0.12);
    expect(cues.shadowAlpha).toBeLessThanOrEqual(0.36);
    expect(cues.bodyLift).toBeLessThan(0);
    expect(cues.depthOffset).toBeCloseTo(13.5);
    expect(lookahead).toEqual({ x: 52, y: -28 });
  });
});
