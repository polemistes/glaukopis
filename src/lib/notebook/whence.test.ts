import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$lib/api/notebook', () => ({ notebookDevice: vi.fn() }));

const { aboutOf, forgetWhence, loadWhence } = await import('./whence.svelte');
const { notebookDevice } = await import('$lib/api/notebook');
const { settings } = await import('$lib/state/settings.svelte');

const asked = vi.mocked(notebookDevice);

beforeEach(() => {
  forgetWhence();
  asked.mockReset();
  settings.value.firstName = '';
  settings.value.lastName = '';
  settings.value.contactEmail = '';
});

describe('what is known of a snippet collected now', () => {
  it('says the way, and no device until its name is known', () => {
    expect(aboutOf('selection')).toEqual({ way: 'selection' });
  });

  it('says the device by the name the core gives, asked once', async () => {
    asked.mockResolvedValue('  The study  ');
    await Promise.all([loadWhence(), loadWhence()]);
    await loadWhence();
    expect(asked).toHaveBeenCalledTimes(1);
    expect(aboutOf('file')).toEqual({ way: 'file', device: 'The study' });
  });

  it('says no device where the core gives no name, and asks again where it failed', async () => {
    asked.mockResolvedValueOnce('   ');
    await loadWhence();
    expect(aboutOf('file').device).toBeUndefined();
    forgetWhence();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    asked.mockRejectedValueOnce(new Error('no core'));
    await loadWhence();
    expect(aboutOf('file').device).toBeUndefined();
    asked.mockResolvedValueOnce('Laptop');
    await loadWhence();
    expect(aboutOf('file').device).toBe('Laptop');
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it('says the writer by first and last name, never the email', () => {
    settings.value.contactEmail = 'someone@example.org';
    expect(aboutOf('written').writer).toBeUndefined();
    settings.value.firstName = ' Pallas ';
    expect(aboutOf('written').writer).toBe('Pallas');
    settings.value.lastName = 'Athena';
    const about = aboutOf('written');
    expect(about.writer).toBe('Pallas Athena');
    expect(JSON.stringify(about)).not.toContain('example.org');
  });

  it('takes what else the way knows, after what every way says', () => {
    expect(aboutOf('import', { program: 'Joplin', caption: 'An owl' })).toEqual({
      way: 'import',
      program: 'Joplin',
      caption: 'An owl',
    });
  });
});
