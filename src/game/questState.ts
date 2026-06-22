export type CrumbCourierQuestState =
  | 'not_started'
  | 'accepted'
  | 'tag_collected'
  | 'completed';

export type CrumbCourierQuestAction =
  | 'accept'
  | 'collect_tag'
  | 'return_tag';

export const crumbCourierQuest = {
  id: 'crumb_courier',
  title: 'Crumb Courier',
  objectives: {
    not_started: 'Talk to the cafe owner on Rue des Miettes.',
    accepted: 'Find the missing chalk tag near the newspaper kiosk.',
    tag_collected: 'Return the chalk tag to the cafe owner.',
    completed: 'First playable complete.',
  },
} as const satisfies {
  id: string;
  title: string;
  objectives: Record<CrumbCourierQuestState, string>;
};

export function createInitialQuestState(): CrumbCourierQuestState {
  return 'not_started';
}

export function advanceCrumbCourier(
  state: CrumbCourierQuestState,
  action: CrumbCourierQuestAction,
): CrumbCourierQuestState {
  if (state === 'not_started' && action === 'accept') {
    return 'accepted';
  }

  if (state === 'accepted' && action === 'collect_tag') {
    return 'tag_collected';
  }

  if (state === 'tag_collected' && action === 'return_tag') {
    return 'completed';
  }

  return state;
}

export function getObjectiveText(state: CrumbCourierQuestState): string {
  return crumbCourierQuest.objectives[state];
}
