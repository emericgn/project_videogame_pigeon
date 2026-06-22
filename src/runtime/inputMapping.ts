export type PlayerInputAction =
  | 'moveLeft'
  | 'moveRight'
  | 'moveUp'
  | 'moveDown'
  | 'interact'
  | 'hopFlap'
  | 'questLog'
  | 'inventory'
  | 'map'
  | 'pause'
  | 'restart';

export type KeyboardControlMap = Readonly<
  Record<PlayerInputAction, readonly string[]>
>;

export const playerInputActions = [
  'moveLeft',
  'moveRight',
  'moveUp',
  'moveDown',
  'interact',
  'hopFlap',
  'questLog',
  'inventory',
  'map',
  'pause',
  'restart',
] as const satisfies readonly PlayerInputAction[];

export const defaultKeyboardControls = {
  moveLeft: ['A', 'LEFT'],
  moveRight: ['D', 'RIGHT'],
  moveUp: ['W', 'UP'],
  moveDown: ['S', 'DOWN'],
  interact: ['E', 'SPACE', 'ENTER'],
  hopFlap: ['SHIFT'],
  questLog: ['J'],
  inventory: ['I'],
  map: ['M'],
  pause: ['ESC'],
  restart: ['R'],
} as const satisfies KeyboardControlMap;

const supportedKeyboardCodes = new Set([
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  'DOWN',
  'ENTER',
  'ESC',
  'LEFT',
  'RIGHT',
  'SHIFT',
  'SPACE',
  'UP',
]);

export function getKeyboardCodes(
  action: PlayerInputAction,
  controls: KeyboardControlMap = defaultKeyboardControls,
): readonly string[] {
  return controls[action] ?? defaultKeyboardControls[action];
}

export function normalizeKeyboardCode(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const normalized = normalizeKeyboardAlias(value);

  return supportedKeyboardCodes.has(normalized) ? normalized : undefined;
}

function normalizeKeyboardAlias(value: string): string {
  const normalized = value.trim().toUpperCase();

  if (normalized === ' ' || normalized === 'SPACEBAR') {
    return 'SPACE';
  }

  if (normalized === 'ESCAPE') {
    return 'ESC';
  }

  if (normalized.startsWith('ARROW')) {
    return normalized.replace('ARROW', '');
  }

  return normalized;
}
