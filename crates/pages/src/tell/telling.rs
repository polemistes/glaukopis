//! What is asked of a document whose pages are made. Whoever keeps a [`Book`]
//! asks it here, and need not know what it is made of. Pages are counted from
//! 1, and for one that there is not there is no answer.

use super::booklet::{self, Booklet, Told as BookletTold};
use super::designs::{DesignShown, designs_of};
use super::drawing;
use super::everything::{AskedOf, everything};
use super::for_files::{ForFiles, for_files};
use super::lacks::{self, Lack};
use super::laying::{self, Laid, Laying};
use super::letters::{self, LettersLine, Nearest};
use super::map::{self, BoxOn, Found, LookTold, PageMap};
use super::on_pages;
use super::pdf::{self, About, Made};
use super::scripts::{self, Scripts};
use super::told::{self, PagesMade, Trouble};
use crate::read::adjusting::Adjusted;
use crate::read::design::Design;
use crate::read::reading::Place;
use crate::set::book::Book;
use crate::set::source::Spot;
use crate::set::ties::Found as InStep;
use glaukopis_base::error::Result;

impl Book {
    /// How many pages there are.
    pub fn count(&self) -> usize {
        self.pages.len()
    }

    /// Whether its pages are made by this design.
    pub fn is_by(&self, design: &Design) -> bool {
        self.design == *design
    }

    fn nth(&self, number: usize) -> Option<usize> {
        number.checked_sub(1).filter(|n| *n < self.pages.len())
    }

    /// The list of the pages, and what the writer is to know of them: what there was to say of it before they were
    /// made, and what is said of single places, are among it.
    pub fn told(&self, said: &[String], adjusted: &[Adjusted]) -> PagesMade {
        let mut made = told::told(self, said);
        on_pages::tell(&mut made, self, adjusted);
        made
    }

    /// What the writer is to know of the pages, without the rules that a page breaks.
    pub fn trouble(&self, said: &[String]) -> Vec<Trouble> {
        told::told(self, said).trouble
    }

    /// A page drawn, as SVG, with its stamp.
    pub fn drawn(&self, number: usize) -> Option<(u64, String)> {
        let n = self.nth(number)?;
        Some((told::stamp_of(self, n), drawing::svg(&self.flow, &self.pages[n], &self.running[n])))
    }

    /// What stands where on a page.
    pub fn map(&self, number: usize) -> Option<PageMap> {
        Some(map::map(self, self.nth(number)?))
    }

    /// Where a letter of the text stands, at a page or after it where it is printed more than once.
    pub fn find(&self, spot: &Spot, from: usize) -> Option<Found> {
        map::find(self, spot, from)
    }

    /// Where the letters of a text stand, line after line: of one that is the same on every page, on this one or the
    /// first after it.
    pub fn letters(&self, place: &Place, page: usize) -> Vec<LettersLine> {
        letters::letters(self, place, page)
    }

    /// The letter that is nearest a point of a page.
    pub fn nearest(&self, page: usize, at: (f64, f64)) -> Option<Nearest> {
        letters::nearest(self, page, at)
    }

    /// Where the first letter would stand in a box with no text yet, by the name of that on a page.
    pub fn first_in(&self, page: usize, name: &str) -> Option<LettersLine> {
        letters::first_in(self, page, name)
    }

    /// How a text that stands on the pages is set, or a word of it, or how anything else is that can be taken.
    pub fn look(&self, asked: &AskedOf) -> Option<LookTold> {
        everything(self, asked)
    }

    /// The boxes that name an element or a picture by its id, on all pages, in the order in which it goes through them.
    pub fn boxes_of(&self, id: &str) -> Vec<BoxOn> {
        map::boxes_of(self, id)
    }

    /// What is to be said of the design for something to be done to a page; none where it cannot be done there.
    pub fn lay(&self, page: usize, laying: &Laying) -> Option<Laid> {
        laying::lay(self, page, laying)
    }

    /// The designs of pages that can be chosen for a page.
    pub fn designs(&self) -> Vec<DesignShown> {
        designs_of(&self.design)
    }

    /// The scripts that the document has letters of on its pages, with these, and all that a font can be chosen for.
    pub fn scripts(&self) -> Scripts {
        scripts::of(self)
    }

    /// What each way of keeping two elements in step all through finds in them, by their ids. None where either is not
    /// in the document, or one stands under the other.
    pub fn in_step(&self, a: &str, b: &str) -> Option<InStep> {
        self.flow.found(a, b)
    }

    /// The pages as a PDF made for what is asked.
    pub fn pdf(&self, about: &About, made: &Made) -> Result<Vec<u8>> {
        pdf::asked(self, about, made)
    }

    /// What Word and Writer can have of what is set on the pages.
    pub fn for_files(&self) -> ForFiles {
        for_files(self)
    }

    /// What the pages lack to be printed on a press.
    pub fn lacks(&self) -> Vec<Lack> {
        lacks::of(self)
    }

    /// What is told of the pages laid as a booklet is asked.
    pub fn booklet(&self, asked: &Booklet) -> BookletTold {
        self.imposed(asked).told
    }

    /// Sides of the sheets of a booklet drawn, of those asked for that there are, each with its number: the front of the
    /// first sheet is 1, its back 2.
    pub fn sides(&self, asked: &Booklet, numbers: Vec<usize>) -> impl Iterator<Item = (usize, String)> {
        let imposed = self.imposed(asked);
        numbers
            .into_iter()
            .filter_map(move |number| Some((number, booklet::svg(self, &imposed, number.checked_sub(1)?)?)))
    }
}
