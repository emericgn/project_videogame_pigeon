import { describe, expect, it } from 'vitest';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
  advanceCrumbCourier,
  createInitialQuestState,
  getObjectiveText,
  normalizeCrumbCourierQuestState,
} from '../../src/game/questState';

describe('crumb courier quest state', () => {
  it('advances through the first playable happy path deterministically', () => {
    const accepted = advanceCrumbCourier(createInitialQuestState(), 'accept');
    const collected = advanceCrumbCourier(accepted, {
      type: 'collect_tag',
      tagId: CRUMB_COURIER_TAG_ID,
    });
    const completed = advanceCrumbCourier(collected, 'complete');

    expect([accepted.status, collected.status, completed.status]).toEqual([
      'accepted',
      'tag_collected',
      'completed',
    ]);
    expect(collected.progressTags).toEqual([CRUMB_COURIER_TAG_ID]);
    expect(completed.rewards).toEqual([
      {
        id: CRUMB_COURIER_REWARD_ID,
        sourceQuestId: 'crumb_courier',
        recordedAtStatus: 'completed',
      },
    ]);
    expect(getObjectiveText(completed)).toBe('First playable complete.');
  });

  it('ignores out-of-order quest actions', () => {
    const state = createInitialQuestState();

    expect(advanceCrumbCourier(state, 'return_tag')).toBe(state);
    expect(advanceCrumbCourier(state, 'collect_tag')).toBe(state);

    const accepted = advanceCrumbCourier(state, 'accept');

    expect(advanceCrumbCourier(accepted, 'complete')).toBe(accepted);
  });

  it('ignores invalid quest action payloads', () => {
    const accepted = advanceCrumbCourier(createInitialQuestState(), 'accept');

    expect(
      advanceCrumbCourier(accepted, {
        type: 'collect_tag',
        tagId: 'item_baguette_receipt',
      } as never),
    ).toBe(accepted);
  });

  it('does not duplicate the completion reward', () => {
    const accepted = advanceCrumbCourier(createInitialQuestState(), 'accept');
    const collected = advanceCrumbCourier(accepted, 'collect_tag');
    const completed = advanceCrumbCourier(collected, 'return_tag');
    const repeated = advanceCrumbCourier(completed, 'return_tag');

    expect(repeated.rewards).toHaveLength(1);
    expect(repeated.rewards[0]?.id).toBe(CRUMB_COURIER_REWARD_ID);
  });

  it('normalizes legacy and malformed quest states', () => {
    expect(normalizeCrumbCourierQuestState('completed')).toMatchObject({
      status: 'completed',
      progressTags: [CRUMB_COURIER_TAG_ID],
      rewards: [{ id: CRUMB_COURIER_REWARD_ID }],
    });

    expect(normalizeCrumbCourierQuestState({ id: 'unknown' })).toEqual(
      createInitialQuestState(),
    );
  });

  it('normalizes generic quest save wrappers through compatibility variables', () => {
    expect(
      normalizeCrumbCourierQuestState({
        questId: CRUMB_COURIER_QUEST_ID,
        status: 'active',
        variables: {
          runtime_status: 'tag_collected',
          progress_tag_ids: [CRUMB_COURIER_TAG_ID],
          reward_ids: [],
        },
      }),
    ).toMatchObject({
      status: 'tag_collected',
      progressTags: [CRUMB_COURIER_TAG_ID],
      rewards: [],
    });

    expect(
      normalizeCrumbCourierQuestState({
        questId: CRUMB_COURIER_QUEST_ID,
        status: 'completed',
        variables: {
          runtime_status: 'completed',
          progress_tag_ids: [CRUMB_COURIER_TAG_ID],
          reward_ids: [CRUMB_COURIER_REWARD_ID],
        },
      }),
    ).toMatchObject({
      status: 'completed',
      progressTags: [CRUMB_COURIER_TAG_ID],
      rewards: [{ id: CRUMB_COURIER_REWARD_ID }],
    });
  });
});
