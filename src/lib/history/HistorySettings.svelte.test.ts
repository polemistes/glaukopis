import { afterEach, beforeEach, expect, it, vi } from 'vitest';

// The settings are mounted and changed, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
const { confirm, save } = vi.hoisted(() => ({ confirm: vi.fn(), save: vi.fn() }));
vi.mock('$lib/ui/confirm.svelte', () => ({ confirm }));
vi.mock('@tauri-apps/plugin-dialog', () => ({ save }));

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { t } = await import('$lib/i18n');
const { default: HistorySettings } = await import('./HistorySettings.svelte');

let shown: Record<string, unknown> | null = null;
const onlook = vi.fn();
const oncut = vi.fn();
const history = {
  room: vi.fn(async () => 1000),
  cutting: vi.fn(async () => ({ count: 2, before: 0 })),
  cut: vi.fn(async () => {}),
  stop: vi.fn(),
};
let project: InstanceType<typeof Project>;

beforeEach(() => {
  project = new Project(null);
  project.begin('Iliad');
  vi.clearAllMocks();
});
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
});

/** The settings, with a moment of the history chosen that comes after the record given. */
function open(record?: number) {
  const looking =
    record === undefined
      ? null
      : { history, when: new Uint8Array(), record, since: null, time: 0, name: 'First draft' };
  shown = mount(HistorySettings, {
    target: document.body,
    props: { project, history, looking, onlook, oncut } as never,
  });
  flushSync();
}
const button = (label: string) =>
  [...document.querySelectorAll('button')].find((b) => b.textContent!.trim() === label);
const changed = (field: HTMLInputElement) =>
  field.dispatchEvent(new Event('change', { bubbles: true }));

it('keeps its check where one is not sure after all', async () => {
  open();
  const keep = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
  confirm.mockResolvedValue(false);
  keep.checked = false;
  changed(keep);
  await vi.waitFor(() => expect(keep.checked).toBe(true));
  expect(history.stop).not.toHaveBeenCalled();
});

it('says in the field of a number what holds', () => {
  const set = vi.spyOn(project, 'setHistory').mockResolvedValue();
  open();
  const [hourly, daily] = document.querySelectorAll<HTMLInputElement>('input[type="number"]');
  hourly.value = '500';
  changed(hourly);
  expect(hourly.value).toBe('120');
  expect(set).toHaveBeenLastCalledWith({ hourly: 120 });
  const was = daily.value;
  daily.value = '';
  changed(daily);
  expect(daily.value).toBe(was);
  expect(set).toHaveBeenCalledTimes(1);
});

it('archives what comes before a moment that has a name, in a file that ends as one, and tells it', async () => {
  open(4);
  confirm.mockResolvedValue(true);
  save.mockResolvedValue('/tmp/until spring');
  button(t('history-archive'))!.click();
  await vi.waitFor(() => expect(oncut).toHaveBeenCalledOnce());
  expect(history.cut).toHaveBeenCalledWith(4, '/tmp/until spring.glaukopis-history');
});
