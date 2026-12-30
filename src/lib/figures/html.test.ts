import { describe, expect, it } from 'vitest';
import { blocksHtml, excerpt } from './html';
import { linemark, pagebreak, paragraph } from '$lib/project/model/text';
import type { Inline, ParagraphBlock } from '$lib/api/text';

const t = (text: string, marks: Record<string, Record<string, unknown>> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});
const br: Inline = { kind: 'break' };
const BR = '<span class="hard-break"><br></span>';

describe('a text as HTML', () => {
  it('draws a stanza: its lines parted, with what is said of each before it, and no numbers, which come where it is shown', () => {
    const html = blocksHtml([
      paragraph([t('Nurse')], 'speaker', { indent: 0, numberings: { L: { from: false } } }),
      paragraph(
        [
          t('If only the Argo'),
          br,
          linemark({ margin: 'ia.', numbers: { L: { number: '7' } } }),
          t('had never flown'),
          br,
          linemark({ indent: 2 }),
          { kind: 'place', numbering: 'P', said: { number: '17a' } },
          t('through the dark'),
        ],
        'line',
      ),
    ]);
    expect(html).toBe(
      '<p data-kind="speaker" data-numberings="{&quot;L&quot;:{&quot;from&quot;:false}}">Nurse</p>' +
        '<p data-kind="line" data-margins>If only the Argo' +
        BR +
        '<span class="line-margin" data-words="ia."></span>' +
        '<span class="linemark" data-margin="ia." data-numbers="{&quot;L&quot;:{&quot;number&quot;:&quot;7&quot;}}"></span>had never flown' +
        BR +
        '<span class="linemark" data-indent="2" style="--indent: 2"></span>' +
        '<span class="place-number" data-numbering="P" data-as="away" data-words="17a"></span>through the dark</p>',
    );
  });

  it('draws breaks, and lists nested by their indent, an item given a number keeping it', () => {
    const html = blocksHtml([
      paragraph([t('one')], 'item'),
      paragraph([linemark({ number: '3' }), t('three')], 'numbered', 1),
      paragraph([t('two')], 'item'),
      pagebreak('column'),
      paragraph([t('again')], 'item'),
      paragraph([t('anew')], 'item', { indent: 0, new: true }),
    ]);
    expect(html).toBe(
      '<ul><li><p data-kind="item" data-sign="•">one</p>' +
        '<ol><li value="3"><p data-kind="numbered" data-indent="1" style="--indent: 1" data-sign="3.">' +
        '<span class="linemark" data-number="3"></span>three</p></li></ol>' +
        '</li><li><p data-kind="item" data-sign="•">two</p></li></ul>' +
        '<div class="pagebreak" data-what="column" data-label="Column break"></div>' +
        '<ul><li><p data-kind="item" data-sign="•">again</p></li></ul>' +
        '<ul><li><p data-kind="item" data-new data-sign="•">anew</p></li></ul>',
    );
  });

  it('says of a paragraph that its last line has nothing in it, which is as high as any', () => {
    const blank = [[], [linemark({ number: '3' })], [t('one'), br]].map((c) => paragraph(c));
    const words = [[t('one')], [br, t('two')]].map((c) => paragraph(c));
    const drawn = (list: ParagraphBlock[]) => blocksHtml(list).match(/ data-blank>/g)?.length ?? 0;
    expect([drawn(blank), drawn(words)]).toEqual([3, 0]);
  });

  it('draws points to tick as points of a list, ticked where they are', () => {
    const html = blocksHtml([
      paragraph([t('open')], 'todo'),
      paragraph([t('ticked')], 'todo', { indent: 0, done: true }),
      paragraph([t('within')], 'todo', { indent: 1 }),
      paragraph([t('a point')], 'item'),
    ]);
    expect(html).toBe(
      '<ul><li><p data-kind="todo" data-box>open</p></li>' +
        '<li><p data-kind="todo" data-done data-box>ticked</p>' +
        '<ul><li><p data-kind="todo" data-indent="1" style="--indent: 1" data-box>within</p></li></ul></li>' +
        '<li><p data-kind="item" data-sign="•">a point</p></li></ul>',
    );
  });

  it('gives each point of a numbered list its number, counting on from one given by hand', () => {
    const html = blocksHtml([
      paragraph([t('first')], 'numbered'),
      paragraph([t('said of it')], 'text', 1),
      paragraph([linemark({ number: '2' }), t('second')], 'numbered'),
      paragraph([t('third')], 'numbered'),
    ]);
    expect(html.match(/data-sign="\d+\.">(?:<span[^>]*><\/span>)?\w+/g)).toEqual([
      'data-sign="1.">first',
      'data-sign="2."><span class="linemark" data-number="2"></span>second',
      'data-sign="3.">third',
    ]);
  });

  it('draws the ground of words as the editor draws it', () => {
    const root = document.createElement('div');
    root.innerHTML = blocksHtml([
      paragraph([t('Plain '), t('marked', { ground: { value: '#a5d8ff' } })]),
    ]);
    const mark = root.querySelector('mark')!;
    expect(mark.dataset.ground).toBe('#a5d8ff');
    expect(mark.getAttribute('style')).toBe('--ground: #a5d8ff');
    expect(mark.textContent).toBe('marked');
  });

  it('draws a cross-reference among words that are marked as they are', () => {
    const marks = { em: true } as const;
    const html = blocksHtml([
      paragraph([
        { kind: 'text', text: 'see ', marks },
        { kind: 'crossref', target: 'f1', form: 'full', marks },
      ]),
    ]);
    expect(html).toContain(
      '<em>see </em><em><span class="crossref" data-crossref="f1" data-form="full"></span></em>',
    );
  });

  it('draws a citation, a formula and a number at a place among them as they are too', () => {
    const marks = { strong: true } as const;
    const root = document.createElement('div');
    root.innerHTML = blocksHtml([
      paragraph([
        { kind: 'citation', items: [{ id: 'x' }], mode: 'normal', marks },
        { kind: 'math', tex: 'a^2', marks },
        { kind: 'place', numbering: 'V', said: { number: '3:16' }, marks },
      ]),
    ]);
    const bold = [...root.querySelectorAll('strong > span')].map((one) => one.classList[0]);
    expect(bold).toEqual(['citation', 'math', 'place-number']);
  });

  it('draws words that are made a target as one, though some of them are in italics', () => {
    const target = { id: 'wrath' };
    const root = document.createElement('div');
    root.innerHTML = blocksHtml([
      paragraph([t('Sing '), t('the ', { target }), t('wrath', { em: {}, target })]),
    ]);
    const drawn = [...root.querySelectorAll<HTMLElement>('.crossref-target')];
    expect(drawn.map((one) => [one.dataset.target, one.innerHTML])).toEqual([
      ['wrath', 'the <em>wrath</em>'],
    ]);
  });

  it('draws the words of one kind that stand together as one, whatever else is said of some of them', () => {
    const [kind, target] = [{ name: 'mention', lang: '' }, { id: 'w' }];
    const html = blocksHtml([
      paragraph([
        t('of ', { kind }),
        t('the', { kind, em: {} }),
        t(' sea', { kind, target }),
        t(' and'),
        t(' land', { kind: { name: 'term', lang: '' } }),
      ]),
    ]);
    const span = (name: string, words: string) =>
      `<span class="kind" data-kind="${name}">${words}</span>`;
    expect(html).toBe(
      `<p>${span('mention', 'of <em>the</em>')}<span class="crossref-target" data-target="w">` +
        `${span('mention', ' sea')}</span> and${span('term', ' land')}</p>`,
    );
  });

  it('cuts a text at a block, a break taking no room', () => {
    const { blocks, cut } = excerpt([pagebreak(), paragraph([t('a'.repeat(50))])], 60);
    expect(blocks).toHaveLength(2);
    expect(cut).toBe(false);
  });
});
