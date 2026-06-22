import type { FacingDirection } from './saveState';

export interface MovementInputState {
  readonly left: boolean;
  readonly right: boolean;
  readonly up: boolean;
  readonly down: boolean;
}

export interface MovementVector {
  readonly x: number;
  readonly y: number;
}

export interface MovementIntent {
  readonly direction: MovementVector;
  readonly isMoving: boolean;
  readonly facing?: FacingDirection;
}

export interface MovementPolishTuning {
  readonly walkSpeed: number;
  readonly hopSpeed: number;
  readonly acceleration: number;
  readonly deceleration: number;
  readonly maxDeltaMs: number;
  readonly motionEpsilon: number;
}

export interface MovementFrameInput {
  readonly input: MovementInputState;
  readonly currentVelocity: MovementVector;
  readonly deltaMs: number;
  readonly hopActive: boolean;
  readonly tuning: MovementPolishTuning;
}

export interface MovementFrame {
  readonly intent: MovementIntent;
  readonly velocity: MovementVector;
  readonly delta: MovementVector;
  readonly speedRatio: number;
  readonly isMoving: boolean;
}

export interface MovementCueInput {
  readonly velocity: MovementVector;
  readonly speedRatio: number;
  readonly hopProgress: number;
  readonly depthFactor: number;
  readonly blockedPulse: number;
}

export interface MovementCueState {
  readonly bodyLift: number;
  readonly depthOffset: number;
  readonly shadowAlpha: number;
  readonly shadowOffsetX: number;
  readonly shadowOffsetY: number;
  readonly shadowScaleX: number;
  readonly shadowScaleY: number;
  readonly wingAngle: number;
}

export interface CameraLookaheadConfig {
  readonly maxSpeed: number;
  readonly maxX: number;
  readonly maxY: number;
}

export const defaultMovementPolishTuning = {
  walkSpeed: 170,
  hopSpeed: 260,
  acceleration: 2_400,
  deceleration: 3_000,
  maxDeltaMs: 48,
  motionEpsilon: 8,
} as const satisfies MovementPolishTuning;

export function resolveMovementIntent(
  input: MovementInputState,
): MovementIntent {
  const rawX = Number(input.right) - Number(input.left);
  const rawY = Number(input.down) - Number(input.up);
  const magnitude = Math.hypot(rawX, rawY);

  if (magnitude === 0) {
    return {
      direction: { x: 0, y: 0 },
      isMoving: false,
    };
  }

  const direction = {
    x: rawX / magnitude,
    y: rawY / magnitude,
  };

  return {
    direction,
    facing: resolveFacingDirection(direction),
    isMoving: true,
  };
}

export function resolveMovementFrame(input: MovementFrameInput): MovementFrame {
  const intent = resolveMovementIntent(input.input);
  const deltaSeconds = clamp(input.deltaMs, 0, input.tuning.maxDeltaMs) / 1000;
  const targetSpeed = input.hopActive
    ? input.tuning.hopSpeed
    : input.tuning.walkSpeed;
  const targetVelocity = {
    x: intent.direction.x * targetSpeed,
    y: intent.direction.y * targetSpeed,
  };
  const acceleration = intent.isMoving
    ? input.tuning.acceleration
    : input.tuning.deceleration;
  const velocity = moveVectorToward(
    input.currentVelocity,
    targetVelocity,
    acceleration * deltaSeconds,
  );
  const speed = vectorLength(velocity);

  return {
    delta: {
      x: velocity.x * deltaSeconds,
      y: velocity.y * deltaSeconds,
    },
    intent,
    isMoving: speed > input.tuning.motionEpsilon,
    speedRatio: clamp01(speed / input.tuning.hopSpeed),
    velocity,
  };
}

export function calculateMovementCueState(
  input: MovementCueInput,
): MovementCueState {
  const speedRatio = clamp01(input.speedRatio);
  const hopProgress = clamp01(input.hopProgress);
  const depthFactor = clamp01(input.depthFactor);
  const blockedPulse = clamp01(input.blockedPulse);
  const hopArc = Math.sin(hopProgress * Math.PI);
  const directionStrength = Math.min(vectorLength(input.velocity) / 260, 1);

  return {
    bodyLift: -10 * hopArc - 1.5 * speedRatio + 2 * blockedPulse,
    depthOffset: depthFactor * 18,
    shadowAlpha: clamp(
      0.18 + depthFactor * 0.1 + blockedPulse * 0.06 - hopArc * 0.08,
      0.12,
      0.36,
    ),
    shadowOffsetX: -input.velocity.x * 0.018 * directionStrength,
    shadowOffsetY: 24 + hopArc * 8 + speedRatio * 2,
    shadowScaleX: 1 + speedRatio * 0.12 - hopArc * 0.22 + blockedPulse * 0.06,
    shadowScaleY: 1 - speedRatio * 0.08 - hopArc * 0.28 + blockedPulse * 0.08,
    wingAngle: -4 - speedRatio * 10 - hopArc * 18 + blockedPulse * 10,
  };
}

export function calculateCameraLookahead(
  velocity: MovementVector,
  config: CameraLookaheadConfig,
): MovementVector {
  if (config.maxSpeed <= 0) {
    return { x: 0, y: 0 };
  }

  return {
    x: clamp(velocity.x / config.maxSpeed, -1, 1) * config.maxX,
    y: clamp(velocity.y / config.maxSpeed, -1, 1) * config.maxY,
  };
}

export function calculateDepthFactor(y: number, worldHeight: number): number {
  if (worldHeight <= 0) {
    return 0;
  }

  return clamp01(y / worldHeight);
}

export function calculatePlayerDepthScale(depthFactor: number): number {
  return 0.96 + clamp01(depthFactor) * 0.08;
}

function resolveFacingDirection(direction: MovementVector): FacingDirection {
  if (Math.abs(direction.x) > Math.abs(direction.y)) {
    return direction.x > 0 ? 'east' : 'west';
  }

  return direction.y > 0 ? 'south' : 'north';
}

function moveVectorToward(
  current: MovementVector,
  target: MovementVector,
  maxDistance: number,
): MovementVector {
  const delta = {
    x: target.x - current.x,
    y: target.y - current.y,
  };
  const distance = vectorLength(delta);

  if (distance <= maxDistance || distance === 0) {
    return target;
  }

  const stepRatio = maxDistance / distance;

  return {
    x: current.x + delta.x * stepRatio,
    y: current.y + delta.y * stepRatio,
  };
}

function vectorLength(vector: MovementVector): number {
  return Math.hypot(vector.x, vector.y);
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
