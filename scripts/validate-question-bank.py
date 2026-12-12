#!/usr/bin/env python3
"""Validate data/questions-part2.json, data/questions-unit5-6-focus.json, and data/questions-part1-generated.json."""

from __future__ import annotations

import json
import pathlib
import re
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_FILES = [
    REPO_ROOT / "data" / "questions-part2.json",
    REPO_ROOT / "data" / "questions-unit5-6-focus.json",
    REPO_ROOT / "data" / "questions-part1-generated.json",
]

REQUIRED_TYPES: dict[str, type] = {
    "id": str,
    "source": str,
    "examFocus": bool,
    "priority": str,
    "weight": int,
    "set": str,
    "topic": str,
    "prompt": str,
    "options": list,
    "answerIndex": int,
    "preserveOptionOrder": bool,
    "explanation": str,
}

SPOILER_RE = re.compile(
    r"(\[RA THI|theo ngữ pháp|theo ghi chú|Cô dặn|Cô nhấn mạnh|Đáp án\s+[A-D])", re.I
)
OPT_PREFIX_RE = re.compile(r"^[A-D]\.\s")
LETTER_REF_RE = re.compile(r"\b[A-D]\s*(?:&|and)\s*[A-D]\b", re.I)
EXPLANATION_LETTER_RE = re.compile(
    r"(?:(?:[Đđ]áp án|chọn|tô|answer|option|choose|→|:)\s*[A-D]\b|\b[A-D]\.\s|\b[B-D]\b)",
    re.UNICODE,
)


def validate() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    all_ids: set[str] = set()
    all_prompts: dict[str, str] = {}
    all_items: list[dict] = []

    for path in DATA_FILES:
        if not path.exists():
            errors.append(f"Missing data file: {path}")
            continue
        try:
            items = json.loads(path.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"Invalid JSON in {path.name}: {exc}")
            continue

        if not isinstance(items, list) or not items:
            errors.append(f"{path.name} must be a non-empty JSON array")
            continue

        local_prompts: set[str] = set()
        for i, q in enumerate(items):
            loc = f"{path.name}[{i}] ({q.get('id', '?')})"
            if not isinstance(q, dict):
                errors.append(f"{loc}: item must be an object")
                continue

            for key, expected_type in REQUIRED_TYPES.items():
                if key not in q:
                    errors.append(f"{loc}: missing key '{key}'")
                elif expected_type is int and isinstance(q[key], bool):
                    errors.append(f"{loc}: '{key}' must be int, not bool")
                elif not isinstance(q[key], expected_type):
                    errors.append(
                        f"{loc}: '{key}' expected {expected_type.__name__}, got {type(q[key]).__name__}"
                    )

            qid = q.get("id", "")
            if not qid:
                errors.append(f"{loc}: empty id")
            elif qid in all_ids:
                errors.append(f"{loc}: duplicate id '{qid}'")
            all_ids.add(qid)

            prompt = q.get("prompt", "")
            if not prompt.strip():
                errors.append(f"{loc}: empty prompt")
            if SPOILER_RE.search(prompt):
                errors.append(f"{loc}: spoiler/tag leaked in prompt: {prompt}")

            norm_p = re.sub(r"\s+", " ", prompt).strip().lower()
            if norm_p in local_prompts:
                errors.append(f"{loc}: duplicate prompt within {path.name}")
            elif norm_p in all_prompts:
                warnings.append(
                    f"{loc}: cross-file prompt matches {all_prompts[norm_p]}"
                )
            local_prompts.add(norm_p)
            all_prompts.setdefault(norm_p, qid)

            opts = q.get("options", [])
            if len(opts) != 4:
                errors.append(f"{loc}: expected 4 options, got {len(opts)}")
            else:
                norm_opts = []
                for oi, opt in enumerate(opts):
                    if not isinstance(opt, str) or not opt.strip():
                        errors.append(f"{loc}: option {oi} is empty")
                        continue
                    if OPT_PREFIX_RE.match(opt):
                        errors.append(f"{loc}: option {oi} still has prefix: {opt}")
                    if SPOILER_RE.search(opt):
                        errors.append(f"{loc}: spoiler leaked in option {oi}: {opt}")
                    if LETTER_REF_RE.search(opt) and not q.get("preserveOptionOrder"):
                        errors.append(
                            f"{loc}: option {oi} references letters ('{opt}') without preserveOptionOrder=true"
                        )
                    norm_opts.append(opt.strip().lower())
                if len(set(norm_opts)) != 4:
                    errors.append(f"{loc}: duplicate options in {opts}")

            ans = q.get("answerIndex")
            if not isinstance(ans, int) or isinstance(ans, bool) or not (0 <= ans <= 3):
                errors.append(f"{loc}: answerIndex out of range 0..3: {ans}")

            exp = q.get("explanation", "")
            if not isinstance(exp, str) or not exp.strip():
                errors.append(f"{loc}: explanation must be a non-empty string")
            elif (
                not q.get("preserveOptionOrder")
                and EXPLANATION_LETTER_RE.search(exp)
            ):
                errors.append(
                    f"{loc}: explanation references option letter without preserveOptionOrder=true: {exp}"
                )

            src = q.get("source")
            ef = q.get("examFocus")
            prio = q.get("priority")
            w = q.get("weight")
            if src == "part2":
                if ef is True and (w != 5 or prio != "exam-focus"):
                    errors.append(f"{loc}: part2 examFocus must have weight=5, priority='exam-focus'")
                if ef is False and (w != 3 or prio != "high"):
                    errors.append(f"{loc}: part2 non-examFocus must have weight=3, priority='high'")
            elif src == "unit5_6_focus":
                if ef is not True or w != 3 or prio != "exam-focus":
                    errors.append(
                        f"{loc}: unit5_6_focus must have examFocus=true, weight=3, priority='exam-focus'"
                    )
            elif src == "part1_generated":
                if ef is not False or w != 1 or prio != "practice":
                    errors.append(
                        f"{loc}: part1_generated must have examFocus=false, weight=1, priority='practice'"
                    )
            else:
                errors.append(f"{loc}: unknown source '{src}'")

            all_items.append(q)

    # Summary statistics (two-stage pool sampling: 80% Exam Pool / 20% Part 1 variants)
    exam_pool_prob = 0.80
    part1_pool_prob = 0.20

    t_focus = [q for q in all_items if q["source"] == "part2" and q["examFocus"]]
    t_high = [q for q in all_items if q["source"] == "part2" and not q["examFocus"]]
    t_u56 = [q for q in all_items if q["source"] == "unit5_6_focus"]
    t_exam = t_focus + t_high + t_u56
    t_p1 = [q for q in all_items if q["source"] == "part1_generated"]

    w_focus = sum(q["weight"] for q in t_focus)
    w_high = sum(q["weight"] for q in t_high)
    w_u56 = sum(q["weight"] for q in t_u56)
    w_exam = (w_focus + w_high + w_u56) or 1
    w_p1 = sum(q["weight"] for q in t_p1)

    p_focus = 100.0 * exam_pool_prob * (w_focus / w_exam)
    p_high = 100.0 * exam_pool_prob * (w_high / w_exam)
    p_u56 = 100.0 * exam_pool_prob * (w_u56 / w_exam)
    p_exam = 100.0 * exam_pool_prob
    p_p1 = 100.0 * part1_pool_prob

    print("=== QUESTION BANK SUMMARY (Two-stage: 80% Exam Pool / 20% Part 1) ===")
    for label, count, gw, pct in [
        ("Part 2 [RA THI]       (weight=5)", len(t_focus), w_focus, p_focus),
        ("Part 2 other          (weight=3)", len(t_high), w_high, p_high),
        ("Unit 5-6 Zoom [RA THI](weight=3)", len(t_u56), w_u56, p_u56),
        ("Exam Pool TOTAL                 ", len(t_exam), w_exam, p_exam),
        ("Part 1 variants       (weight=1)", len(t_p1), w_p1, p_p1),
        ("ALL QUESTIONS                   ", len(all_items), w_exam + w_p1, p_exam + p_p1),
    ]:
        print(f"  {label}: {count:3d} questions | pool weight = {gw:4d} | effective = {pct:5.1f}%")

    if warnings:
        print(f"\nWarnings ({len(warnings)}):")
        for w in warnings:
            print(" -", w)

    if errors:
        print(f"\nERRORS ({len(errors)}):")
        for e in errors:
            print(" -", e)
        return 1

    print("\nValidation PASSED: 0 errors.")
    return 0


if __name__ == "__main__":
    sys.exit(validate())
