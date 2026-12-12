#!/usr/bin/env python3
"""Parse data/source/an3-part2-exam-bank.md into data/questions-part2.json.

Reads exclusively from the extracted Markdown archive (no PDF dependency).
"""

from __future__ import annotations

import json
import pathlib
import re

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
MD_PATH = REPO_ROOT / "data" / "source" / "an3-part2-exam-bank.md"
OUT_PATH = REPO_ROOT / "data" / "questions-part2.json"

SET_RE = re.compile(r"^##\s+BỘ ĐỀ\s+(\d+)\s*:")
PROMPT_RE = re.compile(r"^(\d+)\.\s+(.*)$")
OPT_SPLIT_RE = re.compile(r"\s*\|\s*")
OPT_ITEM_RE = re.compile(r"^(?:\*\*)?([A-D])\.\s*(.+)$")

TEACHER_NOTE_RE = re.compile(
    r"\s*\(((?:Cô dặn|Cô nhấn mạnh|Ghi chú|Ví dụ trọng tâm|Ảnh đáp án gốc)[^)]*)\)\s*$"
)
OPTION_HINT_RE = re.compile(r"\s*\((?:theo ngữ pháp|theo ghi chú của cô)\)\s*", re.I)
EXPLANATION_EN: dict[str, str] = {
    "p2-s1-01": "Past Simple Passive (specific past year: in 1945).",
    "p2-s1-02": "Past Simple Passive: was/were + past participle (awarded).",
    "p2-s1-03": "Present Simple Passive (habitual action: every day).",
    "p2-s1-04": "Present Simple Passive (regular schedule: 5 days a week).",
    "p2-s1-05": "Past Simple Passive (specific past time: 5 days ago).",
    "p2-s1-06": "Present Simple Passive (repeated event: every weekend).",
    "p2-s1-07": "Present Simple Passive: is/are + sold.",
    "p2-s1-08": "Past Simple Passive: was/were + sold.",
    "p2-s1-09": "Time clause: As soon as he arrived in New York.",
    "p2-s1-10": "Interrupted past action: Past Continuous + when + Past Simple.",
    "p2-s1-11": "Structure: On + V-ing = as soon as (hearing the news).",
    "p2-s1-12": "Time clause: Before cooking, he washes his hands thoroughly.",
    "p2-s1-13": "Time clause: Garnish the dish after finishing it.",
    "p2-s1-14": "Time clause: Once they melt, add salt and green peppercorns.",
    "p2-s1-15": "Bake (v): cook in an oven using dry heat (bread, cakes).",
    "p2-s1-16": "Roast beef: beef cooked in an oven or over a fire.",
    "p2-s1-17": "Boiled eggs: cooked in boiling water without oil.",
    "p2-s1-18": "Fried potato: cooked in hot oil.",
    "p2-s1-19": "Salty (adj): containing a lot of salt (not recommended for heart patients).",
    "p2-s1-20": "Course key notes \"spicy\" (some school answer sheets accept \"sour\"; \"spicy\" is marked primary).",
    "p2-s1-21": "Spicy (adj): hot and strongly flavored with spices (Thai food).",
    "p2-s1-22": "Bland (adj): lacking strong flavor; tasteless.",
    "p2-s1-23": "Sweet (adj): having a pleasant, sugary taste.",
    "p2-s1-24": "Chewy (adj): requiring prolonged chewing; tough.",
    "p2-s1-25": "Sticky rice: glutinous rice that sticks together when cooked.",
    "p2-s1-26": "Crunchy (adj): crisp and making a loud sound when bitten.",
    "p2-s1-27": "Adjective form modifying the noun 'staff': qualified staff.",
    "p2-s1-28": "Noun form after possessive 'their': qualifications.",
    "p2-s1-29": "Negative adjective after 'is': unqualified (lacking required qualifications).",
    "p2-s1-30": "Adjective before noun 'man': a short man.",
    "p2-s1-31": "Fixed phrase: look forward to + V-ing.",
    "p2-s1-32": "Past Perfect: had + past participle (had seen).",
    "p2-s1-33": "Past Simple (finished past time: last weekend).",
    "p2-s1-34": "Verb pattern: include + V-ing.",
    "p2-s1-35": "Fixed phrase: object to + V-ing (disapprove of something).",
    "p2-s1-36": "Affirmative sentence with uncountable noun 'money' -> use 'some'.",
    "p2-s1-37": "Negative sentence with uncountable noun 'money' -> use 'any'.",
    "p2-s1-38": "Uncountable noun 'coffee', very little/almost none -> use 'little'.",
    "p2-s1-39": "Plural countable noun 'friends', very few -> use 'few'.",
    "p2-s1-40": "Plural countable noun 'people' in a quantity question -> use 'How many'.",
    "p2-s1-41": "Specific defined group ('the wild animals they caught') -> use 'the'.",
    "p2-s1-42": "Collocation: Almost every + singular noun.",
    "p2-s1-43": "Collocation: Almost all + plural/uncountable noun.",
    "p2-s2-14": "Subjunctive / present structure after \"it's essential\" -> use present tense forms.",
    "p2-s2-19": "Verb pattern: can't help + V-ing.",
    "p2-s2-20": "Verb pattern: avoid + V-ing.",
    "p2-s2-25": "Structure \"I'll + base verb\" and collocation \"cover expenses\" -> \"cover\".",
    "p2-s2-26": "Passive voice: a medal is awarded/given to someone (was given).",
    "p2-s2-27": "Time marker \"since 7 A.M\" with subject \"I\" -> Present Perfect Continuous: \"have been waiting\".",
    "p2-s2-32": "Pattern: It + be + adjective + to-infinitive.",
    "p2-s2-33": "Verb pattern: promise + to-infinitive.",
    "p2-s2-35": "Repeated experience up to now (number of times) -> Present Perfect.",
    "p2-s3-03": "Passive subjunctive after \"It's suggested (that) + subject + (should) + be + past participle\" -> \"be sent\".",
    "p2-s3-06": "Participle adjectives: -ed describes how a person feels; -ing describes the thing causing the feeling.",
    "p2-s3-07": "Fixed structure: to be interested in + V-ing.",
    "p2-s3-15": "Verb pattern: refuse + to-infinitive -> \"to send\".",
    "p2-s3-18": "Verb pattern: deny + V-ing.",
    "p2-s3-20": "Both \"can't stand\" and \"avoid\" take V-ing.",
    "p2-s3-24": "Phrasal verb pattern: turn down + V-ing.",
}


def _clean_prompt_and_notes(raw_prompt: str) -> tuple[str, bool, list[str]]:
    notes: list[str] = []
    exam_focus = bool(re.search(r"\[RA THI[^\]]*\]", raw_prompt))
    is_review_note = "[LƯU Ý ÔN TẬP]" in raw_prompt

    text = raw_prompt
    text = re.sub(r"\*\*", "", text)
    text = re.sub(r"\[RA THI[^\]]*\]\s*", "", text)
    text = re.sub(r"\[LƯU Ý ÔN TẬP\]\s*", "", text)

    # Extract trailing teacher notes in parentheses from prompt
    while True:
        m = TEACHER_NOTE_RE.search(text)
        if not m:
            break
        notes.insert(0, m.group(1).strip())
        text = text[: m.start()].rstrip()

    if is_review_note:
        notes.insert(0, "Lưu ý ôn tập trọng tâm")

    # Normalize blanks and minor PDF hyphenated wraps
    text = text.replace("term- paper", "term-paper")
    text = re.sub(r"(\w)\.{4,}(\w)", r"\1 ____ \2", text)
    text = re.sub(r"\.{4,}", "____", text)
    text = re.sub(r"(?<=\s)_{1,}(?=[\s?!.,;:]|$)", "____", text)
    text = re.sub(r"\s{2,}", " ", text).strip()

    return text, exam_focus, notes


def _parse_options_line(raw_opts: str) -> tuple[list[str], int, list[str]]:
    parts = OPT_SPLIT_RE.split(raw_opts.strip())
    if len(parts) != 4:
        raise ValueError(f"Expected 4 options, got {len(parts)}: {raw_opts}")

    options: list[str] = []
    answer_indices: list[int] = []
    notes: list[str] = []

    for idx, part in enumerate(parts):
        chunk = part.strip()
        # Extract trailing explanation after option D (only outside bold or at end of D)
        if idx == 3:
            # Remove trailing explanation like "(Quá khứ đơn bị động - năm 1945)"
            # Be careful not to strip "(theo ngữ pháp)" before recording
            m_tail = re.search(r"\s*\(([^()]+)\)\s*$", chunk)
            if m_tail:
                inner = m_tail.group(1).strip()
                if not re.match(r"^(?:theo ngữ pháp|theo ghi chú của cô)$", inner, re.I):
                    notes.append(inner)
                    chunk = chunk[: m_tail.start()].rstrip()

        is_bold = "**" in chunk
        plain = re.sub(r"\*\*", "", chunk).strip()

        # Strip inline answer-source hints like "(theo ngữ pháp)" from option text
        hint_m = OPTION_HINT_RE.search(plain)
        if hint_m:
            plain = OPTION_HINT_RE.sub(" ", plain).strip()

        m_opt = OPT_ITEM_RE.match(plain)
        if not m_opt:
            raise ValueError(f"Malformed option '{part}' in: {raw_opts}")

        letter = m_opt.group(1)
        expected_letter = "ABCD"[idx]
        if letter != expected_letter:
            raise ValueError(f"Option letter mismatch ({letter} != {expected_letter}): {raw_opts}")

        val = m_opt.group(2).strip()
        val = val.replace("V- ing", "V-ing")
        val = re.sub(r"\bB&\s*C are correct\b", "B & C are correct", val)
        val = val.rstrip(".") if val == "chosen." else val

        if is_bold:
            answer_indices.append(idx)
        options.append(val)

    if len(answer_indices) != 1:
        raise ValueError(
            f"Expected exactly 1 bold answer, found {answer_indices} in: {raw_opts}"
        )

    return options, answer_indices[0], notes


def _infer_topic(set_num: int, q_num: int, prompt: str, explanation: str) -> str:
    low_p = prompt.lower()
    low = f"{prompt} {explanation}".lower()
    if set_num == 1:
        if 1 <= q_num <= 8:
            return "passive-voice"
        if 9 <= q_num <= 14:
            return "time-clauses"
        if 15 <= q_num <= 26:
            return "food-vocabulary"
        if 27 <= q_num <= 30:
            return "word-forms"
        if 31 <= q_num <= 35:
            return "verb-patterns"
        if 36 <= q_num <= 43:
            return "quantifiers"
    if "bị động" in low or "was born" in low or "was promoted" in low or "be sent" in low:
        return "passive-voice"
    if any(k in low_p for k in ("familiar", "take good care", "absent")):
        return "prepositions"
    if any(k in low_p for k in ("specialty", "special", "specialist")) or (
        set_num == 3 and q_num == 24
    ):
        return "word-forms"
    if any(k in low for k in ("bored", "boring", "interested", "shocked", "annoyed", "disappointed")):
        return "adjectives-ed-ing"
    if set_num == 2 and q_num == 9:
        return "tenses"
    if any(
        k in low
        for k in (
            "can't help",
            "avoid",
            "it + adj",
            "promised",
            "let me",
            "want you",
            "refuse",
            "deny",
            "can't stand",
            "don't mind",
            "made me",
            "help me",
            "what to do",
            "essential",
        )
    ):
        return "verb-patterns"
    if any(
        k in low
        for k in (
            "everyday",
            "present time",
            "this weekend",
            "at the moment",
            "last night",
            "in two more weeks",
            "since ",
            "for 5 years",
            "for 8 years",
            "for 7 years",
            "3 times",
            "6 pm yesterday",
            "have you ever",
            "how long",
            "last february",
            "always",
        )
    ):
        return "tenses"
    if set_num in (2, 4) and q_num >= 29:
        return "vocabulary"
    return "tenses"


def build_questions() -> tuple[list[dict], list[str]]:
    lines = MD_PATH.read_text(encoding="utf-8").splitlines()
    current_set = 0
    pending_q: tuple[int, str] | None = None

    items: list[dict] = []
    seen_prompts: set[str] = set()
    skipped_logs: list[str] = []

    for line in lines:
        s = line.strip()
        if not s:
            continue
        m_set = SET_RE.match(s)
        if m_set:
            current_set = int(m_set.group(1))
            pending_q = None
            continue

        if current_set == 0:
            continue

        m_q = PROMPT_RE.match(s)
        if m_q:
            q_num = int(m_q.group(1))
            raw_prompt = m_q.group(2).strip()
            if "Ảnh gốc bị cắt mất các lựa chọn" in raw_prompt:
                skipped_logs.append(
                    f"Skipped Bộ đề {current_set} Q{q_num}: missing options in source image"
                )
                pending_q = None
                continue
            pending_q = (q_num, raw_prompt)
            continue

        if pending_q is not None and re.match(r"^(?:\*\*)?A\.\s", s):
            q_num, raw_prompt = pending_q
            pending_q = None

            prompt, exam_focus, p_notes = _clean_prompt_and_notes(raw_prompt)
            options, answer_idx, o_notes = _parse_options_line(s)

            # Known PDF typo fix: Bộ đề 2 Q9 has duplicate 'cook' in B and D
            if current_set == 2 and q_num == 9 and options == ["cooks", "cook", "is always cooking", "cook"]:
                options[3] = "cooked"

            norm_prompt = re.sub(r"\s+", " ", prompt).strip().lower()
            if norm_prompt in seen_prompts:
                skipped_logs.append(
                    f"Skipped duplicate Bộ đề {current_set} Q{q_num}: '{prompt}'"
                )
                continue
            seen_prompts.add(norm_prompt)

            qid = f"p2-s{current_set}-{q_num:02d}"
            all_notes = p_notes + o_notes
            explanation = " | ".join(dict.fromkeys(n for n in all_notes if n))
            explanation = EXPLANATION_EN.get(qid, explanation)
            preserve_order = any(
                re.search(r"\b[A-D]\s*&\s*[A-D]\b", opt, re.I) for opt in options
            )

            items.append(
                {
                    "id": qid,
                    "source": "part2",
                    "examFocus": exam_focus,
                    "priority": "exam-focus" if exam_focus else "high",
                    "weight": 5 if exam_focus else 3,
                    "set": f"Bộ đề {current_set}",
                    "topic": _infer_topic(current_set, q_num, prompt, explanation),
                    "prompt": prompt,
                    "options": options,
                    "answerIndex": answer_idx,
                    "preserveOptionOrder": preserve_order,
                    "explanation": explanation,
                }
            )

    return items, skipped_logs


def main() -> None:
    items, logs = build_questions()
    OUT_PATH.write_text(
        json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    focus_count = sum(1 for q in items if q["examFocus"])
    other_count = len(items) - focus_count
    print(f"Wrote {OUT_PATH}: {len(items)} questions ({focus_count} [RA THI], {other_count} other)")
    for log in logs:
        print(" -", log)


if __name__ == "__main__":
    main()
