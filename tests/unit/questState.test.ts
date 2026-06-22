import { describe, expect, it } from 'vitest';
import {
  advanceCrumbCourier,
  createInitialQuestState,
  getObjectiveText,
} from '../../src/game/questState';

describe('crumb courier quest state', () => {
  it('advances through the first playable happy path deterministically', () => {
    const accepted = advanceCrumbCourier(createInitialQuestState(), 'accept');
    const collected = advanceCrumbCourier(accepted, 'collect_tag');
    const completed = advanceCrumbCourier(collected, 'return_tag');

    expect([accepted, collected, completed]).toEqual([
      'accepted',
      'tag_collected',
      'completed',
    ]);
    expect(getObjectiveText(completed)).toBe('First playable complete.');
  });

  it('ignores out-of-order quest actions', () => {
    const state = createInitialQuestState();

    expect(advanceCrumbCourier(state, 'return_tag')).toBe('not_started');
    expect(advanceCrumbCourier(state, 'collect_tag')).toBe('not_started');
  });
});
