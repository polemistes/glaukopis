//! A file of Word or Writer as what it is, an archive of files: read, some
//! of them written anew, and put together again.

use std::io::{Cursor, Read, Write};

use crate::error::{Error, Result};
use crate::tr;

pub(crate) fn xml(text: &str) -> String {
    text.replace('&', "&amp;").replace('<', "&lt;").replace('>', "&gt;").replace('"', "&quot;")
}

fn zip_error(e: zip::result::ZipError) -> Error {
    Error::invalid(tr!("core-export-pattern-unreadable", error = e.to_string()))
}

/// Reads a zip, lets `change` alter, add or drop files, and writes it again.
pub(crate) fn rewrite(
    source: &[u8],
    mut change: impl FnMut(&mut Vec<(String, Vec<u8>)>) -> Result<()>,
) -> Result<Vec<u8>> {
    let mut archive = zip::ZipArchive::new(Cursor::new(source)).map_err(zip_error)?;
    let mut files: Vec<(String, Vec<u8>)> = Vec::with_capacity(archive.len());
    for i in 0..archive.len() {
        let mut file = archive.by_index(i).map_err(zip_error)?;
        if file.is_dir() {
            continue;
        }
        let mut bytes = Vec::with_capacity(file.size() as usize);
        file.read_to_end(&mut bytes).map_err(|e| Error::io(tr!("core-export-pattern-reading"), e))?;
        files.push((file.name().to_owned(), bytes));
    }
    change(&mut files)?;

    let mut out = zip::ZipWriter::new(Cursor::new(Vec::new()));
    // `mimetype` must come first in an ODT, and must not be compressed.
    files.sort_by_key(|(name, _)| name != "mimetype");
    for (name, bytes) in &files {
        let method = if name == "mimetype" { zip::CompressionMethod::Stored } else { zip::CompressionMethod::Deflated };
        let options = zip::write::SimpleFileOptions::default().compression_method(method);
        out.start_file(name.as_str(), options).map_err(zip_error)?;
        out.write_all(bytes).map_err(|e| Error::io(tr!("core-export-pattern-writing"), e))?;
    }
    Ok(out.finish().map_err(zip_error)?.into_inner())
}

pub(crate) fn put(files: &mut Vec<(String, Vec<u8>)>, name: &str, content: String) {
    put_bytes(files, name, content.as_bytes());
}

pub(crate) fn put_bytes(files: &mut Vec<(String, Vec<u8>)>, name: &str, content: &[u8]) {
    match files.iter_mut().find(|(n, _)| n == name) {
        Some(f) => f.1 = content.to_vec(),
        None => files.push((name.to_owned(), content.to_vec())),
    }
}

pub(crate) fn text_of(files: &[(String, Vec<u8>)], name: &str) -> Result<String> {
    files
        .iter()
        .find(|(n, _)| n == name)
        .map(|(_, b)| String::from_utf8_lossy(b).into_owned())
        .ok_or_else(|| Error::invalid(tr!("core-export-pattern-lacks", name = name)))
}
