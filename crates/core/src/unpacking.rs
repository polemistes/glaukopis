//! How far what a PDF packs is unpacked: a stream that packs small and unpacks
//! without end is how a file makes a reader lose itself. Whoever reads a PDF in
//! the application's own process unpacks it by this.

use std::io::Read;

use pdf_text::{Document, Object, Stream};

/// No page is read whose content, unpacked, is larger than this: a page
/// of text, even one whose every glyph is placed on its own, as old readings
/// of scans place them, comes to a fraction of it, and a stream that packs
/// small and unpacks without end is how a file makes a reader lose itself.
pub(crate) const LARGEST_UNPACKED: u64 = 32 << 20;

/// Whether a page's content, as stored or unpacked, is too large to be read
/// for its text. A stream packed with Flate is unpacked as far as the limit
/// and no further; one packed otherwise is counted as stored.
pub(crate) fn too_large(doc: &Document, number: u32, stored_limit: usize) -> bool {
    let streams: Vec<&Stream> = doc
        .get_pages()
        .get(&number)
        .map(|page| doc.get_page_contents(*page))
        .unwrap_or_default()
        .into_iter()
        .filter_map(|id| doc.get_object(id).and_then(Object::as_stream).ok())
        .collect();
    let stored: usize = streams.iter().map(|s| s.content.len()).sum();
    if stored > stored_limit {
        return true;
    }
    let mut unpacked: u64 = 0;
    for stream in streams {
        let filters: Vec<&[u8]> = match stream.dict.get(b"Filter") {
            Ok(Object::Name(name)) => vec![name.as_slice()],
            Ok(Object::Array(list)) => list.iter().filter_map(|f| f.as_name().ok()).collect(),
            _ => Vec::new(),
        };
        let left = LARGEST_UNPACKED.saturating_sub(unpacked);
        unpacked += match filters.as_slice() {
            [] => stream.content.len() as u64,
            [flate] if *flate == b"FlateDecode" => {
                let mut counted = flate2::read::ZlibDecoder::new(stream.content.as_slice()).take(left + 1);
                std::io::copy(&mut counted, &mut std::io::sink()).unwrap_or(0)
            }
            _ => stream.content.len() as u64,
        };
        if unpacked > LARGEST_UNPACKED {
            return true;
        }
    }
    false
}

/// The content of a stream unpacked, where it comes to no more than `left`
/// bytes; nothing where it would come to more, or is packed in a way not
/// unpacked here. It is for what is unpacked in the application's own
/// process, where no limit of the process stands guard: Flate is unpacked
/// as far as the limit and no further, kept as far as it went where the
/// stream is broken, as the PDF library keeps it; ASCII85 comes to at most
/// four bytes for each it has and is unpacked by the library. LZW, which
/// can unpack to thousands of times its size and cannot be stopped midway
/// in the library, and filters with a predictor, which no content of a
/// page has in practice, are not unpacked.
pub(crate) fn unpacked_within(stream: &Stream, left: u64) -> Option<Vec<u8>> {
    let filters: Vec<&[u8]> = match stream.dict.get(b"Filter") {
        Err(_) => Vec::new(),
        Ok(Object::Name(name)) => vec![name.as_slice()],
        Ok(Object::Array(list)) => list.iter().map(|f| f.as_name().ok()).collect::<Option<_>>()?,
        Ok(_) => return None,
    };
    if stream.dict.has(b"DecodeParms") && !filters.is_empty() {
        return None;
    }
    let mut data = stream.content.clone();
    for filter in filters {
        data = match filter {
            b"FlateDecode" => {
                let mut out = Vec::new();
                let inflated = flate2::read::ZlibDecoder::new(data.as_slice()).take(left + 1).read_to_end(&mut out);
                if inflated.is_err() && out.is_empty() && data.len() > 2 {
                    // A broken checksum, as in some encrypted files: as raw deflate after the header.
                    let _ = flate2::read::DeflateDecoder::new(&data[2..]).take(left + 1).read_to_end(&mut out);
                }
                out
            }
            b"ASCII85Decode" => {
                let alone = Stream::new(lopdf::dictionary! { "Filter" => "ASCII85Decode" }, data);
                alone.decompressed_content().ok()?
            }
            _ => return None,
        };
        if data.len() as u64 > left {
            return None;
        }
    }
    (data.len() as u64 <= left).then_some(data)
}
