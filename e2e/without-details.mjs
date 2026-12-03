// An image without what it says of itself (stage 7 of docs/plans/snippets-and-stacks.md): a
// photograph whose file says where, when, with what and by whom it was taken (an Exif with GPS,
// Make and Model, XMP, IPTC, a remark, and a second picture after its end with an Exif of its own,
// as a telephone writes one: e2e/fixtures/photograph.jpg, made by the core's
// `figures::fixtures::photograph(1)`) is taken into Files; its pane offers Without its details,
// which keeps a copy named "Harbour (without details).jpg", made from it, and chooses it: the
// copy's bytes in the store have no Exif and none of what was said, and the photograph's still
// have; Without its details on the copy makes no copy and says so; an image snippet of the same
// photograph (a letter of its colour profile changed, to be a file of its own) has Without its details under its picture,
// which shows the copy in the snippet, the old file kept, and Ctrl+Z shows the old one again; an
// anonymized document exported to Word holds the photograph without its Exif, and one not
// anonymized holds it as it is; no errors in the page. Screenshots in
// e2e/output/without-details-<n>-<what>.png.

import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { App, root, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

/** Waits, at most `ms`, until `probe` gives what `ok` takes; gives the last it gave. */
async function until(probe, ok, ms = 8000) {
  const end = Date.now() + ms;
  let got = await probe();
  while (!ok(got) && Date.now() < end) {
    await sleep(150);
    got = await probe();
  }
  return got;
}

/** The file the store keeps under this hash, wherever in the data folder it lies. */
function storedFile(dir, hash) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const at = join(dir, entry.name);
    if (entry.name === hash) {
      const name = readdirSync(at).find((n) => !n.startsWith('.'));
      return name ? join(at, name) : null;
    }
    const found = storedFile(at, hash);
    if (found) return found;
  }
  return null;
}

/** What a photograph says of itself, in words a reader of its bytes finds. */
const SAID = ['Exif\0\0', 'Samsung', 'Galaxy S22 Ultra', 'Someone', '2026:11:15', 'xmpmeta', 'Photoshop 3.0'];
/** The words of those found in these bytes. */
const saysOf = (bytes) => SAID.filter((word) => bytes.includes(Buffer.from(word, 'latin1')));

// ---- what is on the desk: the photograph, and the same with a colour profile of its own ----
const desk = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-without-details-'));
const photograph = readFileSync(join(root, 'e2e', 'fixtures', 'photograph.jpg'));
copyFileSync(join(root, 'e2e', 'fixtures', 'photograph.jpg'), join(desk, 'Harbour.jpg'));
// A letter of its profile changed, which is kept: its copy is a file of its own, not the other's.
const quay = Buffer.from(photograph);
quay[quay.indexOf(Buffer.from('a profile of colours')) + 19] = 0x7a;
writeFileSync(join(desk, 'Quay.jpg'), quay);
check('the photograph says where, when and with what it was taken', saysOf(photograph).length === SAID.length, saysOf(photograph).join(', '));

const dataDir = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-without-details-data-'));
const ROWS = '[data-notes] [role="option"]';

const app = await App.launch({ dataDir, keepData: true, width: 1360, height: 880 });
try {
  await app.installErrorHook();
  const invoke = (command, args = {}) =>
    app.execAsync(`return await window.__TAURI_INTERNALS__.invoke(arguments[0], arguments[1]);`, command, args);
  const listing = async () => (await invoke('files_list')).files;
  const bytesOf = (hash) => {
    const path = storedFile(dataDir, hash);
    return path ? readFileSync(path) : Buffer.alloc(0);
  };

  // ---- Files: the command on an image ----
  const taken = await invoke('files_take_in', { paths: [join(desk, 'Harbour.jpg')], folder: null, structure: false, ticket: null });
  const harbour = taken.files[0];
  check('the photograph is taken into Files as it came', harbour && saysOf(bytesOf(harbour.hash)).length === SAID.length);
  await app.exec('location.reload()');
  await sleep(1500);
  await app.installErrorHook();
  await app.go(`#/files?file=${harbour.hash}`);
  await app.waitFor(`.file-pane[data-file="${harbour.hash}"]`, 8000);
  check('the pane of an image offers Without its details', await app.exists('.file-pane [data-action="without-details"]'));
  check('in its words', (await app.text('.file-pane [data-action="without-details"]')).includes('Without its details'));
  await app.screenshot('without-details-1-pane');
  await app.click('.file-pane [data-action="without-details"]');
  const kept = await app.waitForText('.toaster .toast', 'Kept as', 10000).then(() => true).catch(() => false);
  check('a copy is kept, and said', kept);
  const copy = await until(
    async () => (await listing()).find((f) => f.name === 'Harbour (without details).jpg'),
    (f) => !!f,
  );
  check('named after the photograph, made from it', copy?.madeFrom === harbour.hash, JSON.stringify(copy && [copy.name, copy.madeFrom]));
  check('and chosen', !!copy && (await until(() => app.exists(`.file-pane[data-file="${copy.hash}"]`), (x) => x)));
  const plain = copy ? bytesOf(copy.hash) : Buffer.alloc(0);
  check('the copy is a JPEG', plain.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])), plain.subarray(0, 4).toString('hex'));
  check('that says nothing of where, when or with what it was taken', saysOf(plain).length === 0, saysOf(plain).join(', '));
  check('and has one picture, not the second after its end', plain.indexOf(Buffer.from([0xff, 0xd8]), 2) === -1);
  check('while the photograph still says it all', saysOf(bytesOf(harbour.hash)).length === SAID.length);
  await app.screenshot('without-details-2-copy');

  // On the copy, which says nothing: no copy, and that is said.
  await app.click('.file-pane [data-action="without-details"]');
  const nothing = await app.waitForText('.toaster .toast', 'says nothing of itself', 10000).then(() => true).catch(() => false);
  check('Without its details on the copy says there is nothing to take out', nothing);
  check('and makes no copy', (await listing()).filter((f) => f.name.includes('without details')).length === 1);

  // ---- an image snippet ----
  await app.keys(['Control', '3']);
  await app.waitFor('[data-notebook]', 8000);
  await app.execAsync(`await window.__glaukopisNotebook.addFiles(arguments[0]);`, [join(desk, 'Quay.jpg')]);
  const snippets = () => app.exec(`return (window.__glaukopisNotebook?.read()?.snippets ?? []).filter((s) => s.kind === 'image')`);
  const [quay] = await until(snippets, (s) => s.length === 1);
  check('the photograph is an image snippet', !!quay?.image, JSON.stringify(quay?.image));
  // The page opens as its surface: in its list, the snippet chosen is shown at the right (record 0176).
  await app.waitFor('[data-shown-as-choice]', 5000);
  await app.click('[data-shown-as-choice] [role="radio"][aria-label="List"]');
  await app.waitFor(`${ROWS}[data-note="${quay.id}"]`, 5000);
  const before = quay?.image?.hash;
  check('whose file says it all', !!before && saysOf(bytesOf(before)).length === SAID.length);
  await app.click(`${ROWS}[data-note="${quay.id}"]`);
  await app.waitFor('[data-snippet-image] [data-without-details]', 5000);
  check('under its picture is Without its details', (await app.text('[data-snippet-image] [data-without-details]')).includes('Without its details'));
  await app.click('[data-snippet-image] [data-without-details]');
  const shown = await app.waitForText('.toaster .toast', 'The snippet shows', 10000).then(() => true).catch(() => false);
  check('the snippet shows the copy, and says so', shown);
  const [after] = await until(snippets, (s) => s[0]?.image?.hash && s[0].image.hash !== before);
  check(
    'its image is the copy, named for it',
    after?.image?.hash !== before && after?.image?.name === 'Quay (without details).jpg',
    JSON.stringify(after?.image),
  );
  check('which says nothing of itself', !!after?.image && saysOf(bytesOf(after.image.hash)).length === 0, after?.image && saysOf(bytesOf(after.image.hash)).join(', '));
  check('the picture shown is the copy', await until(() => app.exists(`[data-snippet-image="${after?.image?.hash}"]`), (x) => x));
  check('and the old file is kept as it was', saysOf(bytesOf(before)).length === SAID.length);
  await app.screenshot('without-details-3-snippet');
  await app.click(`${ROWS}[data-note="${quay.id}"]`);
  await app.keys(['Control', 'z']);
  const [undone] = await until(snippets, (s) => s[0]?.image?.hash === before);
  check('Ctrl+Z shows the photograph again', undone?.image?.hash === before, JSON.stringify(undone?.image));

  // ---- an anonymized document, and one not ----
  const out = mkdtempSync(join(tmpdir(), 'glaukopis-e2e-without-details-out-'));
  const exportWord = (anonymous, name) =>
    app.execAsync(
      `const invoke = window.__TAURI_INTERNALS__.invoke;
       const format = await invoke('templates_come_to', { id: 'plain' });
       format.title = { ...format.title, anonymous: arguments[1] };
       const t = (text) => ({ kind: 'text', text, marks: {} });
       const document = {
         title: [t('The harbour')], authors: [], keywords: [], references: [],
         sections: [{ level: 1, heading: [t('Seen')], element: null, blocks: [
           { kind: 'paragraph', content: [t('The quay at dawn.')] },
           { kind: 'figure', file: arguments[0], extension: 'jpg', name: 'Harbour.jpg',
             caption: [t('The harbour')], alt: '', width: 50, numbered: true },
         ] }],
       };
       const request = { document, style: 'chicago-author-date', format, key: 'without-details' };
       return await invoke('document_export', { request, target: 'docx', path: arguments[2], options: {} });`,
      harbour.hash,
      anonymous,
      join(out, name),
    );
  /** The pictures a document for Word holds, joined. */
  const media = (name) => {
    const path = join(out, name);
    const listed = execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' }).split('\n').filter((n) => n.startsWith('word/media/'));
    return { count: listed.length, bytes: Buffer.concat(listed.map((n) => execFileSync('unzip', ['-p', path, n]))) };
  };
  await exportWord(true, 'anonymous.docx');
  const anonymous = media('anonymous.docx');
  check('an anonymized document for Word holds the photograph', anonymous.count === 1, String(anonymous.count));
  check('without what it says of itself', saysOf(anonymous.bytes).length === 0, saysOf(anonymous.bytes).join(', '));
  await exportWord(false, 'named.docx');
  const named = media('named.docx');
  check('one not anonymized holds it as it is', named.count === 1 && saysOf(named.bytes).length === SAID.length, saysOf(named.bytes).join(', '));
  check('and the photograph in Files is untouched', saysOf(bytesOf(harbour.hash)).length === SAID.length);
  rmSync(out, { recursive: true, force: true });

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' ‖ '));
} catch (error) {
  console.error(error);
  check('the script ran to its end', false, String(error.message ?? error));
  await app.screenshot('without-details-failure').catch(() => {});
} finally {
  await app.close();
  rmSync(desk, { recursive: true, force: true });
  rmSync(dataDir, { recursive: true, force: true });
  rmSync(`${dataDir}-config`, { recursive: true, force: true });
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
