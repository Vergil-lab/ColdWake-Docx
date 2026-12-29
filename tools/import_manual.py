"""Rebuild content/manual/*.md from AELITE_DESIGNER_MANUAL.docx (Python 3.9+).

Only the visible manual is imported. Word's generated page index, headers,
comments, document metadata and external relationships are never published.
"""

import argparse
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from zipfile import ZipFile


DESTINATION = Path(__file__).resolve().parents[1] / "content" / "manual"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
GUIDES = {"Animation.md", "BUILD_AND_TEST.md", "DESIGNER_CHEATSHEET_RU.md", "UNREAL_FIRST_RU.md"}
SECTION = re.compile(r"^(\d+\.\d+)\s+")
REFERENCE = re.compile(r"§(\d+(?:\.\d+)?)(?:–(\d+\.\d+))?")
LIST = re.compile(r"^(?:\d+\.|-) ")
PRIVATE = re.compile(
    r"(?i)(?:\b[A-Z]:[\\/]|file:/{2}|/Users/|/home/|\\\\[^\s]+\\|"
    r"[\w.+-]+@[\w.-]+\.\w+|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|"
    r"\b(?:password|api[_-]?key|secret)\s*[:=])"
)

# Word gives many fields the Consolas font, but omits it in the appendices.
# Recognise the remaining asset names, console commands and paths there too.
TOKEN = re.compile(
    r"(?<![\w/])(?:"
    r"(?P<doc>(?:docs/)?[\w-]+\.md)\b"
    r"|(?:Aelite|r)(?:\.[\w]+)+(?: (?:start )?\d+)?"
    r"|/?(?:[A-Za-z][A-Za-z0-9_]*/)+[A-Za-z0-9_]*(?:\.ini|\*|…\d+)?"
    r"|[A-Za-z0-9]*_[A-Za-z0-9_]*(?:\*|\.\.\d+)?"
    r"|b[A-Z][A-Za-z0-9]+|[A-Za-z]+\[\d+\]|#[a-fA-F0-9]{6}\b"
    r")"
)


def read_xml(archive, name):
    root = ET.fromstring(archive.read("word/" + name + ".xml"))
    for element in root.iter():
        element.tag = element.tag.removeprefix(W)
        element.attrib = {k.removeprefix(W): v for k, v in element.attrib.items()}
    return root


def value(element, path, attribute="val"):
    node = element.find(path)
    return node.get(attribute, "") if node is not None else ""


def text(element):
    return "".join(node.text or "" for node in element.iter("t"))


def bold(run):
    return run.find("rPr/b") is not None and value(run, "rPr/b") not in {"0", "false", "off"}


def code(token):
    fence = "`" * (1 + max((len(t) for t in re.findall(r"`+", token)), default=0))
    return fence + token + fence


def token_markup(match):
    token = match[0]
    if match["doc"] and token.removeprefix("docs/") in GUIDES:
        return f"[{token}](../{token.removeprefix('docs/')})"
    return code(token)


def inline(run, fragment, header):
    word = fragment.strip()
    if not word:
        return fragment
    if value(run, "rPr/rFonts", "ascii") in {"Consolas", "Courier New"} and not re.search(
        r"[А-Яа-яЁё§]", word
    ):
        return fragment.replace(word, code(word), 1)
    # Keep short, deliberate emphasis. Some edited paragraphs inherited the
    # bold style of their original list number or the font of an asset name.
    rendered = TOKEN.sub(token_markup, word)
    if bold(run) and not header and len(word) <= 68 and not (
        word.startswith("§") or re.match(r"^\d+\.", word) or rendered.startswith("`")
    ):
        rendered = f"**{rendered}**"
    return fragment.replace(word, rendered, 1)


def paragraph(p, header=False):
    if text(p).startswith("Ctrl+F "):
        keywords = text(p).removeprefix("Ctrl+F").strip()
        return f"*Для поиска — {keywords}*"
    parts = []
    for run in p.iter("r"):
        for node in run:
            if node.tag == "t" and node.text:
                parts.append(inline(run, node.text, header))
            elif node.tag in {"br", "cr"}:
                parts.append("\n")
            elif node.tag == "tab":
                parts.append(" ")
    output = "".join(parts).strip()
    # Two stale run boundaries in the R52 tables.
    output = output.replace("порога.`OnEnraged`.", "порога.")
    output = output.replace(".§", ". §")
    output = output.replace(
        "Подробности в `R49_R52_FINAL_REPORT.md`.",
        "Сверься с [листом ручной проверки сборки](../ACCEPTANCE.md).",
    )
    # Distinguish the two starting loadouts in the very first exercise.
    output = output.replace(
        "Персонаж начинает с кулаками. Нажми 1 для Vesper D12 или 5 для DB-666.",
        "В Training персонаж начинает с кулаками. Сначала подбери оружие (§2.7). "
        "В LoadoutTest оно доступно сразу (§4.4). Нажми 1 для Vesper D12 или 5 для DB-666.",
    )
    output = re.sub(r"^(\d+\.) +", r"\1 ", output, flags=re.M)
    return re.sub(r"^• +", "- ", output, flags=re.M)


def table(rows):
    width = len(rows[0])
    if not width or any(len(row) != width for row in rows):
        raise ValueError(f"Проверь объединённые ячейки таблицы {rows[0]}")
    lines = ["| " + " | ".join(cell.replace("|", r"\|") for cell in row) + " |" for row in rows]
    lines.insert(1, "|" + " --- |" * width)
    return "\n".join(lines)


def render_table(element):
    rows = []
    for index, row in enumerate(element.findall("tr")):
        cells = []
        for cell in row.findall("tc"):
            lines = [paragraph(p, header=index == 0) for p in cell.findall("p")]
            cells.append("<br>".join(filter(None, lines)).replace("\n", "<br>"))
        rows.append(cells)
    if len(rows) == len(rows[0]) == 1:
        # A shaded, one-cell table is a note, not a grid with a header.
        title, gap, body = rows[0][0].partition("    ")
        return f"> **{title}**\n>\n> {body}" if gap else f"> {title}"
    return table(rows)


def shortcuts(element, urls, titles):
    """Make each task clickable. Use heading text for omitted/new sections."""
    # A few short labels in the printed index combine two nearby exercises.
    # Prefer the exact title now that both targets get their own links.
    combined = {
        "Новая карта и точки появления", "Двойной прыжок и рывок", "Руки",
        "Возрождение и инвентарь", "Режимы огня и патроны", "Взрыв и опасная зона",
        "Журнал и карта", "Клавиши", "Проверка и диагностика",
    }
    tasks = {}
    for row in element.findall("tr")[1:]:
        cells = [text(c).strip() for c in row.findall("tc")]
        if len(cells) % 2:
            raise ValueError("В таблице переходов нужны пары «задача / раздел»")
        for task, section in zip(cells[::2], cells[1::2]):
            if not task:
                continue
            # Some printed cells contain two distinct tasks and references.
            extra = re.fullmatch(r"(.+?)\. (.+) §(\d+\.\d+)", task)
            if extra:
                task = extra[1]
                tasks[extra[3]] = extra[2]
            tasks[section.removeprefix("§")] = task
    missing = tasks.keys() - urls.keys()
    if missing:
        raise ValueError(f"Исправь ссылки в таблице быстрого поиска {sorted(missing)}")
    rows = [["Раздел", "Задача"]]
    for key, title in titles.items():
        if key.startswith("1."):
            continue
        label = tasks.get(key, title)
        if label in combined:
            label = title
        if label == "Крюк и уступы":
            label = "Крюк MeatHook и точки захвата"
        if key.startswith("12.") and key not in tasks:
            label = "Звук · " + label
        rows.append([key, f"[{label}]({urls[key]})"])
    return "## Быстрый переход к задачам\n\n" + table(rows)


def heading(p, style, chapter):
    title = text(p).strip()
    if style == "heading 2":
        if title.startswith("Шаг 2. В Weapons/VesperD12/FX открой "):
            # The entire instruction was accidentally pasted into the heading.
            body = TOKEN.sub(token_markup, title.removeprefix("Шаг 2. "))
            return "### Шаг 2. Настрой вспышку и тряску камеры\n\n" + body
        if len(title) > 160:
            raise ValueError(f"Проверь длинный заголовок {title[:80]}…")
        return ("## " if SECTION.match(title) else "### ") + title
    if style == "heading 3":
        return "### " + title
    # The appendices use direct formatting instead of Word heading styles.
    outline = value(p, "pPr/outlineLvl")
    if outline in {"0", "1"}:
        return ("## " if outline == "0" else "### ") + title
    if title.startswith("Стабилизация F1–F7"):
        return "## " + title
    if re.match(r"^\d+\. ", title) and len(title) < 110 and all(bold(r) for r in p.iter("r")):
        return f"## {chapter}." + title.replace(". ", " ", 1)
    return ""


def filename(chapter):
    return f"guide-{int(chapter):02d}.md"


def link_sections(chapters, quick):
    # GitHub keeps Unicode letters, digits, hyphens and repeated spaces
    # (as repeated hyphens) in the numbered headings used in this manual.
    urls = {}
    titles = {}
    for number, blocks in enumerate(chapters, 1):
        urls[str(number)] = filename(number)
        has_numbered_sections = False
        for block in blocks:
            if not block.startswith("## "):
                continue
            title = block[3:]
            section = SECTION.match(title)
            if section:
                key = section[1]
                if key in urls:
                    raise ValueError(f"Повтор номера §{key}")
                slug = re.sub(r"[^\w -]", "", title.lower()).replace(" ", "-")
                urls[key] = filename(number) + "#" + slug
                titles[key] = title[section.end():]
                has_numbered_sections = True
        if not has_numbered_sections:
            titles[str(number)] = blocks[0].removeprefix("# ")

    def link(match):
        start, end = match.groups()
        if start not in urls or (end and end not in urls):
            raise ValueError(f"Не найден раздел {match[0]}")
        return f"[§{start}]({urls[start]})" + (f"–[{end}]({urls[end]})" if end else "")

    pages = [REFERENCE.sub(link, "\n\n".join(blocks)) + "\n" for blocks in chapters]
    pages[0] += "\n" + shortcuts(quick, urls, titles) + "\n"
    return pages


def convert(path):
    with ZipFile(path) as archive:
        body = read_xml(archive, "document").find("body")
        styles = {s.get("styleId"): value(s, "name").lower() for s in read_xml(archive, "styles")}
    if body is None or body.find(".//drawing") is not None or body.find(".//footnoteReference") is not None:
        raise ValueError("Проверь иллюстрации и сноски Word перед импортом")
    if any(PRIVATE.search(text(p)) for p in body.iter("p")):
        raise ValueError("В тексте могут быть частные данные. Проверь оригинал.")
    chapters = []
    quick = None
    for element in body:
        style = styles.get(value(element, "pPr/pStyle"), "")
        if style == "heading 1":
            title = text(element).strip()
            label = re.match(r"^(\d+)\. ", title)
            if label and int(label[1]) != len(chapters) + 1:
                raise ValueError(f"Нарушена нумерация глав у «{title}»")
            chapters.append(["# " + re.sub(r"^(?:\d+|Дополнение)\.\s+", "", title)])
        elif not chapters:
            if element.tag == "tbl" and text(element).startswith("Запрос для Ctrl+F"):
                quick = element
        elif element.tag == "tbl":
            chapters[-1].append(render_table(element))
        elif element.tag == "p" and text(element).strip():
            block = heading(element, style, len(chapters))
            if block:
                chapters[-1].append(block)
                continue
            for line in paragraph(element).splitlines():
                if LIST.match(line) and LIST.match(chapters[-1][-1]):
                    chapters[-1][-1] += "\n" + line
                elif line:
                    chapters[-1].append(line)
    if not chapters or quick is None:
        raise ValueError("Ожидается справочник дизайнера с главами и таблицей быстрого поиска")
    return link_sections(chapters, quick)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manual", type=Path, help="AELITE_DESIGNER_MANUAL.docx")
    chapters = convert(parser.parse_args().manual)
    DESTINATION.mkdir(parents=True, exist_ok=True)
    for number, page in enumerate(chapters, 1):
        (DESTINATION / filename(number)).write_bytes(page.encode("utf-8"))
    print(f"Imported {len(chapters)} chapters into content/manual/")


if __name__ == "__main__":
    main()
