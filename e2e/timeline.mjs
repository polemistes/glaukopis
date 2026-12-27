// Timelines: elements say when they are, with dates or relative to one
// another; the map is seen as a timeline, with a lane for each city, the
// relative placement solved into its window, and a contradiction told. An
// element that says nothing of its time, under one that does, is listed
// within that one's span.

import { App, sleep } from './harness.mjs';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok });
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
}

const app = await App.launch({ width: 1360, height: 900 });
try {
  await app.installErrorHook();
  await app.waitForText('h2', 'Welcome to Glaukopis');
  await app.beginProject();
  await app.waitFor('dialog input');
  await app.type('dialog input', 'Cities');
  await app.clickText('dialog footer button', 'Create');
  // A new document opens as text: the diagram is turned to.
  await app.waitFor('.text-view .section', 8000);
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 8000);
  await sleep(400);

  const add = async (where, name) => {
    // A new element under the one selected, or after it: the keys of the tree.
    await app.keys(where === 'under' ? ['Alt', 'Shift', 'Enter'] : ['Alt', 'Enter']);
    await app.waitFor('.diagram .node.renaming .prose', 3000);
    await sleep(120);
    await app.keys(name);
    await app.press('Enter');
    await app.waitGone('.diagram .node.renaming', 3000);
    await sleep(80);
  };
  // Athens with two events, Sparta with one.
  await app.click('.diagram .node.root');
  await add('under', 'Athens');
  await add('under', 'The plague');
  await add('after', 'The Sicilian expedition');
  // And one under the expedition that says nothing of its time: shown, when asked for, in a box under the expedition.
  await add('under', 'Nicias');
  await app.click(await app.findByText('.diagram .node', 'Athens'));
  await add('after', 'Sparta');
  await add('under', 'The peace of Nicias');
  // And one under Sparta that says nothing of its time: shown only when asked for, at the foot of Sparta's lane.
  await add('after', 'The ephors');
  // And a branch that says nothing of its time.
  await app.click(await app.findByText('.diagram .node', 'Sparta'));
  await add('after', 'Sources');
  await add('under', 'Thucydides');

  /** Says when an element is, through its dialog. */
  const say = async (name, fill) => {
    await app.rightClick(await app.findByText('.diagram .node', name));
    await app.waitFor('.menu');
    await sleep(150);
    await app.exec(
      `Array.from(document.querySelectorAll('.menu [role^="menuitem"]')).find((m) => /time stamp…/i.test(m.textContent)).click()`,
    );
    await app.waitForText('dialog[open] h2', 'Time stamp', 3000);
    await sleep(200);
    await fill();
    await app.clickText('dialog[open] footer button', 'Save');
    await app.waitGone('dialog[open]', 3000);
    await sleep(200);
  };
  const timeField = () =>
    app.exec(`return document.querySelector('dialog[open] .end input:not([type="checkbox"])')`);
  const marginField = () =>
    app.exec(
      `return document.querySelectorAll('dialog[open] .end input:not([type="checkbox"])')[1]`,
    );
  /** Chooses in the nth select of the dialog the option with this label. */
  const choose = (index, label) =>
    app.exec(
      `const s = document.querySelectorAll('dialog[open] .end select')[arguments[0]];
       const o = Array.from(s.options).find((o) => o.textContent.trim() === arguments[1]);
       s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true }));`,
      index,
      label,
    );

  await say('The plague', async () => {
    const field = await timeField();
    await app.click(field['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('430 BC');
  });
  await say('The peace of Nicias', async () => {
    const field = await timeField();
    await app.click(field['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('421 BC');
    // Give or take two years, drawn fading away both ways.
    const margin = await marginField();
    await app.click(margin['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('2 years');
  });
  // The expedition: after the peace, as a relative placement.
  await say('The Sicilian expedition', async () => {
    await choose(0, 'After an element');
    await sleep(150);
    await choose(1, 'The peace of Nicias');
  });
  // Sparta over a span: the span of its lane.
  await say('Sparta', async () => {
    await app.clickText('dialog[open] .segmented button', 'Over a span');
    await sleep(150);
    const field = await timeField();
    await app.click(field['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('431 BC');
    const to = await app.exec(
      `return document.querySelectorAll('dialog[open] .end')[1].querySelector('input:not([type="checkbox"])')`,
    );
    await app.click(to['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('404 BC');
  });
  check(
    'the Timeline view appears once something says when it is',
    await app.exec(
      `return !!document.querySelector('[data-bar] [data-view="timeline"]')`,
    ),
  );

  // --- The map as a timeline ---
  await app.view('timeline');
  await app.waitFor('.timeline .lane', 5000);
  await sleep(500);
  const laneNames = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane-name')).map((l) => l.textContent.trim())`,
  );
  check('each city is a lane', laneNames.join('|') === 'Athens|Sparta', laneNames.join('|'));
  check('a branch in which nothing says when it is, is no lane', !laneNames.includes('Sources'));
  const fades = await app.exec(`return document.querySelectorAll('.timeline .fade').length`);
  check(
    'a margin either side of a time is drawn fading away both ways',
    fades === 2,
    String(fades),
  );
  const events = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane')).map((l) => Array.from(l.querySelectorAll('.label')).map((e) => e.textContent.trim()).join(', '))`,
  );
  check(
    'the events stand in the lanes of their cities',
    events[0] === 'The plague, The Sicilian expedition' && events[1] === 'The peace of Nicias',
    events.join(' / '),
  );
  const floating = await app.exec(
    `return document.querySelectorAll('.timeline .event.floating').length + ':' + document.querySelectorAll('.timeline .window').length`,
  );
  check('the relative placement is drawn floating, with its window', floating === '1:1', floating);
  const order = await app.exec(
    `const left = (name) => { const l = Array.from(document.querySelectorAll('.timeline .label')).find((e) => e.textContent.trim() === name); return parseFloat(l.style.left); };
     return [left('The plague'), left('The peace of Nicias'), left('The Sicilian expedition')]`,
  );
  check(
    'and after the peace, which is after the plague',
    order[0] < order[1] && order[1] < order[2],
    order.join(' < '),
  );
  const ticks = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .tick span')).map((t) => t.textContent)`,
  );
  check(
    'the axis counts years BC',
    ticks.some((t) => /\d+ BC/.test(t)),
    ticks.join(' '),
  );
  // The ephors say nothing of their time: until the elements without a time are asked for, they are not on the timeline.
  check(
    'an element without a time is not on the timeline until asked for',
    !(await app.exists('.timeline .waiting')) && !(await app.exists('.timeline .without')),
  );
  await app.screenshot('timeline-1-cities');

  // --- A double click opens "When it is"; the text is reached from the menu ---
  // The first point drawn is the plague, the earliest of Athens.
  await app.doubleClick('.timeline .event.point');
  await app.waitForText('dialog[open] h2', 'Time stamp', 3000);
  check('a double click on an element opens Time stamp', await app.exists('dialog[open]'));
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await sleep(200);

  // --- With moving allowed, a written time is dragged along the axis ---
  const leftOf = (name) =>
    app.exec(
      `const l = Array.from(document.querySelectorAll('.timeline .label')).find((e) => e.textContent.trim() === arguments[0]); return l ? parseFloat(l.style.left) : null`,
      name,
    );
  const before = await leftOf('The plague');
  await app.drag('.timeline .event.point', { dx: 140, dy: 0 });
  await sleep(300);
  check(
    'an element is not moved while moving is off',
    (await leftOf('The plague')) === before,
    `${before} -> ${await leftOf('The plague')}`,
  );
  await app.click('.timeline button[aria-label="Move by dragging"]');
  await sleep(150);
  await app.drag('.timeline .event.point', { dx: 140, dy: 0 });
  await sleep(400);
  const after = await leftOf('The plague');
  check(
    'with moving on, a dragged element is written at a later year',
    after > before + 100,
    `${before} -> ${after}`,
  );
  await app.screenshot('timeline-1b-moved');

  // --- Elements without a time stand in their lanes, and one is dragged along its lane ---
  await app.click('.timeline button[aria-label="Elements without a time"]');
  await app.waitFor('.timeline .waiting', 3000);
  const listed = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .waiting')).map((b) => b.textContent.trim())`,
  );
  const lanesWaiting = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane-name')).map((l) => l.textContent.trim())`,
  );
  check(
    'the elements without a time stand in their lanes, the lane of the sources among them',
    listed.includes('Thucydides') && lanesWaiting.includes('Sources'),
    `${lanesWaiting.join('|')} :: ${listed.join('|')}`,
  );
  // The name of a lane with nothing but such elements stands at its head, as the others, and not over the lane under it.
  const heights = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane-name')).map((l) => Math.round(l.getBoundingClientRect().height))`,
  );
  check('the names of all lanes are a line high', heights.every((h) => h === 28), heights.join(', '));
  // The ephors stand as a card in a box at the foot of Sparta's lane, where they are in the map; not placed in time.
  const boxed = await app.exec(
    `const chip = Array.from(document.querySelectorAll('.timeline .waiting')).find((b) => b.textContent.trim() === 'The ephors');
     if (!chip) return 'no chip';
     const lane = chip.closest('.lane');
     const box = lane.querySelector('.without');
     if (!box) return 'no box';
     const a = chip.getBoundingClientRect(); const b = box.getBoundingClientRect();
     const inside = a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
     return inside + ':' + lane.querySelector('.lane-name').textContent.trim();`,
  );
  check(
    'an element without a time stands as a card in a box in its lane',
    boxed === 'true:Sparta',
    boxed,
  );
  // One under a placed element stands in a box under that element's row, from its left edge.
  const underBox = await app.exec(
    `const chip = Array.from(document.querySelectorAll('.timeline .waiting')).find((b) => b.textContent.trim() === 'Nicias');
     if (!chip) return 'no chip';
     const lane = chip.closest('.lane');
     const label = Array.from(lane.querySelectorAll('.label')).find((l) => l.textContent.trim() === 'The Sicilian expedition');
     const lr = label && label.getBoundingClientRect();
     const event = label && Array.from(lane.querySelectorAll('.event')).find((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.top - lr.top) < 12 && r.left <= lr.left + 1 && r.right >= lr.left - 8; });
     if (!event) return 'no event';
     const boxes = Array.from(lane.querySelectorAll('.without'));
     const box = boxes.find((b) => { const r = b.getBoundingClientRect(); const c = chip.getBoundingClientRect(); return c.left >= r.left - 1 && c.right <= r.right + 1 && c.top >= r.top - 1 && c.bottom <= r.bottom + 1; });
     if (!box) return 'no box';
     const e = event.getBoundingClientRect(); const b = box.getBoundingClientRect();
     return (Math.abs(b.left - e.left) < 6) + ':' + (b.top >= e.bottom - 2) + ':' + lane.querySelector('.lane-name').textContent.trim();`,
  );
  check(
    "one under a placed element stands in a box under that element's row, from its left edge",
    underBox === 'true:true:Athens',
    underBox,
  );
  // Pressed, it says when it is in words; and the dialog can be dragged aside by its header.
  await app.click(await app.findByText('.timeline .waiting', 'The ephors'));
  await app.waitForText('dialog[open] h2', 'Time stamp', 3000);
  check('pressing a card opens Time stamp', await app.exists('dialog[open]'));
  const dialogBefore = await app.exec(
    `return document.querySelector('dialog[open]').getBoundingClientRect().left`,
  );
  await app.drag('dialog[open] header h2', { dx: 120, dy: 40 });
  await sleep(200);
  const dialogAfter = await app.exec(
    `return document.querySelector('dialog[open]').getBoundingClientRect().left`,
  );
  check(
    'the dialog is dragged aside by its header',
    dialogAfter > dialogBefore + 100,
    `${dialogBefore} -> ${dialogAfter}`,
  );
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await sleep(200);
  const thucydides = await app.findByText('.timeline .waiting', 'Thucydides');
  const target = await app.exec(
    `const b = Array.from(document.querySelectorAll('.timeline .waiting')).find((x) => x.textContent.trim() === 'Thucydides').getBoundingClientRect();
     const l = document.querySelector('.timeline .lanes').getBoundingClientRect();
     return { dx: Math.round(l.left + 700 - (b.left + b.width / 2)), dy: 0 }`,
  );
  await app.drag(thucydides, target);
  await sleep(500);
  const lanesNow = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane-name')).map((l) => l.textContent.trim())`,
  );
  check(
    'an element dragged along its lane is placed there',
    lanesNow.includes('Sources') && (await leftOf('Thucydides')) !== null,
    lanesNow.join('|'),
  );
  await app.screenshot('timeline-1c-placed');

  // --- Pressed rather than dragged, an element without a time says when it is in words ---
  await app.click(await app.findByText('.timeline .waiting', 'Sources'));
  await app.waitForText('dialog[open] h2', 'Time stamp', 3000);
  check('pressing an element without a time opens Time stamp', await app.exists('dialog[open]'));
  await app.press('Escape');
  await app.waitGone('dialog[open]', 3000);
  await sleep(200);
  check(
    'and nothing is placed by the press',
    !(await app.exec(
      `return Array.from(document.querySelectorAll('.timeline .label')).some((l) => l.textContent.trim() === 'Sources')`,
    )),
  );

  // --- The outline beside the timeline, with folding ---
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitFor('.outline', 3000);
  const outlined = await app.exec(
    `return Array.from(document.querySelectorAll('.outline [data-outline]')).map((b) => b.textContent.trim())`,
  );
  check(
    'the outline stands beside the timeline too',
    outlined.includes('Thucydides') && (await app.exists('.timeline')),
    outlined.join('|'),
  );
  await app.exec(
    `Array.from(document.querySelectorAll('.outline [data-outline]')).find((b) => b.textContent.trim() === 'Sources').querySelector('.chevron').click()`,
  );
  await sleep(200);
  const foldedOutline = await app.exec(
    `return Array.from(document.querySelectorAll('.outline [data-outline]')).map((b) => b.textContent.trim())`,
  );
  check(
    'an entry of the outline folds what is under it',
    foldedOutline.includes('Sources') && !foldedOutline.includes('Thucydides'),
    foldedOutline.join('|'),
  );
  await app.keys(['Control', 'Shift', 'o']);
  await app.waitGone('.outline', 3000);

  // --- The margin of a time is dragged wider ---
  const fadeBefore = await app.exec(
    `return document.querySelector('.timeline .fade.after').getBoundingClientRect().width`,
  );
  await app.drag('.timeline .fade.after .handle.margin.end', { dx: 160, dy: 0 });
  await sleep(400);
  const fadeAfter = await app.exec(
    `return document.querySelector('.timeline .fade.after').getBoundingClientRect().width`,
  );
  check(
    'the margin of a time is dragged wider',
    fadeAfter > fadeBefore + 100,
    `${fadeBefore} -> ${fadeAfter}`,
  );

  // --- The name of a lane folds its elements away ---
  const rowsBefore = await app.exec(
    `return document.querySelectorAll('.timeline .lane .label').length`,
  );
  await app.clickText('.timeline .lane-name', 'Athens');
  await sleep(300);
  const rowsAfter = await app.exec(
    `return document.querySelectorAll('.timeline .lane .label').length`,
  );
  check(
    'pressing the name of a lane folds its elements away',
    rowsAfter < rowsBefore && (await app.exists('.text-view')) === false,
    `${rowsBefore} -> ${rowsAfter}`,
  );
  await app.clickText('.timeline .lane-name', 'Athens');
  await sleep(300);
  check(
    'and opens them again',
    (await app.exec(`return document.querySelectorAll('.timeline .lane .label').length`)) ===
      rowsBefore,
  );
  await app.click('.timeline button[aria-label="Elements without a time"]');
  await app.click('.timeline button[aria-label="Move by dragging"]');
  await sleep(150);

  // --- A contradiction is told ---
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 5000);
  await sleep(300);
  // The plague after the expedition, which is after the peace, and before the peace: nowhere.
  await say('The plague', async () => {
    await choose(0, 'Between two elements');
    await sleep(150);
    await choose(1, 'The Sicilian expedition');
    await choose(2, 'The peace of Nicias');
  });
  await app.view('timeline');
  await app.waitFor('.timeline .lane', 5000);
  await sleep(400);
  check('what cannot be where it says is marked', await app.exists('.timeline .event.trouble'));
  const signed = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .event.trouble')).map((e) => {
       const label = e.nextElementSibling;
       return label.textContent.trim() + (label.getBoundingClientRect().left >= e.querySelector('.warn').getBoundingClientRect().right ? '' : ' (its name is under the sign)');
     }).join('|')`,
  );
  check(
    'its name stands after the sign, and the written time it is told against is not marked',
    !signed.includes('sign') && !signed.includes('peace'),
    signed,
  );
  await app.screenshot('timeline-2-contradiction');

  // --- The lanes can be chosen, and the axis made one of units ---
  await app.click('.timeline button[aria-label="Lanes"]');
  await app.waitForText('dialog[open] h2', 'The timeline', 3000);
  await sleep(200);
  await app.exec(
    `Array.from(document.querySelectorAll('dialog[open] .choices button')).find((b) => b.textContent.trim() === 'One lane').click()`,
  );
  await sleep(200);
  await app.clickText('dialog[open] footer button', 'Done');
  await app.waitGone('dialog[open]', 3000);
  await sleep(300);
  const chosen = await app.exec(
    `return Array.from(document.querySelectorAll('.timeline .lane-name')).map((l) => l.textContent.trim())`,
  );
  check(
    'a lane chosen stands alone, the rest elsewhere',
    chosen[0] === 'Athens' && chosen[1] === 'Elsewhere in the document',
    chosen.join('|'),
  );

  // --- Another axis is shown whole: what is placed is in view ---
  const inView = () =>
    app.exec(
      `const v = document.querySelector('.timeline .scroller').getBoundingClientRect();
       return Array.from(document.querySelectorAll('.timeline .event')).filter((e) => { const r = e.getBoundingClientRect(); return r.right > v.left && r.left < v.right; }).length`,
    );
  const placedInDates = await inView();
  const onAxis = async (axis) => {
    await app.click('.timeline button[aria-label="Lanes"]');
    await app.waitForText('dialog[open] h2', 'The timeline', 3000);
    await sleep(200);
    await app.clickText('dialog[open] .segmented button', axis);
    await sleep(200);
    await app.clickText('dialog[open] footer button', 'Done');
    await app.waitGone('dialog[open]', 3000);
    await sleep(300);
  };
  await onAxis('Units of your own');
  const placedInUnits = await inView();
  await onAxis('Dates');
  check(
    'a timeline of units is shown whole, and so is the one of dates after it',
    placedInUnits > 0 && (await inView()) === placedInDates,
    `${placedInDates}, ${placedInUnits}, ${await inView()}`,
  );

  // --- The end of a span is dragged, though what is after it lies over it ---
  await app.view('diagram');
  await app.waitFor('.diagram .node.root', 5000);
  await sleep(300);
  await say('The peace of Nicias', async () => {
    await app.clickText('dialog[open] .segmented button', 'Over a span');
    await sleep(150);
    const to = await app.exec(
      `return document.querySelectorAll('dialog[open] .end')[1].querySelector('input:not([type="checkbox"])')`,
    );
    await app.click(to['element-6066-11e4-a52e-4f735466cecf']);
    await app.keys('415 BC');
  });
  await app.view('timeline');
  await app.waitFor('.timeline .event.span', 5000);
  await app.click('.timeline button[aria-label="Move by dragging"]');
  await sleep(200);
  const span = () =>
    app.exec(`const e = document.querySelector('.timeline .event.span'); return [parseFloat(e.style.left), parseFloat(e.style.width)]`);
  const wasSpan = await span();
  await app.drag('.timeline .event.span .handle.end', { dx: 60, dy: 0 });
  await sleep(300);
  const isSpan = await span();
  check(
    'the end of a span is dragged by its edge',
    isSpan[0] === wasSpan[0] && isSpan[1] > wasSpan[1] + 40,
    `${wasSpan} -> ${isSpan}`,
  );
  await app.click('.timeline button[aria-label="Move by dragging"]');

  // --- A chronology is added to the map ---
  await app.click('.timeline button[aria-label="Add a chronology to the document"]');
  await app.waitFor('.text-view .section', 5000);
  await sleep(600);
  const chronology = await app.exec(
    `const s = Array.from(document.querySelectorAll('.text-view .section')).find((e) => e.querySelector('.heading')?.textContent.includes('Chronology'));
     return s ? Array.from(s.querySelectorAll('table tr')).map((r) => Array.from(r.querySelectorAll('th, td')).map((c) => c.textContent.trim()).join(' | ')).join(' / ') : ''`,
  );
  check(
    'a chronology is an element with a table of what is placed, in order',
    /^When \| What \/ /.test(chronology) &&
      chronology.indexOf('peace') < chronology.indexOf('expedition'),
    chronology,
  );

  const errors = await app.pageErrors();
  check('no errors in the page', errors.length === 0, errors.join(' | '));
} catch (error) {
  console.error(error);
  await app.screenshot('timeline-failure').catch(() => {});
  checks.push({ name: 'the run completed', ok: false });
} finally {
  await app.close();
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length} of ${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
