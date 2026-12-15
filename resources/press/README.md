# The profiles of printing presses that come with Glaukopis

A profile says how a press prints on a kind of paper, so that the colours of a
document can be made the inks of that press where a PDF is made for it
(`crates/core/src/pages/pdf/press.rs`). Each is named here by its file without
`.icc`.

They are the profiles of presses of the colord project, all thirteen of them, as
they are, not one changed: taken on 2026-12-15 from colord 1.4.8 as Arch Linux
has it (`/usr/share/color/icc/colord/`), whose sources are
<https://github.com/hughsie/colord>. colord made them from the measurements that
are published of each standard (`cd-create-profile`), and each says of itself that
it is under CC0, free of known copyright restrictions (CC0 1.0 Universal,
<https://creativecommons.org/publicdomain/zero/1.0/>). The owner chose them on
2026-12-15 (`docs/plans/typesetting-anew/plan.md`, at its end).

| File | What it is for |
| --- | --- |
| `FOGRA39L_coated.icc` | Offset on coated paper, the usual in Europe (ISO 12647-2) |
| `FOGRA27L_coated.icc` | The same, the older standard |
| `FOGRA47L_uncoated.icc` | Offset on uncoated paper |
| `FOGRA29L_uncoated.icc` | The same, the older standard |
| `FOGRA30L_uncoated_yellowish.icc` | Offset on uncoated paper that is a little yellow |
| `FOGRA28L_webcoated.icc` | Web offset on coated paper, as magazines are printed |
| `FOGRA45L_lwc.icc` | Web offset on lightweight coated paper |
| `FOGRA40L_SC_paper.icc` | Rotogravure on supercalendered paper, as magazines are printed |
| `IFRA26S_2004_newsprint.icc` | Newspapers, in Europe |
| `SNAP_TR002_newsprint.icc` | Newspapers, in North America |
| `GRACoL_TR006_coated.icc` | Sheet-fed offset on coated paper, in North America |
| `SWOP_TR003_coated_3.icc` | Web offset on coated paper, in North America |
| `SWOP_TR005_coated_5.icc` | The same, on paper of a lower grade |

The newer European profiles (PSO v3, FOGRA51 and FOGRA52) are the European Color
Initiative's, which may not be passed on without its written permission, and are
not among them. A printer that wants another profile sends it, and the writer
adds it to the document, which carries it.
