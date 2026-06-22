export type AudioCueKind =
  | 'music'
  | 'ambience'
  | 'stinger'
  | 'sfx'
  | 'ui'
  | 'voice'
  | 'custom';

export type AudioCuePlaybackIntent = 'ensure-loop' | 'play-once';

export interface AudioThemeManifest {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'audio-theme';
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly supportedContentPackIds: readonly string[];
  readonly buses: readonly AudioBusManifest[];
  readonly cues: readonly AudioCueManifest[];
  readonly eventMappings: readonly AudioEventMapping[];
}

export interface AudioBusManifest {
  readonly id: string;
  readonly kind: 'music' | 'ambience' | 'sfx' | 'ui' | 'voice' | 'custom';
  readonly defaultVolume: number;
  readonly duckingTargetBusIds?: readonly string[];
}

export interface AudioCueManifest {
  readonly id: string;
  readonly kind: AudioCueKind;
  readonly busId: string;
  readonly sources: readonly AudioSourceManifest[];
  readonly loop?: boolean;
  readonly volume?: number;
  readonly fadeIn?: number;
  readonly fadeOut?: number;
  readonly caption?: string;
  readonly tags?: readonly string[];
}

export interface AudioSourceManifest {
  readonly path: string;
  readonly mimeType?: string;
}

export interface AudioEventMapping {
  readonly eventId: string;
  readonly cueId: string;
  readonly priority?: number;
}

export interface AudioTheme {
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly assetRoot: string;
  readonly supportedContentPackIds: readonly string[];
  readonly buses: ReadonlyMap<string, AudioBusManifest>;
  readonly cues: ReadonlyMap<string, AudioCueManifest>;
  readonly eventMappings: readonly AudioEventMapping[];
}

export interface AudioThemeValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export interface ResolvedAudioEvent {
  readonly eventId: string;
  readonly cue: AudioCueManifest;
  readonly bus: AudioBusManifest;
  readonly mapping: AudioEventMapping;
  readonly playbackIntent: AudioCuePlaybackIntent;
  readonly effectiveVolume: number;
  readonly muted: boolean;
  readonly caption?: string;
}

export interface AudioThemeRuntime {
  resolveCuesForEvent(eventId: string): readonly ResolvedAudioEvent[];
  resolveCueForEvent(eventId: string): ResolvedAudioEvent | undefined;
  getCaptionsForEvent(eventId: string): readonly string[];
  dispatchEvent(eventId: string): readonly ResolvedAudioEvent[];
  getDispatchedEvents(): readonly ResolvedAudioEvent[];
  getState(): AudioRuntimeState;
  setBusVolume(busId: string, volume: number): AudioRuntimeState;
  setMasterVolume(volume: number): AudioRuntimeState;
  setMuted(muted: boolean): AudioRuntimeState;
}

export interface AudioRuntimeOptions {
  readonly busVolumes?: Readonly<Record<string, number>>;
  readonly masterVolume?: number;
  readonly muted?: boolean;
}

export interface AudioRuntimeState {
  readonly activeLoops: readonly ActiveAudioLoop[];
  readonly busVolumes: Readonly<Record<string, number>>;
  readonly dispatchedEventCount: number;
  readonly masterVolume: number;
  readonly muted: boolean;
}

export interface ActiveAudioLoop {
  readonly busId: string;
  readonly caption?: string;
  readonly cueId: string;
  readonly cueKind: AudioCueKind;
  readonly effectiveVolume: number;
  readonly eventId: string;
  readonly muted: boolean;
}

const resourceIdPattern = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
const assetPathPattern =
  /^(?!\/)(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/;

export function validateAudioThemeManifest(
  manifest: AudioThemeManifest,
): AudioThemeValidationResult {
  const errors: string[] = [];
  const busIds = new Set<string>();
  const cueIds = new Set<string>();

  if (!resourceIdPattern.test(manifest.id)) {
    errors.push(`Audio theme id '${manifest.id}' is not a valid resource id.`);
  }

  if (!assetPathPattern.test(manifest.assetRoot)) {
    errors.push(`Audio theme '${manifest.id}' has an unsafe asset root.`);
  }

  for (const bus of manifest.buses) {
    if (busIds.has(bus.id)) {
      errors.push(`Duplicate audio bus id '${bus.id}'.`);
    }
    busIds.add(bus.id);

    if (!isValidVolume(bus.defaultVolume)) {
      errors.push(`Audio bus '${bus.id}' volume must be between 0 and 1.`);
    }
  }

  for (const cue of manifest.cues) {
    if (cueIds.has(cue.id)) {
      errors.push(`Duplicate audio cue id '${cue.id}'.`);
    }
    cueIds.add(cue.id);

    if (!busIds.has(cue.busId)) {
      errors.push(`Audio cue '${cue.id}' references missing bus '${cue.busId}'.`);
    }

    if (cue.volume !== undefined && !isValidVolume(cue.volume)) {
      errors.push(`Audio cue '${cue.id}' volume must be between 0 and 1.`);
    }

    if (cue.fadeIn !== undefined && cue.fadeIn < 0) {
      errors.push(`Audio cue '${cue.id}' fade in must be 0 or greater.`);
    }

    if (cue.fadeOut !== undefined && cue.fadeOut < 0) {
      errors.push(`Audio cue '${cue.id}' fade out must be 0 or greater.`);
    }

    for (const source of cue.sources) {
      if (!assetPathPattern.test(source.path)) {
        errors.push(`Audio cue '${cue.id}' has an unsafe source path.`);
      }
    }
  }

  for (const mapping of manifest.eventMappings) {
    if (!resourceIdPattern.test(mapping.eventId)) {
      errors.push(`Audio event id '${mapping.eventId}' is not a valid resource id.`);
    }

    if (!cueIds.has(mapping.cueId)) {
      errors.push(
        `Audio event '${mapping.eventId}' references missing cue '${mapping.cueId}'.`,
      );
    }

    if (mapping.priority !== undefined && mapping.priority < 0) {
      errors.push(`Audio event '${mapping.eventId}' priority must be 0 or greater.`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function loadAudioTheme(manifest: AudioThemeManifest): AudioTheme {
  const validation = validateAudioThemeManifest(manifest);

  if (!validation.ok) {
    throw new Error(
      `Invalid audio theme '${manifest.id}': ${validation.errors.join(' ')}`,
    );
  }

  return {
    id: manifest.id,
    version: manifest.version,
    displayName: manifest.displayName,
    assetRoot: manifest.assetRoot,
    supportedContentPackIds: manifest.supportedContentPackIds,
    buses: new Map(manifest.buses.map((bus) => [bus.id, bus])),
    cues: new Map(manifest.cues.map((cue) => [cue.id, cue])),
    eventMappings: manifest.eventMappings,
  };
}

export function createAudioThemeRuntime(
  theme: AudioTheme,
  options: AudioRuntimeOptions = {},
): AudioThemeRuntime {
  const dispatchedEvents: ResolvedAudioEvent[] = [];
  const activeLoops = new Map<string, ActiveLoopReference>();
  const busVolumes = createInitialBusVolumes(theme, options.busVolumes);
  let masterVolume = normalizeVolume(options.masterVolume, 1);
  let muted = options.muted ?? false;

  const runtime: AudioThemeRuntime = {
    resolveCuesForEvent,
    resolveCueForEvent(eventId) {
      return resolveCuesForEvent(eventId)[0];
    },
    getCaptionsForEvent(eventId) {
      return resolveCuesForEvent(eventId)
        .map((event) => event.caption)
        .filter((caption): caption is string => Boolean(caption));
    },
    dispatchEvent(eventId) {
      const resolved = resolveCuesForEvent(eventId);

      dispatchedEvents.push(...resolved);
      for (const event of resolved) {
        if (event.playbackIntent === 'ensure-loop') {
          activeLoops.set(event.bus.id, {
            cueId: event.cue.id,
            eventId: event.eventId,
          });
        }
      }

      return resolved;
    },
    getDispatchedEvents() {
      return dispatchedEvents.map((event) => ({ ...event }));
    },
    getState,
    setBusVolume(busId, volume) {
      if (!theme.buses.has(busId)) {
        throw new Error(`Unknown audio bus '${busId}'.`);
      }

      busVolumes[busId] = normalizeVolume(volume, busVolumes[busId] ?? 1);

      return getState();
    },
    setMasterVolume(volume) {
      masterVolume = normalizeVolume(volume, masterVolume);

      return getState();
    },
    setMuted(nextMuted) {
      muted = nextMuted;

      return getState();
    },
  };

  return runtime;

  function resolveCuesForEvent(eventId: string): readonly ResolvedAudioEvent[] {
    return theme.eventMappings
      .filter((candidate) => candidate.eventId === eventId)
      .sort((left, right) => (right.priority ?? 0) - (left.priority ?? 0))
      .map((mapping) => resolveMapping(eventId, mapping))
      .filter((event): event is ResolvedAudioEvent => event !== undefined);
  }

  function resolveMapping(
    eventId: string,
    mapping: AudioEventMapping,
  ): ResolvedAudioEvent | undefined {
    const cue = theme.cues.get(mapping.cueId);
    const bus = cue ? theme.buses.get(cue.busId) : undefined;

    if (!cue || !bus) {
      return undefined;
    }

    return {
      eventId,
      cue,
      bus,
      mapping,
      playbackIntent: cue.loop ? 'ensure-loop' : 'play-once',
      effectiveVolume: getEffectiveVolume(cue, bus),
      muted,
      ...(cue.caption ? { caption: cue.caption } : {}),
    };
  }

  function getState(): AudioRuntimeState {
    return {
      activeLoops: Array.from(activeLoops.values())
        .map(resolveActiveLoop)
        .filter((loop): loop is ActiveAudioLoop => loop !== undefined),
      busVolumes: { ...busVolumes },
      dispatchedEventCount: dispatchedEvents.length,
      masterVolume,
      muted,
    };
  }

  function resolveActiveLoop(
    reference: ActiveLoopReference,
  ): ActiveAudioLoop | undefined {
    const cue = theme.cues.get(reference.cueId);
    const bus = cue ? theme.buses.get(cue.busId) : undefined;

    if (!cue || !bus) {
      return undefined;
    }

    return {
      busId: bus.id,
      cueId: cue.id,
      cueKind: cue.kind,
      effectiveVolume: getEffectiveVolume(cue, bus),
      eventId: reference.eventId,
      muted,
      ...(cue.caption ? { caption: cue.caption } : {}),
    };
  }

  function getEffectiveVolume(
    cue: AudioCueManifest,
    bus: AudioBusManifest,
  ): number {
    if (muted) {
      return 0;
    }

    return masterVolume * (busVolumes[bus.id] ?? bus.defaultVolume) *
      normalizeVolume(cue.volume, 1);
  }
}

interface ActiveLoopReference {
  readonly cueId: string;
  readonly eventId: string;
}

function createInitialBusVolumes(
  theme: AudioTheme,
  overrides: Readonly<Record<string, number>> | undefined,
): Record<string, number> {
  const busVolumes: Record<string, number> = {};

  for (const bus of theme.buses.values()) {
    busVolumes[bus.id] = normalizeVolume(overrides?.[bus.id], bus.defaultVolume);
  }

  return busVolumes;
}

function isValidVolume(value: number): boolean {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

function normalizeVolume(value: number | undefined, fallback: number): number {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(1, Math.max(0, value));
}
