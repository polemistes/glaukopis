//! What the trial found: values by name for the JSON, and readable lines.

use serde_json::{Map, Value};
use std::path::Path;

#[derive(Default)]
pub struct Report {
    values: Map<String, Value>,
    lines: Vec<String>,
}

impl Report {
    pub fn set(&mut self, name: &str, value: impl Into<Value>) {
        self.values.insert(name.to_string(), value.into());
    }

    pub fn say(&mut self, line: impl Into<String>) {
        let line = line.into();
        eprintln!("{line}");
        self.lines.push(line);
    }

    /// Prints the lines and the JSON, and writes both beside each other
    /// where a path was given.
    pub fn finish(mut self, path: Option<&Path>) {
        self.values.insert(
            "lines".to_string(),
            Value::from(self.lines.iter().map(|l| Value::from(l.as_str())).collect::<Vec<_>>()),
        );
        let json = serde_json::to_string_pretty(&Value::Object(self.values)).unwrap_or_default();
        let text = self.lines.join("\n") + "\n";
        println!("{text}");
        println!("{json}");
        if let Some(path) = path {
            if let Err(e) = std::fs::write(path, &json) {
                eprintln!("try-screen: the report could not be written to {}: {e}", path.display());
            }
            let _ = std::fs::write(path.with_extension("txt"), &text);
        }
    }
}

/// Milliseconds since `start`, to a tenth.
pub fn ms(start: std::time::Instant) -> f64 {
    (start.elapsed().as_secs_f64() * 10_000.0).round() / 10.0
}
