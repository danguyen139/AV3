#!/usr/bin/env python3
"""Extract the AN3 study guide PDF into clean, reusable Markdown archives.

Outputs:
  - data/source/an3-part1-lessons.md
  - data/source/an3-part2-exam-bank.md
"""

from __future__ import annotations

import argparse
import pathlib
import re
from typing import Iterable

import fitz

DEFAULT_PDF_PATH = pathlib.Path(
    r"C:\Users\dangu\Downloads\Tổng hợp bài học và bài tập AN3.pdf"
)
REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "data" / "source"

PART2_MARKER = "PHẦN 2: TOÀN BỘ CÂU HỎI TRẮC NGHIỆM"


def _is_bold_span(span: dict) -> bool:
    font = span.get("font", "")
    flags = span.get("flags", 0)
    return bool(flags & 16) or ("Bold" in font)


def _format_line_spans(spans: Iterable[dict]) -> str:
    """Coalesce adjacent spans with identical bold state into clean Markdown."""
    runs: list[tuple[bool, str]] = []
    for span in spans:
        text = span.get("text", "")
        if not text:
            continue
        bold = _is_bold_span(span)
        if runs and runs[-1][0] == bold:
            runs[-1] = (bold, runs[-1][1] + text)
        else:
            runs.append((bold, text))

    out: list[str] = []
    for bold, text in runs:
        if bold and text.strip():
            leading = text[: len(text) - len(text.lstrip())]
            trailing = text[len(text.rstrip()) :]
            core = text.strip()
            out.append(f"{leading}**{core}**{trailing}")
        else:
            out.append(text)
    line = "".join(out).strip()
    # Collapse accidental adjacent bold markers like "**D.** **Algebra**" -> "**D. Algebra**"
    line = re.sub(r"\*\*\s+\*\*", " ", line)
    line = re.sub(r"\*\*\*\*", "", line)
    return line


def _extract_page_blocks(page: fitz.Page) -> list[dict]:
    """Return text blocks with bbox and Markdown-formatted lines."""
    data = page.get_text("dict")
    blocks: list[dict] = []
    for b in data.get("blocks", []):
        if b.get("type") != 0:
            continue
        lines: list[str] = []
        for ln in b.get("lines", []):
            txt = _format_line_spans(ln.get("spans", []))
            if txt:
                lines.append(txt)
        if not lines:
            continue
        blocks.append(
            {
                "x0": b["bbox"][0],
                "y0": b["bbox"][1],
                "x1": b["bbox"][2],
                "y1": b["bbox"][3],
                "lines": lines,
                "text": "\n".join(lines),
            }
        )
    return blocks


def _join_wrapped_lines(lines: list[str]) -> str:
    """Join PDF soft-wrapped lines while preserving bullet/numbered items."""
    joined: list[str] = []
    for line in lines:
        if not joined:
            joined.append(line)
            continue
        is_new_item = bool(
            re.match(r"^(?:•|-|\*|→|Ex:|VD:|Ví dụ:|Active|Passive|\d+[.)]|[a-d]\))\s*", line)
        )
        if is_new_item:
            joined.append(line)
        else:
            prev = joined[-1]
            # Merge hyphenated line break only if unambiguous, otherwise join with space
            if prev.endswith("-") and not prev.endswith(" -"):
                joined[-1] = prev + line
            else:
                joined[-1] = f"{prev} {line}"
    out = "\n".join(joined)
    out = re.sub(r"\*\*\s+\*\*", " ", out)
    return out


def _group_blocks_into_rows(blocks: list[dict], y_tol: float = 14.0) -> list[list[dict]]:
    """Group side-by-side column blocks sharing a similar starting y0."""
    sorted_blocks = sorted(blocks, key=lambda b: (round(b["y0"], 1), round(b["x0"], 1)))
    rows: list[list[dict]] = []
    for blk in sorted_blocks:
        if (
            rows
            and abs(blk["y0"] - rows[-1][0]["y0"]) <= y_tol
            and blk["x0"] > rows[-1][-1]["x1"] - 8
        ):
            rows[-1].append(blk)
        else:
            rows.append([blk])
    return rows


def _format_part1_row(row: list[dict]) -> str:
    """Format a row of 1..3 blocks into clean Markdown prose, headings, or bullets."""
    if len(row) == 1:
        blk = row[0]
        raw = _join_wrapped_lines(blk["lines"])
        plain = re.sub(r"\*\*", "", raw).strip()
        if re.match(r"^BÀI\s+\d+\s*:", plain):
            return f"\n## {plain}\n"
        if re.match(r"^\d+\.\s+(Từ vựng|Từ đồng nghĩa|Hệ thống|Bài tập|Ngữ pháp|Luyện nói)", plain):
            return f"\n### {plain}\n"
        if plain.startswith(("PHẦN 1:", "TỔNG HỢP ")):
            return f"\n## {plain}\n"
        # Convert bullet symbol • to Markdown -
        formatted_lines = []
        for ln in raw.splitlines():
            ln_s = ln.strip()
            if ln_s.startswith("•"):
                formatted_lines.append(f"- {ln_s[1:].strip()}")
            else:
                formatted_lines.append(ln_s)
        return "\n".join(formatted_lines)

    # Multi-column row from PDF table: format cleanly as structured entry
    cols = [_join_wrapped_lines(b["lines"]) for b in row]
    # Skip repeated table header text if it's purely header labels
    header_joined = " | ".join(re.sub(r"\*\*", "", c).replace("\n", " ").strip() for c in cols)
    known_headers = (
        "Từ vựng | Định nghĩa",
        "Cặp từ đồng nghĩa",
        "Tên Thì | Công thức",
        "Từ vựng / Phiên âm",
        "Cấu trúc | Danh sách",
        "CÓ 'THE' | KHÔNG 'THE'",
        "Nhóm từ vựng | Chi tiết",
        "Mục ngữ pháp | Công thức",
        "Từ vựng / Cụm từ | Nghĩa",
        "Dạng công thức | Cấu trúc",
        "Cấu trúc Past Modals | Cách dùng",
    )
    if any(header_joined.startswith(h) for h in known_headers):
        return f"\n**[{header_joined}]**\n"

    if len(cols) == 2 and cols[0].startswith(("1.", "2.", "3.", "4.", "5.", "6.", "7.", "8.", "9.", "10.", "11.", "12.", "13.")) and "Ex:" in cols[0] and "Ex:" in cols[1]:
        # Side-by-side "CÓ THE" vs "KHÔNG THE" comparison blocks
        left = cols[0].replace("\n", " ")
        right = cols[1].replace("\n", " ")
        return f"- **Có `the`:** {left}\n- **Không `the` (Ø):** {right}"

    left = re.sub(r"\s*\n\s*", " ", cols[0]).strip()
    rest_parts = []
    for c in cols[1:]:
        lines = [ln.strip() for ln in c.splitlines() if ln.strip()]
        cleaned = []
        for ln in lines:
            if ln.startswith("•"):
                cleaned.append(f"  - {ln[1:].strip()}")
            else:
                cleaned.append(f"  - {ln}" if len(lines) > 1 else ln)
        rest_parts.append("\n".join(cleaned))

    if len(rest_parts) == 1 and "\n" not in rest_parts[0]:
        return f"- **{re.sub(r'\*\*', '', left)}**: {rest_parts[0]}"
    body = "\n".join(rest_parts)
    return f"- **{re.sub(r'\*\*', '', left)}**\n{body}"


def build_part1_markdown(doc: fitz.Document) -> str:
    sections: list[str] = [
        "# Tài liệu ôn thi Tiếng Anh 3 (AN3) — Phần 1: Kiến thức trọng tâm & Bài tập",
        "",
        "> Nguồn trích xuất từ `Tổng hợp bài học và bài tập AN3.pdf` (Trang 1–18).",
        "",
    ]
    stopped = False
    for pno in range(len(doc)):
        if stopped:
            break
        page = doc[pno]
        blocks = _extract_page_blocks(page)
        page_blocks: list[dict] = []
        for blk in blocks:
            plain = re.sub(r"\*\*", "", blk["text"])
            if PART2_MARKER in plain:
                stopped = True
                break
            page_blocks.append(blk)

        if not page_blocks:
            continue
        sections.append(f"<!-- Trang {pno + 1} -->")
        for row in _group_blocks_into_rows(page_blocks):
            rendered = _format_part1_row(row)
            if rendered.strip():
                sections.append(rendered)
        sections.append("")

    text = "\n".join(sections)
    text = re.sub(r"\n{3,}", "\n\n", text).strip() + "\n"
    return text


def build_part2_markdown(doc: fitz.Document) -> str:
    """Extract Part 2 pages verbatim with clean bold-answer preservation."""
    raw_lines: list[str] = []
    capturing = False
    for pno in range(len(doc)):
        page = doc[pno]
        for blk in _extract_page_blocks(page):
            plain = re.sub(r"\*\*", "", blk["text"])
            if not capturing:
                if PART2_MARKER in plain:
                    capturing = True
                else:
                    continue
            for ln in blk["lines"]:
                raw_lines.append(ln)

    # Group lines cleanly into sets, notes, and numbered questions
    out: list[str] = [
        "# Tài liệu ôn thi Tiếng Anh 3 (AN3) — Phần 2: Ngân hàng câu hỏi trắc nghiệm & Đáp án tô đậm",
        "",
        "> Nguồn trích xuất từ `Tổng hợp bài học và bài tập AN3.pdf` (Trang 18–31).",
        "> Đáp án đúng được giữ nguyên định dạng in đậm (`**...**`) từ tài liệu gốc.",
        "",
    ]

    item_start_re = re.compile(r"^(?:\*\*)?\d+\.\s")
    option_start_re = re.compile(r"^(?:\*\*)?[A-D]\.\s")
    set_heading_re = re.compile(r"^\*\*BỘ ĐỀ\s+\d+:")

    buffer: list[str] = []

    def flush_buffer() -> None:
        if not buffer:
            return
        merged = " ".join(buffer)
        merged = re.sub(r"\*\*\s+\*\*", " ", merged)
        merged = re.sub(r"\*\*\*\*", "", merged)
        merged = re.sub(r"\s{2,}", " ", merged).strip()
        out.append(merged)
        buffer.clear()

    for line in raw_lines:
        plain = re.sub(r"\*\*", "", line).strip()
        if PART2_MARKER in plain:
            flush_buffer()
            continue
        if set_heading_re.match(line):
            flush_buffer()
            out.append("")
            out.append(f"## {plain}")
            out.append("")
            continue
        if plain.startswith(("PHẠM VI CÂU HỎI", "CÁC CÂU ", "Lưu ý:", "(Tất cả câu")):
            flush_buffer()
            buffer.append(line)
            continue
        if item_start_re.match(line):
            flush_buffer()
            buffer.append(line)
            continue
        if option_start_re.match(line) and buffer:
            # Separate prompt line from options line for crisp readability
            prompt_text = " ".join(buffer)
            prompt_text = re.sub(r"\*\*\s+\*\*", " ", prompt_text)
            prompt_text = re.sub(r"\s{2,}", " ", prompt_text).strip()
            out.append(prompt_text)
            buffer.clear()
            buffer.append("  " + line)
            continue
        buffer.append(line)

    flush_buffer()
    text = "\n".join(out)
    text = re.sub(r"\*\*\s+\*\*", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text).strip() + "\n"
    return text


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract AN3 PDF to Markdown.")
    parser.add_argument(
        "pdf_path",
        nargs="?",
        default=str(DEFAULT_PDF_PATH),
        help="Path to the source AN3 PDF file.",
    )
    args = parser.parse_args()
    pdf_path = pathlib.Path(args.pdf_path)
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF not found: {pdf_path}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(pdf_path)

    part1_md = build_part1_markdown(doc)
    part2_md = build_part2_markdown(doc)

    part1_out = OUT_DIR / "an3-part1-lessons.md"
    part2_out = OUT_DIR / "an3-part2-exam-bank.md"
    part1_out.write_text(part1_md, encoding="utf-8")
    part2_out.write_text(part2_md, encoding="utf-8")

    q_count = len(re.findall(r"^\d+\.\s", part2_md, flags=re.MULTILINE))
    print(f"Wrote {part1_out} ({len(part1_md.splitlines())} lines)")
    print(f"Wrote {part2_out} ({len(part2_md.splitlines())} lines, {q_count} numbered items)")


if __name__ == "__main__":
    main()
