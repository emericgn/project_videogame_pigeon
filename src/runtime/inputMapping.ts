export type PlayerInputAction =
  | 'moveLeft'
  | 'moveRight'
  | 'moveUp'
  | 'moveDown'
  | 'interact'
  | 'hopFlap'
  | 'pause'
  | 'restart';

export const defaultKeyboardControls = {
  moveLeft: ['A', 'LEFT'],
  moveRight: ['D', 'RIGHT'],
  moveUp: ['W', 'UP'],
  moveDown: ['S', 'DOWN'],
  interact: ['E', 'SPACE', 'ENTER'],
  hopFlap: ['SHIFT'],
  pause: ['ESC'],
  restart: ['R'],
} as const satisfies Record<PlayerInputAction, readonly string[]>;

export function getKeyboardCodes(action: PlayerInputAction): readonly string[] {
  return defaultKeyboardControls[action];
}
