/**
 * What a server takes, said in the settings (step 28b of the typesetting):
 * its limits as `/api/info` tells them (`ServerInfo`), in megabytes, and in
 * gigabytes from 1024 of them, as the server is given them (`--max-file-mb`,
 * `docs/server.md`). A server of an earlier version tells none, and nothing
 * is said of it.
 */
import type { ServerInfo } from '$lib/api/sharing';
import { languages, t } from '$lib/i18n';

const MEGABYTE = 2 ** 20;

/** A size in megabytes, or in gigabytes from 1024 of them, with a decimal where it has one. */
export function sizeSaid(bytes: number): string {
  const megabytes = bytes / MEGABYTE;
  const giga = megabytes >= 1024;
  const n = giga ? megabytes / 1024 : megabytes;
  // Less than one is said by its first figures, and not as nought.
  const figures = n < 1 ? { maximumSignificantDigits: 2 } : { maximumFractionDigits: 1 };
  const size = n.toLocaleString(languages.current, { ...figures, useGrouping: false });
  return giga ? t('sync-size-gigabytes', { size }) : t('sync-size-megabytes', { size });
}

/** Three sizes, where the server told all three. */
function three(
  file: number | null | undefined,
  files: number | null | undefined,
  document: number | null | undefined,
) {
  if (file == null || files == null || document == null) return null;
  return { file: sizeSaid(file), files: sizeSaid(files), document: sizeSaid(document) };
}

/** What the server takes between the writer's own devices; null where it does not say. */
export function betweenDevices(info: ServerInfo): string | null {
  const sizes = three(info.maxHomeFileBytes, info.maxHomeBytes, info.maxDocumentBytes);
  return sizes && t('sync-limits-devices', sizes);
}

/**
 * What the server takes of a document shared through it; null where it does
 * not say. `named` says that they are of shared documents, where they stand
 * beside those between the devices.
 */
export function ofSharedDocuments(info: ServerInfo, named: boolean): string | null {
  const sizes = three(info.maxFileBytes, info.maxRoomBytes, info.maxDocumentBytes);
  if (!sizes) return null;
  return named ? t('sync-limits-shared', sizes) : t('sync-limits-documents', sizes);
}

/**
 * The servers that documents are shared through, but the one given, each
 * once, in the order of the addresses.
 */
export function otherServers(shared: readonly string[], but: string | null): string[] {
  return [...new Set(shared)].filter((s) => s && s !== but).sort();
}

/** An address as it is shown: without its scheme. */
export const hostOf = (server: string) => server.replace(/^https?:\/\//, '');
