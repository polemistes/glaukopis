//! The boxes of one page filled.
//!
//! First what is known before the text: what is left from pages before, and
//! what the page carries because it is the one it is of its element. Then the
//! running text, through its boxes and their columns, where nothing is in its
//! way; and then what it came to on its way down. Where the box for such a
//! thing is in the way of the text, the text is put in again with that in its
//! place, and the box keeps what it carries though the text should now end
//! before it.
//!
//! Text in columns comes in bands: what goes over all of them, and what
//! stands in them, which is brought to one height where something over all
//! comes after it, and at its end where the design says so.

use super::carried::Pages;
use super::flow::{At, Filled, Of, Owed, Rest, Space, State};
use super::paging::{Draft, Even, Holds, Lead, Maker, Measure, Page, PageBox, Piece, Sheet, SheetBox};
use super::reading::{Cargo, Carried, Lane};
use super::settings::{Align, Begins};
use super::sheet::{BoxDesign, Carries, Rect};

/// As high as a box is thought to be where nothing is said of it.
const ANY: f64 = 20_000.0;
/// How many lines shorter than it may be a column is made at most, to end with the others.
const SHORTER: f64 = 2.0;

/// Text that was put into a room, in one column or more.
#[derive(Debug, Default)]
struct Poured {
    pieces: Vec<Piece>,
    next: State,
    /// How far down it goes, from the top of the room; and how much it needs with its notes right under it.
    height: f64,
    needs: f64,
    /// The lines between the columns.
    lines: Vec<Rect>,
}

/// Where text is poured, and what it is to keep to.
#[derive(Debug, Clone, Copy)]
struct Into<'b> {
    room: Rect,
    of: &'b BoxDesign,
    measure: Measure,
    /// What stands in its way.
    away: &'b [Rect],
    goal: Option<(usize, usize)>,
    /// What has no room in it can stand in another.
    pass: bool,
    /// It is no higher than what is in it, whose last line stands at its foot.
    tight: bool,
    /// Its notes stand in a box of their own.
    later: bool,
    /// How many lines stand before it on the page, where they are counted.
    lines: Option<usize>,
}

impl Maker<'_> {
    /// A page from a state on.
    pub(super) fn page(&self, number: usize, from: &State, even: &mut Even) -> Draft {
        let left = self.at_left(number);
        let held = self.is_held(from);
        let on = self.on(from);
        let opens = !held && self.flow.opens(&from.at);
        let pages = self.pages_of(on);
        let nth = if opens { 0 } else { from.nth };
        let sheet = self.sheet(&pages, nth, left);
        let mut page = Page {
            number,
            width: sheet.page.width,
            height: sheet.page.height,
            past: sheet.page.past,
            ground: None,
            design: None,
            on,
            opens,
            from: from.clone(),
            next: from.clone(),
            boxes: Vec::new(),
            looked: [].into(),
        };
        self.look(self.flow.decides(&from.at), from.at.item);
        // What is to begin at the other side leaves this page empty.
        let astray = match from.begins {
            Begins::Right => left,
            Begins::Left => !left && !self.design.single,
            _ => false,
        };
        if astray && !held {
            return Draft { page, sheet, nth };
        }
        page.design = Some(sheet.name.clone());
        page.ground.clone_from(&sheet.page.ground);

        // The text as it begins here, and whether there is any for this page.
        let (owed, beside) = (from.owed.clone(), from.beside);
        let mut text = State { at: from.at, begins: from.begins, owed, beside, ..State::default() };
        let mut flows = true;
        if opens {
            (text.at, text.begins, flows) = self.flow.opened(from.at.item);
            self.look(from.at.item, text.at.item);
        } else if held {
            flows = text.owed.is_some() || text.beside.is_some_and(|at| !self.flow.is_done(&at));
        }

        // What is known to stand here: what is left, and what this page of its element carries.
        let mut loads = from.waits.clone();
        self.add_to(&mut loads, |c| c.of == on && c.on == Some(nth));
        if pages.once_from(nth, is_carrier) {
            // A part may stand anywhere in the element, or come to.
            let all = on.map_or(0..self.flow.read.items.len(), |on| self.flow.rows.under(on));
            self.look(all.start, all.end);
        }
        // What the text came to before its place was reached, and had to be put on the page at once.
        let mut claims: Vec<usize> = Vec::new();
        // The box for the notes, and how high it has come to be where the text gives room for it.
        let for_notes = sheet.boxes.iter().position(|b| b.of.carries == Carries::Notes);
        let mut high = 0.0;
        let (mut boxes, mut left_over, mut next, mut came);
        let start = even.clone();
        loop {
            let with_claims: Vec<Rest> = loads.iter().cloned().chain(claims.iter().map(|&n| Rest::start(n))).collect();
            (boxes, left_over) = self.boxes(&sheet, &with_claims, &pages, nth);
            if let Some(n) = for_notes {
                boxes[n].room = sheet.boxes[n].of.place(&sheet.page, sheet.left, Some(high));
            }
            *even = start.clone();
            next = self.running(&sheet, &mut boxes, &text, (flows, for_notes.is_some(), high > 0.0), even);
            if let Some((n, owed)) = for_notes.and_then(|n| Some((n, next.owed.take()?))) {
                (boxes[n], next.owed) = self.notes_in(&sheet, &sheet.boxes[n], &owed);
                // The more room they take the fewer there are: as high as they came to be is enough.
                let needs = boxes[n].room.height;
                if sheet.boxes[n].of.away.is_some() && needs > high + 0.5 {
                    high = needs;
                    continue;
                }
            }
            came = if flows && !held { self.came_to(from, &next.at) } else { Vec::new() };
            came.retain(|n| !claims.contains(n) && !from.ahead.contains(n));
            // One that takes room from the text is put in its place, and the text again about it.
            let takes = |item: usize| {
                let cargo = self.cargo(item);
                cargo.is_some_and(|c| sheet.boxes.iter().any(|b| b.of.away.is_some() && carries(&b.of, c)))
            };
            match came.iter().position(|&n| takes(n)) {
                Some(n) => claims.push(came[n]),
                None => break,
            }
        }
        if !came.is_empty() {
            let come = claims.iter().chain(&came).map(|&n| Rest::start(n));
            let all: Vec<Rest> = loads.iter().cloned().chain(come).collect();
            let text: Vec<PageBox> = boxes;
            (boxes, left_over) = self.boxes(&sheet, &all, &pages, nth);
            for (n, (there, with)) in boxes.iter_mut().zip(text).enumerate() {
                if matches!(with.holds, Holds::Text(_)) || Some(n) == for_notes {
                    *there = with;
                }
            }
        }
        let passed = |n: &usize| *n < next.at.item;
        page.boxes = boxes;
        page.next = State {
            waits: left_over,
            ahead: from.ahead.iter().chain(&claims).copied().filter(|n| !passed(n)).collect(),
            pace: from.pace.clone(),
            ..next
        };
        if self.flow.is_done(&page.next.at) || self.flow.opens(&page.next.at) {
            // What was to stand on later pages of the element, which the text does not come to.
            self.add_to(&mut page.next.waits, |c| c.of == on && c.on.is_some_and(|page| page > nth));
        }
        page.next.nth = self.nth_after(on, nth, &page.next);
        Draft { page, sheet, nth }
    }

    /// Adds what is carried by boxes, of which this is said, to what is to stand in them.
    fn add_to(&self, loads: &mut Vec<Rest>, which: impl Fn(&Carried) -> bool) {
        let carried = self.flow.read.carried.iter().enumerate().filter(|(_, c)| which(c));
        for item in carried.filter_map(|(n, _)| self.flow.rows.carried(n)) {
            if loads.iter().all(|rest| rest.at.item != item) {
                loads.push(Rest::start(item));
            }
        }
    }

    /// What a thing that a box carries is.
    fn cargo(&self, item: usize) -> Option<&Cargo> {
        match self.flow.read.items.get(item)?.lane {
            Lane::Box(n) => Some(&self.flow.read.carried.get(n)?.cargo),
            _ => None,
        }
    }

    /// What is carried by a box where the text comes to it, of what stands
    /// between two places: each by its first thing.
    fn came_to(&self, from: &State, to: &At) -> Vec<usize> {
        let carried = &self.flow.read.carried;
        let begins = (0..carried.len()).filter(|&n| carried[n].on.is_none()).filter_map(|n| self.flow.rows.carried(n));
        // What stands before all text is come to with the first of it.
        let first = self.flow.rows.before(from.at.item).map_or(0, |_| from.at.item);
        begins.filter(|&n| first <= n && n < to.item).collect()
    }

    /// The boxes of a page, those filled for which something is there; and
    /// what had no room and goes on after it. A box for which nothing is
    /// there is left out, but where it stands for itself.
    fn boxes(&self, sheet: &Sheet, loads: &[Rest], pages: &Pages, nth: usize) -> (Vec<PageBox>, Vec<Rest>) {
        let mut loads = loads.to_vec();
        let mut after = Vec::new();
        let mut out = Vec::new();
        for there in &sheet.boxes {
            let of = &there.of;
            let empty = |high: Option<f64>, holds: Holds| PageBox {
                name: there.name.clone(),
                room: of.place(&sheet.page, sheet.left, high),
                look: there.look.clone(),
                holds,
                lines: Vec::new(),
                over: false,
            };
            out.push(match (&of.carries, &there.words) {
                (Carries::Text, _) => empty(None, Holds::Text(Vec::new())),
                _ if there.is_beside() => empty(None, Holds::Beside(Vec::new())),
                (_, Some(words)) => empty(Some(words.height() + 2.0 * of.within()), Holds::Words(words.clone())),
                (Carries::Nothing, _) => empty(None, Holds::Nothing),
                _ => {
                    let mut mine = Vec::new();
                    // Of pictures one stands in a box, of parts as many as have room.
                    loads.retain(|rest| {
                        let full = of.carries == Carries::Picture && !mine.is_empty();
                        let cargo = self.flow.left_of(rest).and_then(|item| self.cargo(item));
                        let takes = !full && cargo.is_some_and(|cargo| carries(of, cargo));
                        if takes {
                            mine.push(rest.clone());
                        }
                        !takes
                    });
                    if mine.is_empty() {
                        empty(Some(0.0), Holds::Carried(Vec::new()))
                    } else {
                        let names = self.flow.left_of(&mine[0]).and_then(|item| self.cargo(item));
                        let later = names.is_some_and(|cargo| pages.later(nth, |b| carries(b, cargo)));
                        let (filled, rest) = self.carried(sheet, there, &mine, later);
                        after.extend(rest);
                        filled
                    }
                }
            });
        }
        // What has no box here goes on to a page that has one.
        after.extend(loads);
        (out, after)
    }

    /// A box with what it carries. Where there is too little room, the rest
    /// goes on in a box after it; and where there will be none, it stands in
    /// this all the same, past its end, and the box says so.
    fn carried(&self, sheet: &Sheet, there: &SheetBox, loads: &[Rest], later: bool) -> (PageBox, Vec<Rest>) {
        let of = &there.of;
        let within = of.within();
        let room = of.place(&sheet.page, sheet.left, None).grown(-within);
        let put = |room: &Rect| {
            let mut pieces: Vec<Piece> = Vec::new();
            let mut lines = Vec::new();
            let mut rest = Vec::new();
            let mut down = 0.0;
            for (n, load) in loads.iter().enumerate() {
                let Some(item) = self.flow.left_of(load) else { continue };
                let apart = match pieces.last().and_then(|p| p.filled.last) {
                    Some(last) => self.flow.between(Of::Item(last), Of::Item(item)).max(self.text.line / 2.0),
                    None => 0.0,
                };
                let left = Rect { y: room.y + down + apart, height: room.height - down - apart, ..*room };
                if n > 0 && left.height < self.text.line {
                    rest.extend(loads[n..].iter().cloned());
                    break;
                }
                let poured = match self.cargo(item) {
                    Some(Cargo::Picture) => {
                        let filled = self.flow.picture(item, left.width, of.is_high().then_some(left.height), of.fit);
                        let (next, height) = (filled.next.clone(), filled.height);
                        self.look(item, filled.seen);
                        let space = Space { width: left.width, height, ..Space::default() };
                        let pieces = vec![Piece { x: left.x, y: left.y, space, filled }];
                        Poured { pieces, next, height, needs: height, lines: Vec::new() }
                    }
                    _ => {
                        let measure = Measure::of(self.flow.look(Of::Item(item)));
                        let into = Into {
                            room: left,
                            of,
                            measure,
                            away: &[],
                            goal: None,
                            pass: n > 0,
                            tight: false,
                            later: false,
                            lines: None,
                        };
                        let state = load.state();
                        let usual = self.poured(sheet, &into, state.clone(), &mut Even::default());
                        // Its notes stand right under it, and not at the foot of the box.
                        let tight = Rect { height: usual.needs + 0.5, ..left };
                        let tight = (usual.needs < usual.height - 0.01).then(|| {
                            self.poured(sheet, &Into { room: tight, tight: true, ..into }, state, &mut Even::default())
                        });
                        match tight {
                            Some(tight) if tight.next == usual.next => tight,
                            _ => usual,
                        }
                    }
                };
                down += apart + poured.height;
                lines.extend(poured.lines);
                pieces.extend(poured.pieces);
                let left = poured.next.rest();
                if self.flow.left_of(&left).is_some() {
                    rest.push(left);
                    rest.extend(loads[n + 1..].iter().cloned());
                    break;
                }
            }
            (pieces, lines, rest, down)
        };
        let high = Rect { height: if of.is_high() { room.height } else { ANY }, ..room };
        let (mut pieces, mut lines, mut rest, mut down) = put(&high);
        let over = !rest.is_empty() && !later;
        if over {
            (pieces, lines, rest, down) = put(&Rect { height: ANY, ..room });
        }
        let whole = of.place(&sheet.page, sheet.left, Some(down + 2.0 * within));
        // Where it stands in the room that is over, and where the box came to stand by its height.
        let by = part_of(of.stands);
        let by = whole.y + within - room.y + (whole.height - 2.0 * within - down).max(0.0) * by;
        pieces.iter_mut().for_each(|piece| piece.y += by);
        lines.iter_mut().for_each(|line| line.y += by);
        let (name, look) = (there.name.clone(), there.look.clone());
        (PageBox { name, room: whole, look, holds: Holds::Carried(pieces), lines, over }, rest)
    }

    /// The box for the notes with as many of them as have room, and the rest.
    fn notes_in(&self, sheet: &Sheet, there: &SheetBox, owed: &Owed) -> (PageBox, Option<Owed>) {
        let of = &there.of;
        let within = of.within();
        let room = of.place(&sheet.page, sheet.left, None).grown(-within);
        let first = owed.notes[0];
        let measure = Measure::of(self.flow.look(Of::Note { item: first.item, nth: first.nth }));
        let into =
            Into { room, of, measure, away: &[], goal: None, pass: false, tight: false, later: false, lines: None };
        let space = self.space(sheet, &room, &into);
        let (filled, rest) = self.flow.notes_alone(owed, &space);
        let room = of.place(&sheet.page, sheet.left, Some(filled.height + 2.0 * within));
        let within = room.grown(-within);
        let y = within.y + part_of(of.stands) * (within.height - filled.height).max(0.0);
        let holds = Holds::Carried(vec![Piece { x: within.x, y, space, filled }]);
        let (name, look) = (there.name.clone(), there.look.clone());
        (PageBox { name, room, look, holds, lines: Vec::new(), over: false }, rest)
    }

    /// The running text put into the boxes for it, where it goes on here:
    /// its notes at its foot, or left for a box of their own, which may take
    /// room from it. Gives back the state it ends in.
    fn running(
        &self,
        sheet: &Sheet,
        boxes: &mut [PageBox],
        from: &State,
        (flows, later, noted): (bool, bool, bool),
        even: &mut Even,
    ) -> State {
        let there = |of: &SheetBox, b: &PageBox| match &of.of.carries {
            Carries::Notes => noted,
            _ => !matches!(&b.holds, Holds::Carried(pieces) if pieces.is_empty()),
        };
        let away: Vec<Rect> = sheet
            .boxes
            .iter()
            .zip(boxes.iter())
            .filter(|(of, b)| there(of, b))
            .filter_map(|(of, b)| Some(b.room.grown(of.of.away?)))
            .collect();
        let mut state = from.clone();
        let mut first = true;
        let asides = &self.flow.read.asides;
        let counted = asides.notes || asides.lines.is_some();
        let mut lines_before = 0;
        for (there, with) in sheet.boxes.iter().zip(boxes) {
            if there.of.carries != Carries::Text || !flows || (!first && self.ends(&state)) {
                continue;
            }
            let room = with.room.grown(-there.of.within());
            let of = &there.of;
            let lines = counted.then_some(lines_before);
            let pass = !first;
            let into = Into { room, of, measure: self.text, away: &away, goal: None, pass, tight: false, later, lines };
            if !first {
                // Boxes of their own are not brought to one height.
                even.lead = None;
            }
            let mut poured = self.poured(sheet, &into, state, even);
            // Where the text ends in it, it may stand in the middle of what it has, or at its foot.
            if self.ends(&poured.next) && poured.needs <= poured.height {
                let over = part_of(there.of.stands) * (room.height - poured.height).max(0.0);
                poured.pieces.iter_mut().for_each(|piece| piece.y += over);
                poured.lines.iter_mut().for_each(|line| line.y += over);
            }
            lines_before += poured.pieces.iter().map(|p| p.filled.lines).sum::<usize>();
            (state, with.holds, with.lines) = (poured.next, Holds::Text(poured.pieces), poured.lines);
            first = false;
        }
        state
    }

    /// The other of two texts in a box of its own, up to where it is to come.
    pub(super) fn beside(
        &self,
        sheet: &Sheet,
        there: &SheetBox,
        rest: &Rest,
        goal: Option<(usize, usize)>,
        last: bool,
    ) -> (PageBox, Rest) {
        let of = &there.of;
        let whole = of.place(&sheet.page, sheet.left, None);
        let room = whole.grown(-of.within());
        let measure = self.flow.left_of(rest).map_or(self.text, |item| Measure::of(self.flow.look(Of::Item(item))));
        let put = |room: Rect| {
            let into =
                Into { room, of, measure, away: &[], goal, pass: false, tight: false, later: false, lines: None };
            self.poured(sheet, &into, rest.state(), &mut Even::default())
        };
        let mut poured = put(room);
        let over = last && self.flow.left_of(&poured.next.rest()).is_some();
        if over {
            poured = put(Rect { height: ANY, ..room });
        }
        let holds = Holds::Beside(poured.pieces);
        let (name, look) = (there.name.clone(), there.look.clone());
        (PageBox { name, room: whole, look, holds, lines: poured.lines, over }, poured.next.rest())
    }

    /// Nothing more of the text stands on the page where it has come to this.
    fn ends(&self, state: &State) -> bool {
        state.begins >= Begins::Page || self.flow.is_done(&state.at)
    }

    /// A room for lines, with the lines of the page's grid in it.
    fn space(&self, sheet: &Sheet, room: &Rect, into: &Into) -> Space {
        let Measure { first, deep, line } = into.measure;
        let line = sheet.page.grid.unwrap_or(line).max(1.0);
        // The first line of the grid is where the first line of the text stands.
        let grid = sheet.page.grid.map(|step| {
            let from = sheet.page.top + self.text.first - room.y;
            (from + ((first - from) / step - 0.001).ceil() * step, step)
        });
        let first = grid.map_or(first, |g| g.0);
        let full = first + ((room.height - deep - first + 0.01) / line).floor().max(0.0) * line;
        Space {
            width: room.width.max(1.0),
            height: room.height,
            limit: room.height,
            grid,
            gap: into.of.gap,
            line,
            foot: if into.tight { room.height - deep } else { full },
            deep,
            goal: into.goal,
            pass: into.pass,
            later: into.later,
            lines: into.lines,
            ..Space::default()
        }
    }

    /// Fills a column, and remembers what was looked at.
    fn fill(&self, from: &State, space: &Space) -> Filled {
        let filled = self.flow.fill(from, space, &self.notes);
        for at in [Some(&from.at), from.beside.as_ref()].into_iter().flatten().filter(|at| !self.flow.is_done(at)) {
            self.look(self.flow.decides(at), filled.seen.max(at.item));
        }
        if let Some(owed) = &from.owed {
            owed.notes.iter().for_each(|n| self.look(n.item, n.item));
        }
        filled
    }

    /// Fills a column that may go to the foot of its room, as high as those
    /// before it where the text goes on from one to another.
    fn column(&self, from: &State, space: &Space, even: &mut Even) -> (Space, Filled) {
        let line = self.text.line;
        let usual = even.less as f64 * line;
        let (height, foot) = even.lead.map_or((usual, usual), |lead| (lead.height, lead.foot));
        let room = space.height - even.cut;
        let shorter = Space {
            height: (room - height).max(1.0),
            limit: (room - height).max(1.0),
            foot: space.foot - even.cut - foot,
            ..*space
        };
        let filled = self.fill(from, &shorter);
        let goes_on = filled.next.begins == Begins::Text && !self.flow.is_done(&filled.next.at);
        if goes_on {
            let short = room - filled.height;
            match even.lead {
                Some(lead) => even.apart = even.apart.max((lead.short - short).abs()),
                None => {
                    // One that is shorter than that is so for another reason, and the others need not be.
                    let height = short.min(SHORTER * line);
                    let foot = (space.foot - even.cut) - (room - height - space.deep);
                    even.lead = Some(Lead { height, foot, short });
                }
            }
        }
        (shorter, filled)
    }

    /// Puts text into a room, in as many columns as are said.
    fn poured(&self, sheet: &Sheet, into: &Into, from: State, even: &mut Even) -> Poured {
        let room = into.away.iter().filter(|a| covers(a, &into.room)).fold(into.room, |room, a| room.less(a));
        let columns = into.of.columns.max(1);
        if columns == 1 {
            let room = into.away.iter().fold(room, |room, away| room.less(away));
            let (space, filled) = self.column(&from, &self.space(sheet, &room, into), even);
            let height = room.y - into.room.y + filled.height;
            let needs = room.y - into.room.y + filled.needs;
            let next = filled.next.clone();
            return Poured {
                pieces: vec![Piece { x: room.x, y: room.y, space, filled }],
                next,
                height,
                needs,
                lines: vec![],
            };
        }
        let mut out = Poured { next: from, ..Poured::default() };
        // How far down the bands go, and the last thing over the one that comes.
        let mut down = 0.0;
        let mut over: Option<usize> = None;
        // The band over all columns that came last with nothing under it yet, and the state before it.
        let mut before: Option<(usize, State)> = None;
        // The band in columns that came last, whose notes are to stand under what comes after it.
        let mut owing: Option<(usize, Rect, State, bool)> = None;
        let before_all = into.lines;
        loop {
            let under = over.is_some();
            let state = out.next.clone();
            // The bands over this one are counted before it.
            let here: usize = out.pieces.iter().map(|p| p.filled.lines).sum();
            let into = &Into { lines: before_all.map(|lines| lines + here), ..*into };
            if (under && self.ends(&state)) || (self.flow.is_done(&state.at) && state.owed.is_none()) {
                break;
            }
            let item = (!self.flow.is_done(&state.at)).then_some(state.at.item);
            let apart = over.zip(item).map_or(0.0, |(a, b)| self.flow.between(Of::Item(a), Of::Item(b)));
            let rest = Rect { y: room.y + down + apart, height: room.height - down - apart, ..room };
            if under && rest.height < into.measure.line {
                break;
            }
            if item.is_some_and(|item| self.flow.is_across(item)) {
                let usual = self.space(sheet, &rest, into);
                let space = Space { across: Some(true), under, later: true, pass: under || into.pass, ..usual };
                let filled = self.fill(&state, &space);
                if filled.last.is_none() {
                    break;
                }
                before = Some((out.pieces.len(), state));
                (over, out.next) = (filled.last, filled.next.clone());
                down = rest.y - room.y + filled.end;
                out.pieces.push(Piece { x: rest.x, y: rest.y, space, filled });
                continue;
            }
            let mut band = self.columns(sheet, into, &rest, &state, (None, under, into.later), even);
            if band.pieces.iter().all(|p| p.filled.last.is_none()) && before.is_some() {
                break;
            }
            before = None;
            let next = &band.next;
            let across =
                !self.ends(next) && next.begins == Begins::Text && next.at.at == 0 && self.flow.is_across(next.at.item);
            let ended = across || self.ends(next);
            if ended && (across || into.of.even) {
                band = self.balanced(sheet, into, &rest, &state, (under, across || into.later), band);
            }
            let deep = band.pieces.iter().map(|p| p.filled.end).fold(0.0, f64::max);
            over = band.pieces.iter().rev().find_map(|p| p.filled.last).or(over);
            owing = across.then_some((out.pieces.len(), rest, state, under));
            down = rest.y - room.y + deep;
            out.next = band.next;
            out.lines.extend(band.lines);
            out.pieces.extend(band.pieces);
            if !across {
                break;
            }
        }
        // What goes over all columns is not parted from what it is over.
        if let Some((pieces, state)) = before.filter(|_| !self.ends(&out.next)) {
            let parted = out.pieces.last().and_then(|p| p.filled.last);
            let parted = parted.is_some_and(|last| self.flow.look(Of::Item(last)).with_next);
            if parted && (pieces > 0 || into.pass) {
                out.pieces.truncate(pieces);
                out.next = state;
            }
        }
        // Where nothing came after a band in columns, its notes stand under it.
        if let Some((pieces, rest, state, under)) =
            owing.filter(|o| !into.later && o.0 < out.pieces.len() && out.next.owed.is_some())
            && out.pieces[pieces..].iter().all(|p| p.space.across == Some(false))
        {
            let usual = self.columns(sheet, into, &rest, &state, (None, under, false), &mut Even::default());
            let band = self.balanced(sheet, into, &rest, &state, (under, false), usual);
            out.pieces.truncate(pieces);
            out.next = band.next;
            out.pieces.extend(band.pieces);
        }
        out.height = out.pieces.iter().map(|p| p.y - room.y + p.filled.height).fold(0.0, f64::max);
        out.needs = out.height;
        out
    }

    /// Fills columns one after another, no further down than is said where
    /// something is: how far, whether text stands over them, and whether
    /// their notes are to stand in what comes after them.
    fn columns(
        &self,
        sheet: &Sheet,
        into: &Into,
        rest: &Rect,
        from: &State,
        (limit, under, later): (Option<f64>, bool, bool),
        even: &mut Even,
    ) -> Poured {
        let count = into.of.columns.max(1);
        let width = ((rest.width - into.of.gap * f64::from(count - 1)) / f64::from(count)).max(1.0);
        let mut out = Poured { next: from.clone(), ..Poured::default() };
        let mut lines = into.lines;
        for n in 0..count {
            let room = Rect { x: rest.x + f64::from(n) * (width + into.of.gap), width, ..*rest };
            let room = into.away.iter().fold(room, |room, away| room.less(away));
            let usual = self.space(sheet, &room, into);
            let pass = into.pass || under || n + 1 < count;
            let space = Space { across: Some(false), under, later, pass, lines, ..usual };
            let (space, filled) = match limit {
                Some(limit) => {
                    let space = Space { limit: limit.min(space.height), ..space };
                    (space, self.fill(&out.next, &space))
                }
                None => {
                    if !into.of.even {
                        even.lead = None;
                    }
                    self.column(&out.next, &space, even)
                }
            };
            lines = lines.map(|before| before + filled.lines);
            out.next = filled.next.clone();
            out.height = out.height.max(room.y - rest.y + filled.height);
            out.pieces.push(Piece { x: room.x, y: room.y, space, filled });
            let next = &out.next;
            let done = self.ends(next) && next.owed.is_none();
            let across = !self.flow.is_done(&next.at)
                && next.at.at == 0
                && next.begins == Begins::Text
                && self.flow.is_across(next.at.item);
            if done || across {
                break;
            }
        }
        let thick = into.of.gap_line;
        if thick > 0.0 {
            let foot = out.pieces.iter().map(|p| p.y + p.filled.height).fold(rest.y, f64::max);
            for n in 1..out.pieces.len() {
                let x = rest.x + n as f64 * (width + into.of.gap) - (into.of.gap + thick) / 2.0;
                out.lines.push(Rect { x, y: rest.y, width: thick, height: foot - rest.y });
            }
        }
        out
    }

    /// The same text in columns that are no higher than they need to be, as
    /// it ends in them: the least height that holds all of it.
    fn balanced(
        &self,
        sheet: &Sheet,
        into: &Into,
        rest: &Rect,
        from: &State,
        (under, later): (bool, bool),
        usual: Poured,
    ) -> Poured {
        let all: f64 = usual.pieces.iter().map(|p| p.filled.end).sum();
        let step = self.text.line / 2.0;
        let mut limit = (all / f64::from(into.of.columns.max(1))).max(into.measure.first + into.measure.deep);
        while limit < rest.height {
            let tried = self.columns(sheet, into, rest, from, (Some(limit), under, later), &mut Even::default());
            let (a, b) = (&tried.next, &usual.next);
            if (a.at, a.begins, a.beside) == (b.at, b.begins, b.beside) && (later || a.owed == b.owed) {
                return tried;
            }
            limit += step;
        }
        if later {
            // As high as they may be, but with their notes in what comes after.
            let limit = Some(rest.height);
            return self.columns(sheet, into, rest, from, (limit, under, later), &mut Even::default());
        }
        usual
    }
}

/// How much of the room that is over stands before what is in it.
fn part_of(stands: Align) -> f64 {
    match stands {
        Align::Middle => 0.5,
        Align::End => 1.0,
        Align::Start | Align::Justified => 0.0,
    }
}

/// Whether something in the way goes over the whole width of a room.
fn covers(away: &Rect, room: &Rect) -> bool {
    away.x <= room.x + 1.0 && away.x + away.width >= room.x + room.width - 1.0
}

/// A box that carries something of an element.
fn is_carrier(of: &BoxDesign) -> bool {
    matches!(of.carries, Carries::Name | Carries::Picture | Carries::Part(_))
}

/// Whether a box carries this.
fn carries(of: &BoxDesign, cargo: &Cargo) -> bool {
    match cargo {
        Cargo::Name => of.carries == Carries::Name,
        Cargo::Picture => of.carries == Carries::Picture,
        Cargo::Part(names) => !of.pace && of.carries_part(&names.iter().map(String::as_str).collect::<Vec<_>>()),
    }
}
