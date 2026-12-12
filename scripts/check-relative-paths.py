#!/usr/bin/env python3
"""Verify all asset/module/data references use valid relative paths for GitHub Pages (/AV3/)."""

from __future__ import annotations

import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
ALLOWED_EXTERNAL_PREFIXES = (
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "http://www.w3.org/2000/svg",
)

HTML_ATTR_RE = re.compile(r"""(?:href|src)=["']([^"']+)["']""")
CSS_URL_RE = re.compile(r"""url\(["']?([^"')]+)["']?\)""")
JS_IMPORT_RE = re.compile(r"""^\s*import\s+[^'"]*['"]([^'"]+)['"]""", re.M)
JS_FETCH_RE = re.compile(r"""(?:fetch|PATH)\s*(?:\(|=)\s*['"]([^'"]+)['"]""")


def is_allowed_external(target: str) -> bool:
    return target.startswith(ALLOWED_EXTERNAL_PREFIXES)


def check_target(
    source_file: pathlib.Path,
    target: str,
    resolve_from_root: bool,
    errors: list[str],
) -> None:
    rel_src = source_file.relative_to(REPO_ROOT).as_posix()
    if not target or target.startswith("#") or target.startswith("data:"):
        return
    if is_allowed_external(target):
        return
    if target.startswith("//"):
        errors.append(f"{rel_src}: protocol-relative URL forbidden: {target}")
        return
    if target.startswith("/"):
        errors.append(f"{rel_src}: root-relative path forbidden for /AV3/ hosting: {target}")
        return
    if re.match(r"^(?:file:|https?://(?:localhost|127\.0\.0\.1))", target, re.I):
        errors.append(f"{rel_src}: local/absolute URL forbidden: {target}")
        return
    if re.match(r"^https?://", target, re.I):
        errors.append(f"{rel_src}: unallowlisted external URL: {target}")
        return

    clean_target = target.split("?", 1)[0].split("#", 1)[0]
    base_dir = REPO_ROOT if resolve_from_root else source_file.parent
    resolved = (base_dir / clean_target).resolve()
    try:
        resolved.relative_to(REPO_ROOT)
    except ValueError:
        errors.append(f"{rel_src}: path escapes repo root: {target}")
        return

    if not resolved.exists():
        errors.append(f"{rel_src}: missing target '{target}' (resolved {resolved})")


def main() -> int:
    errors: list[str] = []

    index_file = REPO_ROOT / "index.html"
    html_text = index_file.read_text(encoding="utf-8")
    for match in HTML_ATTR_RE.finditer(html_text):
        check_target(index_file, match.group(1).strip(), False, errors)

    for css_file in sorted((REPO_ROOT / "css").glob("*.css")):
        css_text = css_file.read_text(encoding="utf-8")
        for match in CSS_URL_RE.finditer(css_text):
            check_target(css_file, match.group(1).strip(), False, errors)

    for js_file in sorted((REPO_ROOT / "js").glob("*.js")):
        js_text = js_file.read_text(encoding="utf-8")
        for match in JS_IMPORT_RE.finditer(js_text):
            check_target(js_file, match.group(1).strip(), False, errors)
        for match in JS_FETCH_RE.finditer(js_text):
            target = match.group(1).strip()
            if target.startswith("./") or target.startswith("../") or target.startswith("/"):
                check_target(js_file, target, True, errors)

    if errors:
        print(f"Relative path check FAILED ({len(errors)} errors):")
        for err in errors:
            print(" -", err)
        return 1

    print("Relative path check PASSED: 0 errors.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
