//! A font of a writer's own, which no computer has. Shared by the tests of the core and those beside it.

/// What [`renamed`] calls a font, which no computer has one of.
pub const OWN: &str = "Own Letters X";

/// A font with another name in its file, as one of a writer's own: of
/// Courier Prime, whose name is as long.
pub fn renamed(file: &std::path::Path) -> Vec<u8> {
    let mut bytes = std::fs::read(file).unwrap();
    for (from, to) in [("Courier Prime", OWN), ("CourierPrime", "OwnLettersXY")] {
        assert_eq!(from.len(), to.len());
        let wide = |text: &str| text.encode_utf16().flat_map(u16::to_be_bytes).collect::<Vec<u8>>();
        for (from, to) in [(from.as_bytes().to_vec(), to.as_bytes().to_vec()), (wide(from), wide(to))] {
            let mut at = 0;
            while let Some(found) = bytes[at..].windows(from.len()).position(|of| of == from) {
                bytes[at + found..at + found + to.len()].copy_from_slice(&to);
                at += found + to.len();
            }
        }
    }
    bytes
}
