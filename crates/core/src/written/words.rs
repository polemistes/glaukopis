//! The words of a text, as they are counted.

fn is_word_char(c: char) -> bool {
    c.is_alphabetic() || c.is_numeric() || unicode_normalization::char::is_combining_mark(c)
}

/// The words of a text, as the application counts them: letters, digits
/// and the marks set on them, in runs, with apostrophes and hyphens inside
/// them. The marks belong to the word: a vowel sign of Hindi, the vowels
/// of Arabic and Hebrew and an accent written apart from its letter would
/// otherwise end the word at every syllable. The page counts by the same
/// rule (`countWords` in src/lib/project/model/text.ts), and both are
/// tested against the texts of tests/fixtures/words.json.
pub fn count_words(text: &str) -> usize {
    let chars: Vec<char> = text.chars().collect();
    let mut count = 0;
    let mut i = 0;
    while i < chars.len() {
        if !is_word_char(chars[i]) {
            i += 1;
            continue;
        }
        count += 1;
        while i < chars.len() {
            if is_word_char(chars[i]) {
                i += 1;
            } else if matches!(chars[i], '\'' | '’' | '-') && chars.get(i + 1).is_some_and(|c| is_word_char(*c)) {
                i += 2;
            } else {
                break;
            }
        }
    }
    count
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn words_are_counted_as_the_application_counts_them() {
        // The same texts as the test of `countWords` in src/lib/project/model/text.test.ts:
        // the two must count alike.
        let cases: Vec<(String, usize)> =
            serde_json::from_str(include_str!("../../tests/fixtures/words.json")).unwrap();
        for (text, words) in cases {
            assert_eq!(count_words(&text), words, "{text:?}");
        }
    }
}
