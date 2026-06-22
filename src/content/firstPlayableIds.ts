export const CRUMB_COURIER_QUEST_ID = 'crumb_courier';
export const CRUMB_COURIER_TAG_ID = 'item_chalk_tag';
export const CRUMB_COURIER_REWARD_ID = 'reward_tiny_beret';
export const TERRACE_QUEST_ID = 'street_terrasses_table_republic';
export const TERRACE_SCORE_ID = 'item_fanfare_stamped_score';
export const TERRACE_TABLE_TWELVE_STAND_ID = 'prop_chalkboard_table_12';
export const TERRACE_UMBRELLA_COVER_ID = 'prop_umbrella_cover';
export const TERRACE_STRIKE_STEWARD_ID = 'npc_strike_steward';
export const TERRACE_REWARD_ID = 'reward_terrace_support_route';
export const TERRACE_ROUTE_OPEN_FLAG_ID = 'terrace_route_open';
export const FIRST_PLAYABLE_CONTENT_PACK_ID = 'first_playable';
export const FIRST_PLAYABLE_ZONE_ID = 'rue_des_miettes';
export const METRO_ZONE_ID = 'cite_station_platform';
export const RESTAURANT_ZONE_ID = 'bistro_crumbs_interior';
export const NATURE_ZONE_ID = 'square_plume_park';
export const FIRST_PLAYABLE_SPAWN_ID = 'street_start';
export const TERRACE_QUEST_STATUSES = [
  'locked',
  'available',
  'score_collected',
  'table_routed',
  'completed',
] as const;

export type CrumbCourierQuestId = typeof CRUMB_COURIER_QUEST_ID;
export type CrumbCourierProgressTagId = typeof CRUMB_COURIER_TAG_ID;
export type CrumbCourierRewardId = typeof CRUMB_COURIER_REWARD_ID;
export type TerraceQuestId = typeof TERRACE_QUEST_ID;
export type TerraceQuestStatus = (typeof TERRACE_QUEST_STATUSES)[number];
export type TerraceRewardId = typeof TERRACE_REWARD_ID;
