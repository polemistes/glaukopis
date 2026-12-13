//! An image without what it says of itself (the plan of Snippets, stage 7).
//!
//! A photograph carries, inside its file, where and when it was taken and
//! with what; other images carry who made them and with which program, in
//! comments, in text and in the time a PNG says. The copy made here shows
//! the same and says none of it. What it needs to look the same is kept:
//! its colours' profile and its density, and the way it is to be turned,
//! kept in an Exif of that one tag where it can be, carried out where it
//! cannot. The picture itself is not pressed anew: of a JPEG, a PNG, a WebP
//! and a GIF the parts that say something are cut out of the file, and the
//! rest is left to the byte. A TIFF and a BMP, which say what they say
//! among the tags the picture is read by, are decoded and written again,
//! without loss. What cannot be read is refused, never passed on as it is.

use std::borrow::Cow;
use std::io::Cursor;

use image::metadata::Orientation;
use image::{DynamicImage, ImageDecoder, ImageEncoder, ImageFormat, ImageReader};
use img_parts::jpeg::{Jpeg, markers};
use img_parts::png::{Png, PngChunk};
use img_parts::riff::RiffContent;
use img_parts::webp::{self, WebP};
use img_parts::{Bytes, ImageEXIF};

use crate::error::{Error, Result};
use crate::tr;

use super::{Kind, kind_of, not_a_picture, unreadable};

/// A copy of the image in `bytes` that shows the same and says nothing of
/// itself, of the same kind: see the module. An error where the bytes are
/// no image, or one that cannot be read.
pub fn without_details(bytes: &[u8]) -> Result<Vec<u8>> {
    match kind_of(bytes).ok_or_else(not_a_picture)? {
        Kind::Jpeg => jpeg(bytes),
        Kind::Png => png(bytes),
        Kind::Svg => svg(bytes),
        Kind::Other(ImageFormat::WebP) => webp(bytes),
        Kind::Other(ImageFormat::Gif) => gif(bytes),
        Kind::Other(format) => written_again(bytes, format),
    }
}

/// The ending of what `without_details` makes of an image of this kind:
/// the kind it was.
pub(super) fn ending_of(bytes: &[u8]) -> Result<&'static str> {
    Ok(match kind_of(bytes).ok_or_else(not_a_picture)? {
        Kind::Jpeg => "jpg",
        Kind::Png => "png",
        Kind::Svg => "svg",
        Kind::Other(ImageFormat::WebP) => "webp",
        Kind::Other(ImageFormat::Gif) => "gif",
        Kind::Other(ImageFormat::Tiff) => "tiff",
        Kind::Other(_) => "bmp",
    })
}

fn broken(why: impl std::fmt::Display) -> Error {
    Error::invalid(tr!("core-pictures-unreadable", error = why.to_string()))
}

/// The way an image is to be turned, as its Exif says it, where that is a
/// turning or a flip at all.
fn turning(exif: &[u8]) -> Option<Orientation> {
    Orientation::from_exif_chunk(exif).filter(|o| *o != Orientation::NoTransforms)
}

/// An Exif that says nothing but how the image is to be turned: the head
/// of a TIFF, and one directory of one entry, the orientation, a short.
fn turning_alone(orientation: Orientation) -> Bytes {
    let mut tiff = b"MM\0\x2a".to_vec();
    tiff.extend_from_slice(&8u32.to_be_bytes());
    tiff.extend_from_slice(&1u16.to_be_bytes());
    tiff.extend_from_slice(&0x0112u16.to_be_bytes());
    tiff.extend_from_slice(&3u16.to_be_bytes());
    tiff.extend_from_slice(&1u32.to_be_bytes());
    tiff.extend_from_slice(&u16::from(orientation.to_exif()).to_be_bytes());
    tiff.extend_from_slice(&[0, 0]);
    tiff.extend_from_slice(&0u32.to_be_bytes());
    Bytes::from(tiff)
}

// ---- JPEG ----

/// Whether a segment of a JPEG before its picture is kept: everything the
/// picture is read by, and of what is said beside it only the head of JFIF
/// (the density), the colours' profile and Adobe's word on how the colours
/// are coded. Exif and XMP (APP1), IPTC (APP13), the comments, what a
/// telephone says of the other pictures it puts after this one (MPF), and
/// every other application's segment go.
fn kept_in_jpeg(marker: u8, contents: &[u8]) -> bool {
    match marker {
        markers::APP0 => contents.starts_with(b"JFIF\0"),
        markers::APP2 => contents.starts_with(b"ICC_PROFILE\0"),
        markers::APP14 => contents.starts_with(b"Adobe"),
        0xe0..=0xef | markers::COM => false,
        _ => true,
    }
}

fn jpeg(bytes: &[u8]) -> Result<Vec<u8>> {
    let mut jpeg = Jpeg::from_bytes(Bytes::copy_from_slice(bytes)).map_err(broken)?;
    if !jpeg.segments().iter().any(|s| s.marker() == markers::SOS) {
        return Err(broken("no picture"));
    }
    let turned = jpeg.exif().and_then(|exif| turning(&exif));
    jpeg.segments_mut().retain(|s| kept_in_jpeg(s.marker(), s.contents()));
    if let Some(orientation) = turned {
        jpeg.set_exif(Some(turning_alone(orientation)));
    }
    // The picture begins at its first scan, the last segment parsed, which
    // holds the rest of the file.
    let head = 2 + jpeg.segments().iter().take_while(|s| s.marker() != markers::SOS).map(|s| s.len()).sum::<usize>();
    let made = jpeg.encoder().bytes();
    let mut out = made[..head].to_vec();
    scans(&made[head..], &mut out)?;
    Ok(out)
}

/// The picture of a JPEG from its first scan, `tail`, written to `out`:
/// its scans and the tables between them to the byte, without what an
/// application may say between them, and nothing after its end, where a
/// telephone puts other pictures, each with its own Exif.
fn scans(tail: &[u8], out: &mut Vec<u8>) -> Result<()> {
    let mut at = 0;
    while at + 1 < tail.len() {
        if tail[at] != 0xff || tail[at + 1] == 0xff {
            // Fill before a marker, or what stands where none should.
            at += 1;
            continue;
        }
        let marker = tail[at + 1];
        if marker == markers::EOI {
            out.extend_from_slice(&tail[at..at + 2]);
            return Ok(());
        }
        if !matches!(marker, 0xc0..=0xcf | 0xda..=0xfe) {
            // A marker of no length: a restart, or one reserved.
            out.extend_from_slice(&tail[at..at + 2]);
            at += 2;
            continue;
        }
        let length = tail.get(at + 2..at + 4).map(|l| usize::from(u16::from_be_bytes([l[0], l[1]])));
        let end = length.map(|l| at + 2 + l).filter(|end| *end <= tail.len()).ok_or_else(|| broken("cut short"))?;
        if !matches!(marker, 0xe0..=0xef | markers::COM) {
            out.extend_from_slice(&tail[at..end]);
        }
        at = end;
        if marker == markers::SOS {
            // The coded picture, up to the next marker: in it a 0xff is
            // followed by a zero, or is a restart, and belongs to it.
            let mut next = at;
            while next + 1 < tail.len()
                && !(tail[next] == 0xff && !matches!(tail[next + 1], 0x00 | markers::RST0..=markers::RST7))
            {
                next += 1;
            }
            if next + 1 >= tail.len() {
                next = tail.len();
            }
            out.extend_from_slice(&tail[at..next]);
            at = next;
        }
    }
    // A picture cut short is shown as far as it goes, as it was.
    Ok(())
}

// ---- PNG ----

/// The chunks of a PNG that are kept: those the picture is made of, its
/// transparency and its animation, and what it needs to look the same, its
/// colours and its density. Its text, compressed or not, its Exif, the
/// time it was last changed, and every chunk of a program's own go.
const KEPT_IN_PNG: [[u8; 4]; 18] = [
    *b"IHDR", *b"PLTE", *b"IDAT", *b"IEND", *b"tRNS", *b"acTL", *b"fcTL", *b"fdAT", *b"iCCP", *b"sRGB", *b"gAMA",
    *b"cHRM", *b"cICP", *b"mDCV", *b"cLLI", *b"sBIT", *b"bKGD", *b"pHYs",
];

/// The chunks of a PNG that say how its colours are to be read, kept when
/// it is decoded and written again.
const COLOURS_OF_PNG: [[u8; 4]; 7] = [*b"iCCP", *b"sRGB", *b"gAMA", *b"cHRM", *b"cICP", *b"mDCV", *b"cLLI"];

fn png(bytes: &[u8]) -> Result<Vec<u8>> {
    let mut png = Png::from_bytes(Bytes::copy_from_slice(bytes)).map_err(broken)?;
    if png.chunk_by_type(*b"IHDR").is_none() || png.chunk_by_type(*b"IDAT").is_none() {
        return Err(broken("no picture"));
    }
    let turned = png.chunk_by_type(*b"eXIf").and_then(|c| turning(c.contents()));
    png.chunks_mut().retain(|c| KEPT_IN_PNG.contains(&c.kind()));
    match turned {
        None => Ok(png.encoder().bytes().to_vec()),
        Some(orientation) => png_turned(bytes, &png, orientation),
    }
}

/// A PNG whose Exif said it is to be turned, turned: what reads a PNG
/// rarely heeds its Exif, and none is kept. Decoded and written again,
/// which loses nothing, with its colours and its density, the density
/// across where it is turned a quarter.
fn png_turned(bytes: &[u8], kept: &Png, orientation: Orientation) -> Result<Vec<u8>> {
    let decoder = ImageReader::with_format(Cursor::new(bytes), ImageFormat::Png).into_decoder().map_err(unreadable)?;
    let mut picture = DynamicImage::from_decoder(decoder).map_err(unreadable)?;
    picture.apply_orientation(orientation);
    let mut written = Cursor::new(Vec::new());
    picture.write_to(&mut written, ImageFormat::Png).map_err(unreadable)?;
    let mut made = Png::from_bytes(Bytes::from(written.into_inner())).map_err(broken)?;
    let across = matches!(
        orientation,
        Orientation::Rotate90 | Orientation::Rotate270 | Orientation::Rotate90FlipH | Orientation::Rotate270FlipH
    );
    let carried: Vec<PngChunk> = kept
        .chunks()
        .iter()
        .filter_map(|c| match c.kind() {
            kind if COLOURS_OF_PNG.contains(&kind) => Some(c.clone()),
            kind @ [b'p', b'H', b'Y', b's'] if across && c.contents().len() == 9 => {
                let d = c.contents();
                let mut density = Vec::with_capacity(9);
                density.extend_from_slice(&d[4..8]);
                density.extend_from_slice(&d[0..4]);
                density.push(d[8]);
                Some(PngChunk::new(kind, Bytes::from(density)))
            }
            kind @ [b'p', b'H', b'Y', b's'] => Some(PngChunk::new(kind, c.contents().clone())),
            _ => None,
        })
        .collect();
    let after_head = made.chunks().iter().position(|c| c.kind() == *b"IHDR").map_or(0, |i| i + 1);
    made.chunks_mut().retain(|c| !COLOURS_OF_PNG.contains(&c.kind()) && c.kind() != *b"pHYs");
    made.chunks_mut().splice(after_head..after_head, carried);
    Ok(made.encoder().bytes().to_vec())
}

// ---- WebP ----

/// The chunks of a WebP that are kept: the picture, its transparency, its
/// animation and its colours' profile. Its Exif and XMP go, and every
/// chunk of a program's own.
const KEPT_IN_WEBP: [[u8; 4]; 7] = [
    webp::CHUNK_VP8,
    webp::CHUNK_VP8L,
    webp::CHUNK_VP8X,
    webp::CHUNK_ALPH,
    webp::CHUNK_ANIM,
    webp::CHUNK_ANMF,
    webp::CHUNK_ICCP,
];

/// The flags of the extended head of a WebP that say an Exif and an XMP follow.
const WEBP_EXIF: u8 = 0b0000_1000;
const WEBP_XMP: u8 = 0b0000_0100;

fn webp(bytes: &[u8]) -> Result<Vec<u8>> {
    let mut webp = WebP::from_bytes(Bytes::copy_from_slice(bytes)).map_err(broken)?;
    if ![webp::CHUNK_VP8, webp::CHUNK_VP8L, webp::CHUNK_ANMF].iter().any(|id| webp.has_chunk(*id)) {
        return Err(broken("no picture"));
    }
    let turned = webp.exif().and_then(|exif| turning(&exif));
    webp.chunks_mut().retain(|c| KEPT_IN_WEBP.contains(&c.id()));
    // The head says what follows it: no Exif, no XMP.
    if let Some(head) = webp.chunks_mut().iter_mut().find(|c| c.id() == webp::CHUNK_VP8X)
        && let RiffContent::Data(data) = head.content_mut()
        && !data.is_empty()
    {
        let mut flags = data.to_vec();
        flags[0] &= !(WEBP_EXIF | WEBP_XMP);
        *data = Bytes::from(flags);
    }
    if let Some(orientation) = turned {
        webp.set_exif(Some(turning_alone(orientation)));
    }
    Ok(webp.encoder().bytes().to_vec())
}

// ---- GIF ----

/// The applications' extensions of a GIF that are kept: how often it is
/// played (Netscape's, and the same of others) and its colours' profile.
/// The rest, XMP among them, go, as do its comments.
const KEPT_IN_GIF: [&[u8; 11]; 3] = [b"NETSCAPE2.0", b"ANIMEXTS1.0", b"ICCRGBG1012"];

/// Where the blocks of data that begin at `at` end, after the empty one that ends them.
fn blocks_end(bytes: &[u8], mut at: usize) -> Option<usize> {
    loop {
        let size = usize::from(*bytes.get(at)?);
        at += 1 + size;
        if size == 0 {
            return Some(at);
        }
        if at > bytes.len() {
            return None;
        }
    }
}

fn gif(bytes: &[u8]) -> Result<Vec<u8>> {
    let cut_short = || broken("cut short");
    if bytes.len() < 13 || !(bytes.starts_with(b"GIF87a") || bytes.starts_with(b"GIF89a")) {
        return Err(broken("no picture"));
    }
    // The head, the screen and the colours of the whole.
    let flags = bytes[10];
    let mut at = 13 + if flags & 0x80 != 0 { 3 << ((flags & 7) + 1) } else { 0 };
    let mut out = bytes.get(..at).ok_or_else(cut_short)?.to_vec();
    let mut pictures = 0;
    loop {
        match bytes.get(at) {
            Some(0x21) => {
                let label = *bytes.get(at + 1).ok_or_else(cut_short)?;
                let end = blocks_end(bytes, at + 2).ok_or_else(cut_short)?;
                let kept = match label {
                    0xfe => false,
                    0xff => {
                        bytes.get(at + 2) == Some(&11)
                            && KEPT_IN_GIF.iter().any(|id| bytes.get(at + 3..at + 14) == Some(&id[..]))
                    }
                    _ => true,
                };
                if kept {
                    out.extend_from_slice(&bytes[at..end]);
                }
                at = end;
            }
            Some(0x2c) => {
                let flags = *bytes.get(at + 9).ok_or_else(cut_short)?;
                let colours = if flags & 0x80 != 0 { 3 << ((flags & 7) + 1) } else { 0 };
                // After the colours of this picture, the least size of its codes, then its data.
                let end = blocks_end(bytes, at + 10 + colours + 1).ok_or_else(cut_short)?;
                out.extend_from_slice(&bytes[at..end]);
                at = end;
                pictures += 1;
            }
            // Its end, and nothing after it.
            Some(0x3b) | None if pictures > 0 => {
                out.push(0x3b);
                return Ok(out);
            }
            _ => return Err(broken("no picture")),
        }
    }
}

// ---- TIFF and BMP ----

/// A TIFF or a BMP decoded and written again, upright, of the same kind:
/// nothing of what its tags said beside the picture is written, but the
/// colours' profile of a TIFF is.
fn written_again(bytes: &[u8], format: ImageFormat) -> Result<Vec<u8>> {
    let mut decoder = ImageReader::with_format(Cursor::new(bytes), format).into_decoder().map_err(unreadable)?;
    let profile = decoder.icc_profile().ok().flatten();
    let orientation = decoder.orientation().unwrap_or(Orientation::NoTransforms);
    let mut picture = DynamicImage::from_decoder(decoder).map_err(unreadable)?;
    picture.apply_orientation(orientation);
    let mut out = Cursor::new(Vec::new());
    if format == ImageFormat::Tiff {
        // A TIFF is written of what TIFF writes: grey with transparency as colour with it.
        let picture = match picture {
            DynamicImage::ImageLumaA8(_) => DynamicImage::ImageRgba8(picture.to_rgba8()),
            DynamicImage::ImageLumaA16(_) => DynamicImage::ImageRgba16(picture.to_rgba16()),
            picture => picture,
        };
        let mut encoder = image::codecs::tiff::TiffEncoder::new(&mut out);
        if let Some(profile) = profile {
            // A profile the encoder does not take is left out, not the picture.
            let _ = encoder.set_icc_profile(profile);
        }
        picture.write_with_encoder(encoder).map_err(unreadable)?;
    } else {
        picture.write_to(&mut out, format).map_err(unreadable)?;
    }
    Ok(out.into_inner())
}

// ---- SVG ----

/// A drawing without its remarks, its `metadata` (where it says who made
/// it, and under what licence), and what Inkscape keeps of its own work on
/// it, among which the name and the place of the file it was saved as and
/// exported to, a path that holds the user's name. What is drawn, and its
/// `title` and `desc`, which say what it shows, are kept. A picture that is
/// written into it says nothing of itself either.
fn svg(bytes: &[u8]) -> Result<Vec<u8>> {
    let text = std::str::from_utf8(bytes).map_err(broken)?;
    Ok(pictures_within(&svg_text(text))?.into_bytes())
}

/// The pictures that are written into a drawing, as `data:image/jpeg;base64,…`,
/// each without what it says of itself. What is no picture stays as it is.
fn pictures_within(text: &str) -> Result<String> {
    use base64::Engine;
    use base64::engine::{DecodePaddingMode, GeneralPurpose, GeneralPurposeConfig, general_purpose};
    const LIKELY: GeneralPurposeConfig =
        GeneralPurposeConfig::new().with_decode_padding_mode(DecodePaddingMode::Indifferent);
    const READS: GeneralPurpose = GeneralPurpose::new(&base64::alphabet::STANDARD, LIKELY);
    const SAID: &str = ";base64,";
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(begins) = rest.find("data:") {
        let ends = |c: char| matches!(c, '"' | '\'' | ')' | '<' | '>');
        let end = rest[begins..].find(ends).map_or(rest.len(), |end| begins + end);
        let address = &rest[begins..end];
        out.push_str(&rest[..begins]);
        rest = &rest[end..];
        let written = address.find(SAID).map(|at| address.split_at(at + SAID.len()));
        // It may be written over many lines.
        let lined = |written: &str| {
            let written = written.replace("&#10;", "").replace("&#13;", "").replace("&#xA;", "");
            written.chars().filter(|c| !c.is_whitespace()).collect::<String>()
        };
        let read = written.and_then(|(_, written)| READS.decode(lined(written)).ok());
        match (written, read.filter(|bytes| kind_of(bytes).is_some())) {
            (Some((said, _)), Some(bytes)) => {
                out.push_str(said);
                out.push_str(&general_purpose::STANDARD.encode(without_details(&bytes)?));
            }
            _ => out.push_str(address),
        }
    }
    out.push_str(rest);
    Ok(out)
}

/// Whether an element of this name goes, with all it holds.
fn dropped_element(name: &str) -> bool {
    let local = name.rsplit(':').next().unwrap_or(name);
    local == "metadata" || name == "sodipodi:namedview"
}

/// Whether an attribute of this name goes: Inkscape's and Sodipodi's own,
/// which nothing draws by.
fn dropped_attribute(name: &str) -> bool {
    name.starts_with("sodipodi:") || name.starts_with("inkscape:")
}

/// Where the tag that begins `text` with `<` ends, after its `>`, quotes
/// heeded.
fn tag_end(text: &str) -> usize {
    let mut quote = None;
    for (i, c) in text.char_indices().skip(1) {
        match (quote, c) {
            (None, '"' | '\'') => quote = Some(c),
            (Some(q), c) if c == q => quote = None,
            (None, '>') => return i + 1,
            _ => {}
        }
    }
    text.len()
}

/// The name of the element of a tag, without its `<` or `</`.
fn tag_name(tag: &str) -> &str {
    let name = tag.trim_start_matches('<').trim_start_matches('/');
    let end = name.find(|c: char| c.is_whitespace() || c == '>' || c == '/').unwrap_or(name.len());
    &name[..end]
}

fn svg_text(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut rest = text;
    while let Some(lt) = rest.find('<') {
        out.push_str(&rest[..lt]);
        rest = &rest[lt..];
        if rest.starts_with("<!--") {
            rest = rest.find("-->").map_or("", |end| &rest[end + 3..]);
        } else if rest.starts_with("<![CDATA[") {
            let end = rest.find("]]>").map_or(rest.len(), |end| end + 3);
            out.push_str(&rest[..end]);
            rest = &rest[end..];
        } else if rest.starts_with("<!") || rest.starts_with("<?") {
            // A declaration, or the kind of document with what it declares inside `[ ]`.
            let close = rest.find('>').unwrap_or(rest.len());
            let end = match rest.find('[') {
                Some(open) if open < close => rest.find("]>").map_or(rest.len(), |end| end + 2),
                _ => (close + 1).min(rest.len()),
            };
            out.push_str(&rest[..end]);
            rest = &rest[end..];
        } else {
            let end = tag_end(rest);
            let tag = &rest[..end];
            let name = tag_name(tag);
            rest = &rest[end..];
            if dropped_element(name) && !tag.starts_with("</") {
                if !tag.ends_with("/>") {
                    rest = after_element(rest, name);
                }
            } else {
                out.push_str(&without_attributes(tag));
            }
        }
    }
    out.push_str(rest);
    out
}

/// What follows the element named `name` whose opening tag has been read:
/// past the tag that closes it, others of its name within it counted.
/// Nothing, where it is never closed.
fn after_element<'a>(mut rest: &'a str, name: &str) -> &'a str {
    let mut depth = 1;
    while let Some(lt) = rest.find('<') {
        rest = &rest[lt..];
        if rest.starts_with("<!--") {
            rest = rest.find("-->").map_or("", |end| &rest[end + 3..]);
            continue;
        }
        if rest.starts_with("<![CDATA[") {
            rest = rest.find("]]>").map_or("", |end| &rest[end + 3..]);
            continue;
        }
        let end = tag_end(rest);
        let tag = &rest[..end];
        rest = &rest[end..];
        if tag_name(tag) != name {
            continue;
        }
        if tag.starts_with("</") {
            depth -= 1;
            if depth == 0 {
                return rest;
            }
        } else if !tag.ends_with("/>") {
            depth += 1;
        }
    }
    ""
}

/// A tag without the attributes that go. One that cannot be read as
/// attributes is left as it is.
fn without_attributes(tag: &str) -> Cow<'_, str> {
    if !tag.contains("sodipodi:") && !tag.contains("inkscape:") {
        return Cow::Borrowed(tag);
    }
    let name_end = 1 + tag[1..].find(|c: char| c.is_whitespace() || c == '>' || c == '/').unwrap_or(tag.len() - 1);
    let mut out = String::with_capacity(tag.len());
    out.push_str(&tag[..name_end]);
    let mut rest = &tag[name_end..];
    loop {
        let trimmed = rest.trim_start();
        let space = &rest[..rest.len() - trimmed.len()];
        if trimmed.is_empty() || trimmed.starts_with('>') || trimmed.starts_with("/>") {
            out.push_str(rest);
            break;
        }
        let name_len = trimmed.find(|c: char| c.is_whitespace() || c == '=' || c == '>' || c == '/');
        let Some(name_len) = name_len.filter(|n| *n > 0) else {
            out.push_str(rest);
            break;
        };
        let Some(value) = trimmed[name_len..].trim_start().strip_prefix('=').map(str::trim_start) else {
            out.push_str(rest);
            break;
        };
        let Some(quote) = value.chars().next().filter(|c| *c == '"' || *c == '\'') else {
            out.push_str(rest);
            break;
        };
        let Some(close) = value[1..].find(quote) else {
            out.push_str(rest);
            break;
        };
        let end = trimmed.len() - value.len() + 1 + close + 1;
        if !dropped_attribute(&trimmed[..name_len]) {
            out.push_str(space);
            out.push_str(&trimmed[..end]);
        }
        rest = &trimmed[end..];
    }
    Cow::Owned(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::library::figures::fixtures::{
        exif_tags as exif_of, grainy, photograph, photograph_exif, photograph_fields, plain_jpeg, profile,
        says_nothing_of_where_or_with_what, segment,
    };
    use exif::experimental::Writer;
    use exif::{Field, In, Tag, Value};
    use img_parts::ImageICC;

    /// Where the first scan of a JPEG begins.
    fn first_scan(bytes: &[u8]) -> usize {
        let mut at = 2;
        while bytes[at + 1] != markers::SOS {
            at += 2 + usize::from(u16::from_be_bytes([bytes[at + 2], bytes[at + 3]]));
        }
        at
    }

    fn pixels(bytes: &[u8]) -> DynamicImage {
        image::load_from_memory(bytes).unwrap()
    }

    #[test]
    fn a_photograph_keeps_its_picture_to_the_byte_its_profile_and_its_turning_and_says_nothing_else() {
        let original = photograph(6);
        assert!(exif_of(&original).unwrap().contains(&Tag::GPSLatitude));
        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        // How it is to be turned is all its Exif says.
        assert_eq!(exif_of(&made).unwrap(), vec![Tag::Orientation]);
        let mut decoder = image::codecs::jpeg::JpegDecoder::new(Cursor::new(&made)).unwrap();
        assert_eq!(decoder.orientation().unwrap(), Orientation::Rotate90);
        assert_eq!(decoder.icc_profile().unwrap(), Some(profile()));
        // The picture is the same to the byte, from its first scan to its
        // end, and the other picture after it is gone.
        let plain = plain_jpeg();
        assert_eq!(&made[first_scan(&made)..], &plain[first_scan(&plain)..]);
        assert_eq!(made.windows(2).filter(|w| *w == [0xff, 0xd8]).count(), 1);
        assert_eq!(pixels(&made).to_rgb8(), pixels(&plain).to_rgb8());
    }

    #[test]
    fn a_photograph_held_upright_is_given_no_exif_at_all() {
        let made = without_details(&photograph(1)).unwrap();
        says_nothing_of_where_or_with_what(&made);
        assert!(exif_of(&made).is_none());
        // What says nothing is left as it is.
        assert_eq!(without_details(&made).unwrap(), made);
        let plain = plain_jpeg();
        assert_eq!(without_details(&plain).unwrap(), plain);
    }

    #[test]
    fn what_is_said_between_the_scans_of_a_picture_goes_and_the_scans_stay_to_the_byte() {
        // Two scans, as a picture that comes in by degrees has, with a table
        // and a remark between them, and something after the end.
        let first = [segment(0xda, &[1, 1, 0, 0, 63, 0]), vec![0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56]].concat();
        let table = segment(0xc4, &[0x10, 0xff, 0xd9, 0x02]);
        let second = [segment(0xda, &[1, 1, 0, 1, 63, 0]), vec![0x78, 0xff, 0x00]].concat();
        let tail = [
            first.clone(),
            table.clone(),
            segment(0xfe, b"a remark by Someone"),
            segment(0xe1, b"Exif\0\0MM"),
            second.clone(),
            vec![0xff, 0xd9],
            b"after the end".to_vec(),
        ]
        .concat();
        let mut out = Vec::new();
        scans(&tail, &mut out).unwrap();
        assert_eq!(out, [first, table, second, vec![0xff, 0xd9]].concat());
    }

    fn png_chunk(kind: &[u8; 4], contents: &[u8]) -> PngChunk {
        PngChunk::new(*kind, Bytes::copy_from_slice(contents))
    }

    /// A PNG with a colour profile and a density, and its text, the time it
    /// was changed, a chunk of a program's own, and an Exif that says where,
    /// with what, and how it is turned, where `orientation` is given.
    fn png_with_text(orientation: Option<u16>) -> (Vec<u8>, DynamicImage) {
        let picture = grainy(6, 4, |x, _| 100 + x as u8 * 20);
        let mut written = Cursor::new(Vec::new());
        let mut encoder = image::codecs::png::PngEncoder::new(&mut written);
        encoder.set_icc_profile(profile()).unwrap();
        picture.write_with_encoder(encoder).unwrap();
        let mut png = Png::from_bytes(Bytes::from(written.into_inner())).unwrap();
        let mut said = vec![
            png_chunk(b"pHYs", &[0, 0, 0x0b, 0x13, 0, 0, 0x16, 0x26, 1]),
            png_chunk(b"tEXt", b"Author\0Someone"),
            png_chunk(b"zTXt", b"Comment\0\0x\x9c+\xce\xcfM\xcd\xcfK\x05\0\x15\xa0\x03\xd0"),
            png_chunk(b"iTXt", b"Software\0\0\0\0\0Photoshop"),
            png_chunk(b"tIME", &[0x07, 0xea, 11, 15, 14, 3, 22]),
            png_chunk(b"prVt", b"a remark of a program"),
        ];
        if let Some(orientation) = orientation {
            said.push(png_chunk(b"eXIf", &photograph_exif(orientation)));
        }
        png.chunks_mut().splice(1..1, said);
        (png.encoder().bytes().to_vec(), picture)
    }

    fn kinds(bytes: &[u8]) -> Vec<[u8; 4]> {
        Png::from_bytes(Bytes::copy_from_slice(bytes)).unwrap().chunks().iter().map(|c| c.kind()).collect()
    }

    #[test]
    fn a_png_loses_its_text_and_its_time_and_keeps_its_colours_its_density_and_its_picture() {
        let (original, picture) = png_with_text(None);
        assert!(String::from_utf8_lossy(&original).contains("Someone"));
        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        let kept = kinds(&made);
        for gone in [b"tEXt", b"zTXt", b"iTXt", b"tIME", b"eXIf", b"prVt"] {
            assert!(!kept.contains(gone), "{} is still there", String::from_utf8_lossy(gone));
        }
        assert!(kept.contains(b"iCCP") && kept.contains(b"pHYs"));
        let idat = |b: &[u8]| Png::from_bytes(Bytes::copy_from_slice(b)).unwrap().chunk_by_type(*b"IDAT").cloned();
        assert_eq!(idat(&made), idat(&original));
        assert_eq!(pixels(&made), picture);
        let mut decoder = image::codecs::png::PngDecoder::new(Cursor::new(&made)).unwrap();
        assert_eq!(decoder.icc_profile().unwrap(), Some(profile()));
    }

    #[test]
    fn a_png_that_says_it_is_to_be_turned_is_turned() {
        let (original, picture) = png_with_text(Some(6));
        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        let kept = kinds(&made);
        assert!(!kept.contains(b"eXIf") && !kept.contains(b"tEXt"));
        // Turned a quarter to the right, as the Exif said, with nothing left to say it.
        assert_eq!(pixels(&made).to_rgba8(), picture.rotate90().to_rgba8());
        let mut decoder = image::codecs::png::PngDecoder::new(Cursor::new(&made)).unwrap();
        assert_eq!(decoder.icc_profile().unwrap(), Some(profile()));
        assert_eq!(decoder.orientation().unwrap(), Orientation::NoTransforms);
        // The density across, as the picture now stands.
        let png = Png::from_bytes(Bytes::from(made)).unwrap();
        assert_eq!(png.chunk_by_type(*b"pHYs").unwrap().contents().as_ref(), &[0, 0, 0x16, 0x26, 0, 0, 0x0b, 0x13, 1]);
    }

    fn set_flag(webp: &mut WebP, flag: u8) {
        let head = webp.chunks_mut().iter_mut().find(|c| c.id() == webp::CHUNK_VP8X).unwrap();
        if let RiffContent::Data(data) = head.content_mut() {
            let mut flags = data.to_vec();
            flags[0] |= flag;
            *data = Bytes::from(flags);
        }
    }

    fn plain_webp(picture: &DynamicImage) -> WebP {
        let mut written = Cursor::new(Vec::new());
        picture.write_to(&mut written, ImageFormat::WebP).unwrap();
        WebP::from_bytes(Bytes::from(written.into_inner())).unwrap()
    }

    #[test]
    fn a_webp_loses_its_exif_and_xmp_and_keeps_its_profile_and_picture() {
        let picture = grainy(8, 6, |_, _| 255);
        let mut webp = plain_webp(&picture);
        webp.set_icc_profile(Some(Bytes::from(profile())));
        webp.set_exif(Some(Bytes::from(photograph_exif(1))));
        webp.chunks_mut().push(img_parts::riff::RiffChunk::new(
            webp::CHUNK_XMP,
            RiffContent::Data(Bytes::from_static(b"<x:xmpmeta><dc:creator>Someone</dc:creator></x:xmpmeta>")),
        ));
        set_flag(&mut webp, WEBP_XMP);
        let original = webp.encoder().bytes().to_vec();
        assert!(exif_of(&original).unwrap().contains(&Tag::GPSLatitude));

        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        assert!(exif_of(&made).is_none());
        let webp = WebP::from_bytes(Bytes::copy_from_slice(&made)).unwrap();
        assert!(!webp.has_chunk(webp::CHUNK_EXIF) && !webp.has_chunk(webp::CHUNK_XMP));
        let head = webp.chunk_by_id(webp::CHUNK_VP8X).unwrap().content().data().unwrap()[0];
        assert_eq!(head & (WEBP_EXIF | WEBP_XMP), 0);
        assert_eq!(webp.icc_profile(), Some(Bytes::from(profile())));
        let original = WebP::from_bytes(Bytes::from(original)).unwrap();
        assert_eq!(webp.chunk_by_id(webp::CHUNK_VP8L), original.chunk_by_id(webp::CHUNK_VP8L));
        assert_eq!(pixels(&made).to_rgba8(), picture.to_rgba8());
    }

    #[test]
    fn a_webp_that_says_it_is_to_be_turned_keeps_that_alone() {
        let mut webp = plain_webp(&grainy(8, 6, |_, _| 255));
        webp.set_exif(Some(Bytes::from(photograph_exif(8))));
        let made = without_details(&webp.encoder().bytes()).unwrap();
        says_nothing_of_where_or_with_what(&made);
        assert_eq!(exif_of(&made).unwrap(), vec![Tag::Orientation]);
        let mut decoder = image::codecs::webp::WebPDecoder::new(Cursor::new(&made)).unwrap();
        assert_eq!(decoder.orientation().unwrap(), Orientation::Rotate270);
    }

    #[test]
    fn a_gif_loses_its_remarks_and_its_xmp_and_keeps_how_often_it_is_played() {
        let picture = grainy(5, 4, |_, _| 255);
        let mut written = Vec::new();
        {
            let mut encoder = image::codecs::gif::GifEncoder::new(&mut written);
            encoder.set_repeat(image::codecs::gif::Repeat::Infinite).unwrap();
            encoder.encode_frame(image::Frame::new(picture.to_rgba8())).unwrap();
        }
        assert!(written.windows(11).any(|w| w == b"NETSCAPE2.0"));
        // A remark and an XMP after the screen and its colours.
        let flags = written[10];
        let at = 13 + if flags & 0x80 != 0 { 3 << ((flags & 7) + 1) } else { 0 };
        let mut said = vec![0x21, 0xfe, 19];
        said.extend_from_slice(b"a remark by Someone");
        said.push(0);
        said.extend_from_slice(&[0x21, 0xff, 11]);
        said.extend_from_slice(b"XMP DataXMP");
        let xmp = b"<x:xmpmeta><dc:creator>Someone</dc:creator></x:xmpmeta>";
        said.push(xmp.len() as u8);
        said.extend_from_slice(xmp);
        said.push(0);
        let mut original = written[..at].to_vec();
        original.extend(said);
        original.extend_from_slice(&written[at..]);
        assert_eq!(pixels(&original), pixels(&written));

        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        assert!(!made.windows(11).any(|w| w == b"XMP DataXMP"));
        assert!(made.windows(11).any(|w| w == b"NETSCAPE2.0"));
        assert_eq!(made, written);
    }

    #[test]
    fn a_tiff_is_written_again_without_its_tags_and_shows_the_same() {
        let picture = grainy(6, 4, |_, _| 255).to_rgb8();
        let mut fields = photograph_fields(1);
        fields.retain(|f| f.tag != Tag::Orientation);
        fields.extend([
            Field { tag: Tag::ImageWidth, ifd_num: In::PRIMARY, value: Value::Long(vec![6]) },
            Field { tag: Tag::ImageLength, ifd_num: In::PRIMARY, value: Value::Long(vec![4]) },
            Field { tag: Tag::BitsPerSample, ifd_num: In::PRIMARY, value: Value::Short(vec![8, 8, 8]) },
            Field { tag: Tag::Compression, ifd_num: In::PRIMARY, value: Value::Short(vec![1]) },
            Field { tag: Tag::PhotometricInterpretation, ifd_num: In::PRIMARY, value: Value::Short(vec![2]) },
            Field { tag: Tag::SamplesPerPixel, ifd_num: In::PRIMARY, value: Value::Short(vec![3]) },
            Field { tag: Tag::RowsPerStrip, ifd_num: In::PRIMARY, value: Value::Long(vec![4]) },
        ]);
        let strip = picture.as_raw().clone();
        let strips = [strip.as_slice()];
        let mut writer = Writer::new();
        for field in &fields {
            writer.push_field(field);
        }
        writer.set_strips(&strips, In::PRIMARY);
        let mut original = Cursor::new(Vec::new());
        writer.write(&mut original, true).unwrap();
        let original = original.into_inner();
        assert!(exif_of(&original).unwrap().contains(&Tag::Make));
        assert_eq!(pixels(&original).to_rgb8(), picture);

        let made = without_details(&original).unwrap();
        says_nothing_of_where_or_with_what(&made);
        assert_eq!(image::guess_format(&made).unwrap(), ImageFormat::Tiff);
        assert_eq!(pixels(&made).to_rgb8(), picture);
    }

    #[test]
    fn a_bmp_is_written_again_and_shows_the_same() {
        let picture = grainy(6, 4, |_, _| 255).to_rgb8();
        let mut original = Cursor::new(Vec::new());
        DynamicImage::ImageRgb8(picture.clone()).write_to(&mut original, ImageFormat::Bmp).unwrap();
        let made = without_details(&original.into_inner()).unwrap();
        assert_eq!(image::guess_format(&made).unwrap(), ImageFormat::Bmp);
        assert_eq!(pixels(&made).to_rgb8(), picture);
    }

    #[test]
    fn a_drawing_loses_its_remarks_its_metadata_and_what_inkscape_keeps_of_its_work() {
        let original = r##"<?xml version="1.0" encoding="UTF-8"?>
<!-- Created with Inkscape by Someone -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" width="120" height="80" sodipodi:docname="plate.svg" inkscape:export-filename="/home/someone/plates/plate.png" inkscape:version="1.4">
  <title>A circle</title>
  <metadata><rdf:RDF><cc:Work><dc:creator><cc:Agent><dc:title>Someone</dc:title></cc:Agent></dc:creator></cc:Work></rdf:RDF></metadata>
  <sodipodi:namedview id="view" pagecolor="#ffffff" inkscape:window-width="1920"/>
  <style><![CDATA[ circle { stroke: #000 } /* <metadata> */ ]]></style>
  <circle cx="60" cy="40" r="30" fill="#a33" inkscape:label="the circle" data-note='a > b'/>
</svg>
"##;
        let made = String::from_utf8(without_details(original.as_bytes()).unwrap()).unwrap();
        for gone in
            ["Someone", "someone", "plate.svg", "<metadata><rdf", "namedview", "inkscape:version", "inkscape:label"]
        {
            assert!(!made.contains(gone), "{gone} is still there:\n{made}");
        }
        for kept in [
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
            "<title>A circle</title>",
            "<![CDATA[ circle { stroke: #000 } /* <metadata> */ ]]>",
            "<circle cx=\"60\" cy=\"40\" r=\"30\" fill=\"#a33\" data-note='a > b'/>",
            "xmlns:inkscape=",
            "width=\"120\" height=\"80\">",
            "</svg>",
        ] {
            assert!(made.contains(kept), "{kept} is gone:\n{made}");
        }
        assert!(crate::library::figures::is_svg(made.as_bytes()));
    }

    #[test]
    fn a_photograph_in_a_drawing_says_nothing_of_itself_either() {
        use base64::Engine;
        let engine = base64::engine::general_purpose::STANDARD;
        let original = engine.encode(photograph(6));
        let (one, other) = original.split_at(100);
        // As Inkscape writes it, over several lines, and with what is no picture beside it.
        let drawing = format!(
            r#"<svg xmlns="http://www.w3.org/2000/svg"><style>@font-face {{ src: url(data:font/woff;base64,AAEC) }}</style><image width="9" href="data:image/jpeg;base64,{one}
 {other}"/><image href='data:image/png;base64,???'/></svg>"#
        );
        let made = String::from_utf8(without_details(drawing.as_bytes()).unwrap()).unwrap();
        let from = made.find("jpeg;base64,").unwrap() + 12;
        let written = &made[from..from + made[from..].find('"').unwrap()];
        assert_eq!(engine.decode(written).unwrap(), without_details(&photograph(6)).unwrap());
        for kept in ["url(data:font/woff;base64,AAEC)", "href='data:image/png;base64,???'/></svg>"] {
            assert!(made.contains(kept), "{made}");
        }
    }

    #[test]
    fn what_cannot_be_read_is_refused_and_never_passed_on() {
        assert!(without_details(b"nothing of a picture").is_err());
        // A JPEG that has no picture, and one cut short in its head.
        let mut no_picture = vec![0xff, 0xd8];
        no_picture.extend(segment(0xe1, &[b"Exif\0\0".as_slice(), &photograph_exif(1)].concat()));
        no_picture.extend_from_slice(&[0xff, 0xd9]);
        assert!(without_details(&no_picture).is_err());
        let photograph = photograph(1);
        assert!(without_details(&photograph[..first_scan(&photograph) - 10]).is_err());
        // A PNG cut short.
        let (png, _) = png_with_text(None);
        assert!(without_details(&png[..40]).is_err());
        // A GIF of no picture.
        assert!(without_details(b"GIF89a\x01\0\x01\0\0\0\0\x21\xfe\x05Hello\0\x3b").is_err());
    }
}
