export type AudioCueKind =
  | 'music'
  | 'ambience'
  | 'stinger'
  | 'sfx'
  | 'ui'
  | 'voice'
  | 'custom';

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
}

export interface AudioCueManifest {
  readonly id: string;
  readonly kind: AudioCueKind;
  readonly busId: string;
  readonly sources: readonly AudioSourceManifest[];
  readonly loop?: boolean;
  readonly volume?: number;
  readonly caption?: string;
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
}

export interface AudioThemeRuntime {
  resolveCuesForEvent(eventId: string): readonly ResolvedAudioEvent[];
  resolveCueForEvent(eventId: string): ResolvedAudioEvent | undefined;
  dispatchEvent(eventId: string): readonly ResolvedAudioEvent[];
  getDispatchedEvents(): readonly ResolvedAudioEvent[];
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

    if (bus.defaultVolume < 0 || bus.defaultVolume > 1) {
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

    if (cue.volume !== undefined && (cue.volume < 0 || cue.volume > 1)) {
      errors.push(`Audio cue '${cue.id}' volume must be between 0 and 1.`);
    }

    for (const source of cue.sources) {
      if (!assetPathPattern.test(source.path)) {
        errors.push(`Audio cue '${cue.id}' has an unsafe source path.`);
      }
    }
  }

  for (const mapping of manifest.eventMappings) {
    if (!cueIds.has(mapping.cueId)) {
      errors.push(
        `Audio event '${mapping.eventId}' references missing cue '${mapping.cueId}'.`,
      );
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

export function createAudioThemeRuntime(theme: AudioTheme): AudioThemeRuntime {
  const dispatchedEvents: ResolvedAudioEvent[] = [];

  return {
    resolveCuesForEvent(eventId) {
      return theme.eventMappings
        .filter((candidate) => candidate.eventId === eventId)
        .sort((left, right) => (right.priority ?? 0) - (left.priority ?? 0))
        .map((mapping) => {
          const cue = theme.cues.get(mapping.cueId);
          const bus = cue ? theme.buses.get(cue.busId) : undefined;

          return cue && bus ? { eventId, cue, bus } : undefined;
        })
        .filter((event): event is ResolvedAudioEvent => event !== undefined);
    },
    resolveCueForEvent(eventId) {
      return this.resolveCuesForEvent(eventId)[0];
    },
    dispatchEvent(eventId) {
      const resolved = this.resolveCuesForEvent(eventId);

      dispatchedEvents.push(...resolved);

      return resolved;
    },
    getDispatchedEvents() {
      return dispatchedEvents.map((event) => ({ ...event }));
    },
  };
}
