export const LOCALIZATION_SCHEMA_VERSION = '0.1.0';
export const LOCALIZATION_KIND = 'localization-catalog';
export const LOCALIZATION_MESSAGE_ID_PATTERN =
  /^(story|ui|item)\.[A-Za-z][A-Za-z0-9]*(?:[._/-][A-Za-z0-9]+)*$/;

export type LocalizationCategory = 'story' | 'ui' | 'item';
export type LocaleCode = string;
export type MessageId = `${LocalizationCategory}.${string}`;
export type MessageVariableValue = string | number | boolean;
export type MessageVariables = Readonly<Record<string, MessageVariableValue>>;

export interface LocalizationMessageReference {
  readonly id: MessageId;
  readonly category: LocalizationCategory;
  readonly defaultMessage: string;
  readonly source?: string;
}

export interface LocalizationMessage extends LocalizationMessageReference {
  readonly translations?: Readonly<Record<LocaleCode, string>>;
}

export interface LocalizationCatalog {
  readonly schemaVersion: typeof LOCALIZATION_SCHEMA_VERSION;
  readonly kind: typeof LOCALIZATION_KIND;
  readonly id: string;
  readonly version: string;
  readonly defaultLocale: LocaleCode;
  readonly supportedLocales: readonly LocaleCode[];
  readonly messages: readonly LocalizationMessage[];
}

export interface LocalizationValidationOptions {
  readonly references?: readonly LocalizationMessageReference[];
  readonly requiredLocales?: readonly LocaleCode[];
  readonly requiredMessageIds?: readonly MessageId[];
  readonly requireCompleteTranslations?: boolean;
}

export interface LocalizationValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export type LocalizationFallbackReason =
  | 'none'
  | 'missing-message'
  | 'missing-locale'
  | 'missing-translation';

export interface LocalizedMessageResolution {
  readonly id: MessageId;
  readonly text: string;
  readonly requestedLocale: LocaleCode;
  readonly resolvedLocale: LocaleCode;
  readonly fallbackReason: LocalizationFallbackReason;
}

export interface ResolveMessageOptions {
  readonly id: MessageId;
  readonly locale: LocaleCode;
  readonly fallback?: string;
  readonly variables?: MessageVariables;
}

export function createLocalizationCatalog(input: {
  readonly id: string;
  readonly version: string;
  readonly defaultLocale: LocaleCode;
  readonly supportedLocales: readonly LocaleCode[];
  readonly references: readonly LocalizationMessageReference[];
  readonly translations?: Readonly<
    Partial<Record<MessageId, Readonly<Record<LocaleCode, string>>>>
  >;
}): LocalizationCatalog {
  return {
    schemaVersion: LOCALIZATION_SCHEMA_VERSION,
    kind: LOCALIZATION_KIND,
    id: input.id,
    version: input.version,
    defaultLocale: normalizeLocaleCode(input.defaultLocale),
    supportedLocales: input.supportedLocales.map(normalizeLocaleCode),
    messages: input.references.map((reference) => ({
      ...reference,
      translations: input.translations?.[reference.id],
    })),
  };
}

export function resolveLocalizedMessage(
  catalog: LocalizationCatalog,
  options: ResolveMessageOptions,
): LocalizedMessageResolution {
  const requestedLocale = normalizeLocaleCode(options.locale);
  const resolvedLocale = resolveSupportedLocale(catalog, requestedLocale);
  const message = catalog.messages.find((candidate) => candidate.id === options.id);

  if (!message) {
    return {
      id: options.id,
      text: formatMessage(
        options.fallback ?? `[missing:${options.id}]`,
        options.variables,
      ),
      requestedLocale,
      resolvedLocale: catalog.defaultLocale,
      fallbackReason: 'missing-message',
    };
  }

  if (resolvedLocale === normalizeLocaleCode(catalog.defaultLocale)) {
    return {
      id: options.id,
      text: formatMessage(message.defaultMessage, options.variables),
      requestedLocale,
      resolvedLocale,
      fallbackReason: requestedLocale === resolvedLocale ? 'none' : 'missing-locale',
    };
  }

  const translation = message.translations?.[resolvedLocale];

  return {
    id: options.id,
    text: formatMessage(
      translation ?? options.fallback ?? message.defaultMessage,
      options.variables,
    ),
    requestedLocale,
    resolvedLocale: translation ? resolvedLocale : catalog.defaultLocale,
    fallbackReason: translation ? 'none' : 'missing-translation',
  };
}

export function localizeMessage(
  catalog: LocalizationCatalog,
  id: MessageId,
  locale: LocaleCode,
  fallback?: string,
  variables?: MessageVariables,
): string {
  return resolveLocalizedMessage(catalog, {
    fallback,
    id,
    locale,
    variables,
  }).text;
}

export function validateLocalizationCatalog(
  catalog: LocalizationCatalog,
  options: LocalizationValidationOptions = {},
): LocalizationValidationResult {
  const errors: string[] = [];
  const supportedLocales = new Set(
    catalog.supportedLocales.map(normalizeLocaleCode),
  );
  const seenMessageIds = new Set<MessageId>();
  const messagesById = new Map<MessageId, LocalizationMessage>();

  if (catalog.schemaVersion !== LOCALIZATION_SCHEMA_VERSION) {
    errors.push(
      `Localization catalog '${catalog.id}' must use schemaVersion '${LOCALIZATION_SCHEMA_VERSION}'.`,
    );
  }

  if (catalog.kind !== LOCALIZATION_KIND) {
    errors.push(
      `Localization catalog '${catalog.id}' must use kind '${LOCALIZATION_KIND}'.`,
    );
  }

  if (!supportedLocales.has(normalizeLocaleCode(catalog.defaultLocale))) {
    errors.push(
      `Localization catalog '${catalog.id}' default locale '${catalog.defaultLocale}' must be listed in supportedLocales.`,
    );
  }

  addDuplicateLocaleErrors(catalog, errors);

  for (const requiredLocale of options.requiredLocales ?? []) {
    if (!supportedLocales.has(normalizeLocaleCode(requiredLocale))) {
      errors.push(
        `Localization catalog '${catalog.id}' does not support required locale '${requiredLocale}'.`,
      );
    }
  }

  for (const message of catalog.messages) {
    if (seenMessageIds.has(message.id)) {
      errors.push(`Duplicate localization message id '${message.id}'.`);
    }
    seenMessageIds.add(message.id);
    messagesById.set(message.id, message);

    if (!message.id.startsWith(`${message.category}.`)) {
      errors.push(
        `Localization message '${message.id}' category '${message.category}' must match its id prefix.`,
      );
    }

    if (!LOCALIZATION_MESSAGE_ID_PATTERN.test(message.id)) {
      errors.push(
        `Localization message '${message.id}' must match the localization message ID pattern.`,
      );
    }

    if (message.defaultMessage.trim().length === 0) {
      errors.push(`Localization message '${message.id}' must have default text.`);
    }

    validateTranslations(message, supportedLocales, errors);
  }

  for (const messageId of options.requiredMessageIds ?? []) {
    if (!messagesById.has(messageId)) {
      errors.push(`Missing localization message '${messageId}'.`);
    }
  }

  for (const reference of options.references ?? []) {
    validateReference(reference, messagesById, errors);
  }

  if (options.requireCompleteTranslations) {
    validateCompleteTranslations(
      catalog,
      options.requiredLocales ?? catalog.supportedLocales,
      errors,
    );
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function resolveSupportedLocale(
  catalog: LocalizationCatalog,
  requestedLocale: LocaleCode,
): LocaleCode {
  const normalizedRequest = normalizeLocaleCode(requestedLocale);
  const supportedLocales = catalog.supportedLocales.map(normalizeLocaleCode);

  if (supportedLocales.includes(normalizedRequest)) {
    return normalizedRequest;
  }

  const baseLocale = normalizedRequest.split('-')[0] ?? normalizedRequest;

  return supportedLocales.includes(baseLocale)
    ? baseLocale
    : normalizeLocaleCode(catalog.defaultLocale);
}

export function normalizeLocaleCode(locale: LocaleCode): LocaleCode {
  return locale.trim().toLowerCase();
}

export function formatMessage(
  message: string,
  variables: MessageVariables = {},
): string {
  return message.replace(/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g, (token, key: string) => {
    const value = variables[key];

    return value === undefined ? token : String(value);
  });
}

function addDuplicateLocaleErrors(
  catalog: LocalizationCatalog,
  errors: string[],
): void {
  const seenLocales = new Set<LocaleCode>();

  for (const locale of catalog.supportedLocales.map(normalizeLocaleCode)) {
    if (seenLocales.has(locale)) {
      errors.push(
        `Localization catalog '${catalog.id}' declares duplicate locale '${locale}'.`,
      );
    }
    seenLocales.add(locale);
  }
}

function validateTranslations(
  message: LocalizationMessage,
  supportedLocales: ReadonlySet<LocaleCode>,
  errors: string[],
): void {
  for (const [locale, translation] of Object.entries(message.translations ?? {})) {
    const normalizedLocale = normalizeLocaleCode(locale);

    if (!supportedLocales.has(normalizedLocale)) {
      errors.push(
        `Localization message '${message.id}' has unsupported locale '${locale}'.`,
      );
    }

    if (translation.trim().length === 0) {
      errors.push(
        `Localization message '${message.id}' has empty '${locale}' translation.`,
      );
    }
  }
}

function validateReference(
  reference: LocalizationMessageReference,
  messagesById: ReadonlyMap<MessageId, LocalizationMessage>,
  errors: string[],
): void {
  const message = messagesById.get(reference.id);
  const source = reference.source ? ` for ${reference.source}` : '';

  if (!message) {
    errors.push(`Missing localization message '${reference.id}'${source}.`);
    return;
  }

  if (message.category !== reference.category) {
    errors.push(
      `Localization message '${reference.id}' has category '${message.category}' but reference expects '${reference.category}'.`,
    );
  }

  if (message.defaultMessage !== reference.defaultMessage) {
    errors.push(
      `Localization message '${reference.id}' default text does not match${source}.`,
    );
  }
}

function validateCompleteTranslations(
  catalog: LocalizationCatalog,
  requiredLocales: readonly LocaleCode[],
  errors: string[],
): void {
  const defaultLocale = normalizeLocaleCode(catalog.defaultLocale);
  const locales = requiredLocales
    .map(normalizeLocaleCode)
    .filter((locale) => locale !== defaultLocale);

  for (const message of catalog.messages) {
    for (const locale of locales) {
      if (!message.translations?.[locale]?.trim()) {
        errors.push(
          `Localization message '${message.id}' is missing '${locale}' translation.`,
        );
      }
    }
  }
}
