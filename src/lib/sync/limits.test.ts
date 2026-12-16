import { afterEach, describe, expect, it } from 'vitest';
import type { ServerInfo } from '$lib/api/sharing';
import { languages } from '$lib/i18n';
import { betweenDevices, hostOf, ofSharedDocuments, otherServers, sizeSaid } from './limits';

afterEach(() => {
  languages.current = 'en';
});

const MB = 2 ** 20;

/** A server as it answers, with the limits it is started with where none are given. */
const server = (limits: Partial<ServerInfo> = {}): ServerInfo => ({
  server: 'https://glaukopis.example.org',
  version: '0.3.4',
  protocol: 1,
  passwordRequired: false,
  encrypted: true,
  maxFileBytes: 50 * MB,
  maxRoomBytes: 1024 * MB,
  maxDocumentBytes: 64 * MB,
  maxHomeFileBytes: 512 * MB,
  maxHomeBytes: 10240 * MB,
  ...limits,
});

describe('what a server takes, as the settings say it', () => {
  it('says sizes in megabytes, and in gigabytes from 1024 of them, in the way of the language', () => {
    expect(sizeSaid(50 * MB)).toBe('50 MB');
    expect(sizeSaid(1023 * MB)).toBe('1023 MB');
    expect(sizeSaid(1024 * MB)).toBe('1 GB');
    expect(sizeSaid(1536 * MB)).toBe('1.5 GB');
    expect(sizeSaid(10240 * MB)).toBe('10 GB');
    // Less than a megabyte is not said as nought.
    expect(sizeSaid(1000)).toBe('0.00095 MB');
    expect(sizeSaid(MB / 4)).toBe('0.25 MB');
    languages.current = 'nb';
    expect(sizeSaid(1536 * MB)).toBe('1,5 GB');
  });

  it('says what is between the devices and what of shared documents, each in a line', () => {
    const info = server();
    expect(betweenDevices(info)).toBe(
      'Between your devices: one file up to 512 MB, all files up to 10 GB, a document up to 64 MB.',
    );
    expect(ofSharedDocuments(info, true)).toBe(
      'Shared documents: one file up to 50 MB, all files of a document up to 1 GB, its text and history up to 64 MB.',
    );
    expect(ofSharedDocuments(info, false)).toMatch(/^One file up to 50 MB, /);
  });

  it('says nothing of a server that does not tell what it takes', () => {
    const earlier = server({
      maxFileBytes: null,
      maxRoomBytes: null,
      maxDocumentBytes: null,
      maxHomeFileBytes: null,
      maxHomeBytes: null,
    });
    expect([betweenDevices(earlier), ofSharedDocuments(earlier, true)]).toEqual([null, null]);
  });

  it('lists the other servers that documents are shared through once each', () => {
    const shared = [
      'https://b.example.org',
      'https://a.example.org',
      'https://b.example.org',
      'https://own.example.org',
    ];
    expect(otherServers(shared, 'https://own.example.org')).toEqual([
      'https://a.example.org',
      'https://b.example.org',
    ]);
    expect(otherServers(shared, null)).toHaveLength(3);
    expect(hostOf('http://localhost:8375')).toBe('localhost:8375');
  });
});
