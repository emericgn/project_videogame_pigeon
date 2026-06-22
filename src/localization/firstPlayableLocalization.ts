import type {
  ContentPackData,
  QuestStatusStringMap,
} from '../content/contentPack';
import { firstPlayablePack } from '../content/packs/firstPlayablePack';
import { defaultEquipmentCatalog } from '../player/defaultEquipmentCatalog';
import type { EquipmentCatalog } from '../player/equipment';
import {
  createLocalizationCatalog,
  localizeMessage,
  type LocaleCode,
  type LocalizationCatalog,
  type LocalizationMessageReference,
  type MessageId,
  type MessageVariables,
} from './localization';

export const firstPlayableMessageIds = {
  story: {
    dialogueLineSpeaker: (dialogueId: string, lineIndex: number) =>
      storyId(`dialogue.${dialogueId}.${lineIndex}.speaker`),
    dialogueLineText: (dialogueId: string, lineIndex: number) =>
      storyId(`dialogue.${dialogueId}.${lineIndex}.text`),
    interactableName: (interactableId: string) =>
      storyId(`interactable.${interactableId}.name`),
    interactablePrompt: (
      interactableId: string,
      status: keyof QuestStatusStringMap,
    ) => storyId(`interactable.${interactableId}.prompt.${status}`),
    questObjective: (questId: string, status: string) =>
      storyId(`quest.${questId}.objective.${status}.text`),
    questPremise: (questId: string) => storyId(`quest.${questId}.premise`),
    questRewardName: (questId: string, rewardId: string) =>
      storyId(`quest.${questId}.reward.${rewardId}.name`),
    questStoryBeatSummary: (questId: string, beatId: string) =>
      storyId(`quest.${questId}.story_beat.${beatId}.summary`),
    questStoryBeatTitle: (questId: string, beatId: string) =>
      storyId(`quest.${questId}.story_beat.${beatId}.title`),
    questTitle: (questId: string) => storyId(`quest.${questId}.title`),
    rectLabel: (zoneId: string, rectId: string) =>
      storyId(`zone.${zoneId}.rect.${rectId}.label`),
    storyArcLogline: (storyArcId: string) =>
      storyId(`story_arc.${storyArcId}.logline`),
    storyArcNpcDisplayName: (storyArcId: string, interactableId: string) =>
      storyId(`story_arc.${storyArcId}.npc.${interactableId}.display_name`),
    storyArcNpcQuirk: (storyArcId: string, interactableId: string) =>
      storyId(`story_arc.${storyArcId}.npc.${interactableId}.quirk`),
    storyArcNpcRole: (storyArcId: string, interactableId: string) =>
      storyId(`story_arc.${storyArcId}.npc.${interactableId}.role`),
    storyArcRecurringJokePayoff: (storyArcId: string, jokeId: string) =>
      storyId(`story_arc.${storyArcId}.recurring_joke.${jokeId}.payoff`),
    storyArcRecurringJokeSetup: (storyArcId: string, jokeId: string) =>
      storyId(`story_arc.${storyArcId}.recurring_joke.${jokeId}.setup`),
    storyArcStakeSummary: (storyArcId: string, stakeId: string) =>
      storyId(`story_arc.${storyArcId}.stake.${stakeId}.summary`),
    storyArcStakeTitle: (storyArcId: string, stakeId: string) =>
      storyId(`story_arc.${storyArcId}.stake.${stakeId}.title`),
    storyArcTitle: (storyArcId: string) =>
      storyId(`story_arc.${storyArcId}.title`),
    zoneExitLabel: (zoneId: string, exitId: string) =>
      storyId(`zone.${zoneId}.exit.${exitId}.label`),
    zoneTitle: (zoneId: string) => storyId(`zone.${zoneId}.title`),
  },
  ui: {
    brandParis: uiId('brand.paris'),
    brandPigeon: uiId('brand.pigeon'),
    completionBody: uiId('completion.body'),
    completionTitle: uiId('completion.title'),
    equipmentEmpty: uiId('equipment.empty'),
    equipmentSummary: uiId('equipment.summary'),
    hudInventory: uiId('hud.inventory'),
    hudItemPlural: uiId('hud.item.plural'),
    hudItemSingular: uiId('hud.item.singular'),
    inventoryEmpty: uiId('inventory.empty'),
    inventoryEquipped: uiId('inventory.equipped'),
    inventoryTitle: uiId('inventory.title'),
    itemType: (itemType: string) => uiId(`item_type.${itemType}`),
    kitTitle: uiId('kit.title'),
    languageEnglish: uiId('language.english'),
    languageFrench: uiId('language.french'),
    mapRouteComplete: uiId('map.route_complete'),
    mapTarget: uiId('map.target'),
    mapTitle: uiId('map.title'),
    objective: uiId('objective.label'),
    panelInventory: uiId('panel.inventory'),
    panelMap: uiId('panel.map'),
    panelQuestLog: uiId('panel.quest_log'),
    pauseHopFlap: uiId('pause.hop_flap'),
    pauseInteract: uiId('pause.interact'),
    pauseMenuInventory: uiId('pause.menu.inventory'),
    pauseMenuMap: uiId('pause.menu.map'),
    pauseMenuQuestLog: uiId('pause.menu.quest_log'),
    pauseMenuRestart: uiId('pause.menu.restart'),
    pauseMenuResume: uiId('pause.menu.resume'),
    pauseMove: uiId('pause.move'),
    pausePanels: uiId('pause.panels'),
    pauseRestart: uiId('pause.restart'),
    pauseTitle: uiId('pause.title'),
    promptExit: uiId('prompt.exit'),
    promptInspect: uiId('prompt.inspect'),
    promptInteract: uiId('prompt.interact'),
    promptTalkTo: uiId('prompt.talk_to'),
    questReward: uiId('quest.reward'),
    questRewardClaimed: uiId('quest.reward.claimed'),
    questRewardPending: uiId('quest.reward.pending'),
    questStatus: (status: string) => uiId(`quest.status.${status}`),
    settingsLanguage: uiId('settings.language'),
    settingsMute: uiId('settings.mute'),
    settingsPanels: uiId('settings.panels'),
    settingsPause: uiId('settings.pause'),
    settingsReducedMotion: uiId('settings.reduced_motion'),
    settingsSubtitles: uiId('settings.subtitles'),
    settingsVolume: uiId('settings.volume'),
    statusMuted: uiId('status.muted'),
    statusOff: uiId('status.off'),
    statusOn: uiId('status.on'),
  },
  item: {
    catalogDisplayName: (catalogId: string) =>
      itemId(`catalog.${catalogId}.display_name`),
    itemDescription: (definitionId: string) =>
      itemId(`definition.${definitionId}.description`),
    itemDisplayName: (definitionId: string) =>
      itemId(`definition.${definitionId}.display_name`),
    slotDisplayName: (slotId: string) => itemId(`slot.${slotId}.display_name`),
  },
} as const;

const firstPlayableUiReferences = [
  uiRef(firstPlayableMessageIds.ui.brandParis, 'PARIS'),
  uiRef(firstPlayableMessageIds.ui.brandPigeon, 'PIGEON'),
  uiRef(firstPlayableMessageIds.ui.completionBody, 'Madame Brioche declares you an accredited crumb courier. Press R to restart.'),
  uiRef(firstPlayableMessageIds.ui.completionTitle, 'First playable complete'),
  uiRef(firstPlayableMessageIds.ui.equipmentEmpty, 'Empty'),
  uiRef(firstPlayableMessageIds.ui.equipmentSummary, 'Equipment - {slots}'),
  uiRef(firstPlayableMessageIds.ui.hudInventory, 'Satchel: {itemCount} {itemLabel} | Equipped: {equippedCount}'),
  uiRef(firstPlayableMessageIds.ui.hudItemPlural, 'items'),
  uiRef(firstPlayableMessageIds.ui.hudItemSingular, 'item'),
  uiRef(firstPlayableMessageIds.ui.inventoryEmpty, 'Satchel empty.'),
  uiRef(firstPlayableMessageIds.ui.inventoryEquipped, 'equipped: {slots}'),
  uiRef(firstPlayableMessageIds.ui.inventoryTitle, 'Inventory'),
  uiRef(firstPlayableMessageIds.ui.itemType('currency'), 'Currency'),
  uiRef(firstPlayableMessageIds.ui.itemType('material'), 'Material'),
  uiRef(firstPlayableMessageIds.ui.itemType('quest'), 'Quest item'),
  uiRef(firstPlayableMessageIds.ui.itemType('usable'), 'Usable'),
  uiRef(firstPlayableMessageIds.ui.itemType('wearable'), 'Wearable'),
  uiRef(firstPlayableMessageIds.ui.kitTitle, 'Pigeon Kit'),
  uiRef(firstPlayableMessageIds.ui.languageEnglish, 'English'),
  uiRef(firstPlayableMessageIds.ui.languageFrench, 'French'),
  uiRef(firstPlayableMessageIds.ui.mapRouteComplete, 'Route complete. Rue des Miettes is open.'),
  uiRef(firstPlayableMessageIds.ui.mapTarget, 'Target: {target}'),
  uiRef(firstPlayableMessageIds.ui.mapTitle, 'Map'),
  uiRef(firstPlayableMessageIds.ui.objective, 'Objective: {objective}'),
  uiRef(firstPlayableMessageIds.ui.panelInventory, 'Bag'),
  uiRef(firstPlayableMessageIds.ui.panelMap, 'Map'),
  uiRef(firstPlayableMessageIds.ui.panelQuestLog, 'Quest'),
  uiRef(firstPlayableMessageIds.ui.pauseHopFlap, 'Hop-flap: {keys}'),
  uiRef(firstPlayableMessageIds.ui.pauseInteract, 'Interact: {keys}'),
  uiRef(firstPlayableMessageIds.ui.pauseMenuInventory, '{keys}  Inventory'),
  uiRef(firstPlayableMessageIds.ui.pauseMenuMap, '{keys}  Map'),
  uiRef(firstPlayableMessageIds.ui.pauseMenuQuestLog, '{keys}  Quest log'),
  uiRef(firstPlayableMessageIds.ui.pauseMenuRestart, '{keys}  Restart'),
  uiRef(firstPlayableMessageIds.ui.pauseMenuResume, '{keys}  Resume'),
  uiRef(firstPlayableMessageIds.ui.pauseMove, 'Move: {up} / {left} / {down} / {right}'),
  uiRef(firstPlayableMessageIds.ui.pausePanels, 'Panels: {questKeys} quest / {inventoryKeys} bag / {mapKeys} map'),
  uiRef(firstPlayableMessageIds.ui.pauseRestart, 'Pause: {pauseKeys}    Restart: {restartKeys}'),
  uiRef(firstPlayableMessageIds.ui.pauseTitle, 'Paused'),
  uiRef(firstPlayableMessageIds.ui.promptExit, 'go to {label}'),
  uiRef(firstPlayableMessageIds.ui.promptInspect, 'inspect {name}'),
  uiRef(firstPlayableMessageIds.ui.promptInteract, '{key} - {action}'),
  uiRef(firstPlayableMessageIds.ui.promptTalkTo, 'talk to {name}'),
  uiRef(firstPlayableMessageIds.ui.questReward, 'Reward: {rewards} {status}'),
  uiRef(firstPlayableMessageIds.ui.questRewardClaimed, 'claimed'),
  uiRef(firstPlayableMessageIds.ui.questRewardPending, 'pending'),
  uiRef(firstPlayableMessageIds.ui.questStatus('accepted'), 'Active'),
  uiRef(firstPlayableMessageIds.ui.questStatus('completed'), 'Complete'),
  uiRef(firstPlayableMessageIds.ui.questStatus('not_started'), 'Available'),
  uiRef(firstPlayableMessageIds.ui.questStatus('tag_collected'), 'Delivery'),
  uiRef(firstPlayableMessageIds.ui.settingsLanguage, 'Language: {language}  L'),
  uiRef(firstPlayableMessageIds.ui.settingsMute, 'Mute: {status}  V'),
  uiRef(firstPlayableMessageIds.ui.settingsPanels, 'Panels: {questKeys} quest / {inventoryKeys} bag / {mapKeys} map'),
  uiRef(firstPlayableMessageIds.ui.settingsPause, 'Pause: {pauseKeys}    Restart: {restartKeys}'),
  uiRef(firstPlayableMessageIds.ui.settingsReducedMotion, 'Reduced motion: {status}  M'),
  uiRef(firstPlayableMessageIds.ui.settingsSubtitles, 'Subtitles: {status}  T'),
  uiRef(firstPlayableMessageIds.ui.settingsVolume, 'Volume: {volume}  [ / ]'),
  uiRef(firstPlayableMessageIds.ui.statusMuted, 'Muted'),
  uiRef(firstPlayableMessageIds.ui.statusOff, 'Off'),
  uiRef(firstPlayableMessageIds.ui.statusOn, 'On'),
] as const satisfies readonly LocalizationMessageReference[];

const firstPlayableFrenchMessages = toLocaleTranslations('fr', {
  [firstPlayableMessageIds.ui.completionBody]: 'Madame Brioche vous declare coursier officiel des miettes. Appuyez sur R pour recommencer.',
  [firstPlayableMessageIds.ui.completionTitle]: 'Premier jouable termine',
  [firstPlayableMessageIds.ui.equipmentEmpty]: 'Vide',
  [firstPlayableMessageIds.ui.equipmentSummary]: 'Equipement - {slots}',
  [firstPlayableMessageIds.ui.hudInventory]: 'Besace: {itemCount} {itemLabel} | Equipe: {equippedCount}',
  [firstPlayableMessageIds.ui.hudItemPlural]: 'objets',
  [firstPlayableMessageIds.ui.hudItemSingular]: 'objet',
  [firstPlayableMessageIds.ui.inventoryEmpty]: 'Besace vide.',
  [firstPlayableMessageIds.ui.inventoryEquipped]: 'equipe: {slots}',
  [firstPlayableMessageIds.ui.inventoryTitle]: 'Inventaire',
  [firstPlayableMessageIds.ui.itemType('quest')]: 'Objet de quete',
  [firstPlayableMessageIds.ui.itemType('usable')]: 'Utilisable',
  [firstPlayableMessageIds.ui.itemType('wearable')]: 'Portable',
  [firstPlayableMessageIds.ui.kitTitle]: 'Kit pigeon',
  [firstPlayableMessageIds.ui.languageEnglish]: 'Anglais',
  [firstPlayableMessageIds.ui.languageFrench]: 'Francais',
  [firstPlayableMessageIds.ui.mapRouteComplete]: 'Route terminee. Rue des Miettes est ouverte.',
  [firstPlayableMessageIds.ui.mapTarget]: 'Cible: {target}',
  [firstPlayableMessageIds.ui.mapTitle]: 'Carte',
  [firstPlayableMessageIds.ui.objective]: 'Objectif: {objective}',
  [firstPlayableMessageIds.ui.panelInventory]: 'Besace',
  [firstPlayableMessageIds.ui.panelMap]: 'Carte',
  [firstPlayableMessageIds.ui.panelQuestLog]: 'Quete',
  [firstPlayableMessageIds.ui.pauseTitle]: 'Pause',
  [firstPlayableMessageIds.ui.promptExit]: 'aller vers {label}',
  [firstPlayableMessageIds.ui.promptInspect]: 'inspecter {name}',
  [firstPlayableMessageIds.ui.promptTalkTo]: 'parler a {name}',
  [firstPlayableMessageIds.ui.questReward]: 'Recompense: {rewards} {status}',
  [firstPlayableMessageIds.ui.questRewardClaimed]: 'recue',
  [firstPlayableMessageIds.ui.questRewardPending]: 'en attente',
  [firstPlayableMessageIds.ui.questStatus('accepted')]: 'Active',
  [firstPlayableMessageIds.ui.questStatus('completed')]: 'Terminee',
  [firstPlayableMessageIds.ui.questStatus('not_started')]: 'Disponible',
  [firstPlayableMessageIds.ui.questStatus('tag_collected')]: 'Livraison',
  [firstPlayableMessageIds.ui.settingsLanguage]: 'Langue: {language}  L',
  [firstPlayableMessageIds.ui.settingsMute]: 'Muet: {status}  V',
  [firstPlayableMessageIds.ui.settingsReducedMotion]: 'Mouvement reduit: {status}  M',
  [firstPlayableMessageIds.ui.settingsSubtitles]: 'Sous-titres: {status}  T',
  [firstPlayableMessageIds.ui.settingsVolume]: 'Volume: {volume}  [ / ]',
  [firstPlayableMessageIds.ui.statusMuted]: 'Muet',
  [firstPlayableMessageIds.ui.statusOff]: 'Non',
  [firstPlayableMessageIds.ui.statusOn]: 'Oui',
  [firstPlayableMessageIds.story.zoneTitle('cite_station_platform')]: 'Quai de la station Cite',
  [firstPlayableMessageIds.story.zoneTitle('bistro_crumbs_interior')]: 'Interieur du Bistro Miettes',
  [firstPlayableMessageIds.story.zoneTitle('square_plume_park')]: 'Square Plume',
  [firstPlayableMessageIds.story.zoneExitLabel('rue_des_miettes', 'to_metro_platform')]: 'Escaliers du metro',
  [firstPlayableMessageIds.story.zoneExitLabel('rue_des_miettes', 'to_bistro')]: 'Porte du cafe',
  [firstPlayableMessageIds.story.zoneExitLabel('rue_des_miettes', 'to_square_plume')]: 'Grille du parc',
  [firstPlayableMessageIds.story.interactableName('item_chalk_tag')]: 'Etiquette a craie',
  [firstPlayableMessageIds.story.interactableName('prop_fountain')]: 'Fontaine',
  [firstPlayableMessageIds.story.interactablePrompt('item_chalk_tag', 'default')]: "inspecter l'etiquette a craie",
  [firstPlayableMessageIds.story.interactablePrompt('item_chalk_tag', 'accepted')]: "ramasser l'etiquette a craie",
  [firstPlayableMessageIds.story.interactablePrompt('prop_fountain', 'default')]: 'inspecter la fontaine',
  [firstPlayableMessageIds.story.questTitle('crumb_courier')]: 'Coursier des miettes',
  [firstPlayableMessageIds.story.questObjective('crumb_courier', 'not_started')]: 'Parlez a la proprietaire du cafe sur la Rue des Miettes.',
  [firstPlayableMessageIds.story.questObjective('crumb_courier', 'accepted')]: "Trouvez l'etiquette a craie disparue pres du kiosque avant que la foule du dejeuner se forge des opinions.",
  [firstPlayableMessageIds.story.questObjective('crumb_courier', 'tag_collected')]: "Rapportez l'etiquette a craie avant que la soupe perde son statut officiel de dejeuner.",
  [firstPlayableMessageIds.story.questObjective('crumb_courier', 'completed')]: 'Premier jouable termine.',
  [firstPlayableMessageIds.story.questRewardName('crumb_courier', 'reward_tiny_beret')]: 'Mini beret',
  [firstPlayableMessageIds.story.dialogueLineSpeaker('cafeIntro', 0)]: 'Madame Brioche',
  [firstPlayableMessageIds.story.dialogueLineText('cafeIntro', 0)]: "Bonjour, petit inspecteur. Mon etiquette a craie s'est envolee avant que la soupe puisse prouver qu'elle existe.",
  [firstPlayableMessageIds.story.dialogueLineText('cafeIntro', 1)]: "Rapportez-la du kiosque avant que le Ministere des Miettes n'envoie un tout petit formulaire.",
  [firstPlayableMessageIds.item.catalogDisplayName(defaultEquipmentCatalog.id)]: 'Equipement du premier jouable',
  [firstPlayableMessageIds.item.slotDisplayName('head')]: 'Tete',
  [firstPlayableMessageIds.item.slotDisplayName('beak')]: 'Bec',
  [firstPlayableMessageIds.item.itemDisplayName('reward_tiny_beret')]: 'Mini beret',
  [firstPlayableMessageIds.item.itemDescription('reward_tiny_beret')]: 'Un chapeau ceremonial pour coursiers des miettes accredites.',
  [firstPlayableMessageIds.item.itemDisplayName('item_emergency_crumb')]: 'Miette de secours',
  [firstPlayableMessageIds.item.itemDescription('item_emergency_crumb')]: 'Un encas sec mais respectable pour les moments dramatiques.',
  [firstPlayableMessageIds.item.itemDisplayName('item_chalk_tag')]: 'Etiquette a craie',
  [firstPlayableMessageIds.item.itemDescription('item_chalk_tag')]: 'Un objet de quete qui donne a la soupe un air officiel.',
});

export const firstPlayableLocalizationReferences =
  collectFirstPlayableLocalizationReferences(
    firstPlayablePack,
    defaultEquipmentCatalog,
  );

export const firstPlayableLocalizationCatalog = createLocalizationCatalog({
  id: 'first_playable_localization',
  version: '0.1.0',
  defaultLocale: firstPlayablePack.defaultLocale,
  supportedLocales: ['en', 'fr'],
  references: firstPlayableLocalizationReferences,
  translations: firstPlayableFrenchMessages,
});

export function collectFirstPlayableLocalizationReferences(
  pack: ContentPackData,
  equipmentCatalog: EquipmentCatalog,
): readonly LocalizationMessageReference[] {
  return [
    ...firstPlayableUiReferences,
    ...collectContentPackReferences(pack),
    ...collectEquipmentReferences(equipmentCatalog),
  ];
}

export function localizeFirstPlayableMessage(
  id: MessageId,
  locale: LocaleCode,
  fallback: string,
  variables?: MessageVariables,
  catalog: LocalizationCatalog = firstPlayableLocalizationCatalog,
): string {
  return localizeMessage(catalog, id, locale, fallback, variables);
}

function collectContentPackReferences(
  pack: ContentPackData,
): readonly LocalizationMessageReference[] {
  const references: LocalizationMessageReference[] = [];

  for (const zone of pack.zones) {
    references.push(
      storyRef(
        firstPlayableMessageIds.story.zoneTitle(zone.id),
        zone.title,
        `zone '${zone.id}' title`,
      ),
    );

    for (const exit of zone.exits) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.zoneExitLabel(zone.id, exit.id),
          exit.label,
          `zone '${zone.id}' exit '${exit.id}' label`,
        ),
      );
    }

    for (const rect of [...zone.blockers, ...zone.decorativeRects]) {
      if (rect.label) {
        references.push(
          storyRef(
            firstPlayableMessageIds.story.rectLabel(zone.id, rect.id),
            rect.label,
            `zone '${zone.id}' rect '${rect.id}' label`,
          ),
        );
      }
    }
  }

  for (const interactable of pack.interactables) {
    references.push(
      storyRef(
        firstPlayableMessageIds.story.interactableName(interactable.id),
        interactable.name,
        `interactable '${interactable.id}' name`,
      ),
    );

    for (const [status, prompt] of Object.entries(
      interactable.promptByStatus ?? {},
    )) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.interactablePrompt(
            interactable.id,
            status as keyof QuestStatusStringMap,
          ),
          prompt,
          `interactable '${interactable.id}' prompt '${status}'`,
        ),
      );
    }
  }

  for (const quest of pack.quests) {
    references.push(
      storyRef(
        firstPlayableMessageIds.story.questTitle(quest.id),
        quest.title,
        `quest '${quest.id}' title`,
      ),
      storyRef(
        firstPlayableMessageIds.story.questPremise(quest.id),
        quest.premise,
        `quest '${quest.id}' premise`,
      ),
    );

    const statusObjectives =
      'statusObjectives' in quest ? quest.statusObjectives : quest.objectives;

    for (const objective of statusObjectives) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.questObjective(
            quest.id,
            objective.status,
          ),
          objective.text,
          `quest '${quest.id}' objective '${objective.status}'`,
        ),
      );
    }

    for (const beat of quest.storyBeats ?? []) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.questStoryBeatTitle(quest.id, beat.id),
          beat.title,
          `quest '${quest.id}' story beat '${beat.id}' title`,
        ),
        storyRef(
          firstPlayableMessageIds.story.questStoryBeatSummary(quest.id, beat.id),
          beat.summary,
          `quest '${quest.id}' story beat '${beat.id}' summary`,
        ),
      );
    }

    for (const reward of quest.rewards) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.questRewardName(quest.id, reward.id),
          reward.name,
          `quest '${quest.id}' reward '${reward.id}' name`,
        ),
      );
    }
  }

  for (const [dialogueId, lines] of Object.entries(pack.dialogue)) {
    lines.forEach((line, lineIndex) => {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.dialogueLineSpeaker(
            dialogueId,
            lineIndex,
          ),
          line.speaker,
          `dialogue '${dialogueId}' line ${lineIndex} speaker`,
        ),
        storyRef(
          firstPlayableMessageIds.story.dialogueLineText(dialogueId, lineIndex),
          line.text,
          `dialogue '${dialogueId}' line ${lineIndex} text`,
        ),
      );
    });
  }

  for (const storyArc of pack.storyArcs ?? []) {
    references.push(
      storyRef(
        firstPlayableMessageIds.story.storyArcTitle(storyArc.id),
        storyArc.title,
        `story arc '${storyArc.id}' title`,
      ),
      storyRef(
        firstPlayableMessageIds.story.storyArcLogline(storyArc.id),
        storyArc.logline,
        `story arc '${storyArc.id}' logline`,
      ),
    );

    for (const joke of storyArc.recurringJokes) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.storyArcRecurringJokeSetup(
            storyArc.id,
            joke.id,
          ),
          joke.setup,
          `story arc '${storyArc.id}' joke '${joke.id}' setup`,
        ),
        storyRef(
          firstPlayableMessageIds.story.storyArcRecurringJokePayoff(
            storyArc.id,
            joke.id,
          ),
          joke.payoff,
          `story arc '${storyArc.id}' joke '${joke.id}' payoff`,
        ),
      );
    }

    for (const stake of storyArc.stakes) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.storyArcStakeTitle(storyArc.id, stake.id),
          stake.title,
          `story arc '${storyArc.id}' stake '${stake.id}' title`,
        ),
        storyRef(
          firstPlayableMessageIds.story.storyArcStakeSummary(
            storyArc.id,
            stake.id,
          ),
          stake.summary,
          `story arc '${storyArc.id}' stake '${stake.id}' summary`,
        ),
      );
    }

    for (const npc of storyArc.memorableNpcs) {
      references.push(
        storyRef(
          firstPlayableMessageIds.story.storyArcNpcDisplayName(
            storyArc.id,
            npc.interactableId,
          ),
          npc.displayName,
          `story arc '${storyArc.id}' NPC '${npc.interactableId}' display name`,
        ),
        storyRef(
          firstPlayableMessageIds.story.storyArcNpcRole(
            storyArc.id,
            npc.interactableId,
          ),
          npc.role,
          `story arc '${storyArc.id}' NPC '${npc.interactableId}' role`,
        ),
        storyRef(
          firstPlayableMessageIds.story.storyArcNpcQuirk(
            storyArc.id,
            npc.interactableId,
          ),
          npc.quirk,
          `story arc '${storyArc.id}' NPC '${npc.interactableId}' quirk`,
        ),
      );
    }
  }

  return references;
}

function collectEquipmentReferences(
  catalog: EquipmentCatalog,
): readonly LocalizationMessageReference[] {
  return [
    itemRef(
      firstPlayableMessageIds.item.catalogDisplayName(catalog.id),
      catalog.displayName,
      `equipment catalog '${catalog.id}' display name`,
    ),
    ...catalog.slots.map((slot) =>
      itemRef(
        firstPlayableMessageIds.item.slotDisplayName(slot.id),
        slot.displayName,
        `equipment slot '${slot.id}' display name`,
      ),
    ),
    ...catalog.items.flatMap((item) => [
      itemRef(
        firstPlayableMessageIds.item.itemDisplayName(item.id),
        item.displayName,
        `equipment item '${item.id}' display name`,
      ),
      itemRef(
        firstPlayableMessageIds.item.itemDescription(item.id),
        item.description,
        `equipment item '${item.id}' description`,
      ),
    ]),
  ];
}

function storyId(path: string): MessageId {
  return `story.${path}` as MessageId;
}

function uiId(path: string): MessageId {
  return `ui.${path}` as MessageId;
}

function itemId(path: string): MessageId {
  return `item.${path}` as MessageId;
}

function storyRef(
  id: MessageId,
  defaultMessage: string,
  source: string,
): LocalizationMessageReference {
  return {
    category: 'story',
    defaultMessage,
    id,
    source,
  };
}

function uiRef(
  id: MessageId,
  defaultMessage: string,
): LocalizationMessageReference {
  return {
    category: 'ui',
    defaultMessage,
    id,
  };
}

function itemRef(
  id: MessageId,
  defaultMessage: string,
  source: string,
): LocalizationMessageReference {
  return {
    category: 'item',
    defaultMessage,
    id,
    source,
  };
}

function toLocaleTranslations(
  locale: LocaleCode,
  messages: Readonly<Partial<Record<MessageId, string>>>,
): Partial<Record<MessageId, Readonly<Record<LocaleCode, string>>>> {
  return Object.fromEntries(
    Object.entries(messages).map(([id, message]) => [id, { [locale]: message }]),
  ) as Partial<Record<MessageId, Readonly<Record<LocaleCode, string>>>>;
}
