#!/usr/bin/env python3
"""Library-first UI audit.

Flags UI that was hand-built where the project's component library should have
been used. It is a text scan with no parser behind it: a hit needs a decision,
and a clean run only means "no configured pattern matched in what was scanned".

    python3 audit.py                       # whole project
    python3 audit.py --changed             # only lines changed vs HEAD, plus new files
    python3 audit.py --changed --base <commit-you-started-from>
    python3 audit.py src/routes/Library.tsx src/components

Exit code 0 = nothing matched, 1 = findings, 2 = the audit could not run or
could not check something it was asked to check.

A component that has to be hand-built starts with a one-line comment:

    // ui-libraries: hand-built - seat map picker; checked shadcn registry, Dice UI, 21st.dev

The comment must be the first thing in the file (a "use client" line may come
before it) and must say what the component is and, after "; checked", where you
looked. In that file, raw elements, click handlers on containers and direct
primitive imports stop failing the run and are listed as declared. Hand-rolled
dialogs, menus, tooltips, tabs, listboxes and comboboxes still fail, and so do
off-token styles.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

SRC_EXT = {".tsx", ".jsx", ".js", ".ts", ".vue", ".svelte", ".astro"}
IMPORTS_ONLY_EXT = {".ts"}  # no markup rules, but a primitive imported here still counts
REVIEW_BY_HAND_EXT = {".mdx", ".html", ".css", ".scss"}
SKIP_DIRS = {
    "node_modules", ".next", "dist", "build", "out", ".git", ".turbo", ".vercel",
    "coverage", ".svelte-kit", ".astro", ".output", "storybook-static", ".cache",
}
# Folders a library's CLI creates under the components folder.
KNOWN_LIB_DIRS = {
    "ui", "magicui", "aceternity", "animate-ui", "motion-primitives", "kokonutui",
    "reactbits", "react-bits", "skiper-ui", "bencho", "boardui", "affectui",
    "shitui", "rareui", "beautifui", "beui", "diceui", "tailark", "originkit",
    "orbui", "obsidianui", "ai-elements",
}

STYLED_KITS = {
    "@mui/material": "MUI", "@chakra-ui/react": "Chakra UI", "antd": "Ant Design",
    "@mantine/core": "Mantine", "@heroui/react": "HeroUI", "@nextui-org/react": "NextUI",
    "flowbite-react": "Flowbite", "primereact": "PrimeReact", "react-bootstrap": "React Bootstrap",
    "@fluentui/react-components": "Fluent UI", "@radix-ui/themes": "Radix Themes",
    "daisyui": "daisyUI", "@astryxdesign/core": "Astryx",
}
PRIMITIVE_LAYERS = {
    "radix-ui": "Radix", "@base-ui/react": "Base UI", "@base-ui-components/react": "Base UI",
    "react-aria-components": "React Aria", "@headlessui/react": "Headless UI",
    "@ark-ui/react": "Ark UI", "reka-ui": "Reka UI", "bits-ui": "Bits UI",
}
RADIX_NOT_PRIMITIVES = {"@radix-ui/react-icons", "@radix-ui/colors", "@radix-ui/themes"}
BOARDUI_DIRS = ("base", "application", "foundations")
BOARDUI_MARKER = re.compile(r"<!--\s*boardui:rules:start\s*-->")
SPECIALISTS = {
    "sonner": "toasts", "vaul": "drawers", "cmdk": "command menu",
    "@number-flow/react": "animated numbers", "input-otp": "OTP field",
    "@animate-ui/react": "motion layer", "motion": "animation", "framer-motion": "animation",
    "recharts": "charts", "shiki": "code highlighting", "@dnd-kit/core": "drag and drop",
}
# Packages feature code should reach through the project's wrapper, not directly.
WRAPPED_PACKAGES = ("radix-ui", "@radix-ui/react-", "@base-ui/react", "@base-ui-components/react",
                    "react-aria-components", "cmdk", "vaul")
# Packages that count as "this file uses a library component" for the widget-named-file hint.
LIB_IMPORT_PREFIXES = tuple(PRIMITIVE_LAYERS) + tuple(STYLED_KITS) + (
    "@radix-ui/react-", "cmdk", "vaul", "sonner", "input-otp", "@animate-ui/react")

RAW_ELEMENTS = {
    "button": "Button", "input": "Input / Checkbox / Switch / Slider", "select": "Select",
    "textarea": "Textarea", "dialog": "Dialog", "details": "Accordion / Collapsible",
    "progress": "Progress", "table": "Table / data grid", "label": "Label / Field",
}
# Roles that mean a widget was built by hand. role="status" and role="alert" are
# left out on purpose: plain live regions are fine by hand.
ROLE_WIDGETS = {
    "dialog": "Dialog", "alertdialog": "AlertDialog", "menu": "DropdownMenu",
    "menuitem": "DropdownMenu", "tooltip": "Tooltip", "tablist": "Tabs", "tab": "Tabs",
    "switch": "Switch", "combobox": "Combobox", "listbox": "Select", "slider": "Slider",
    "radiogroup": "RadioGroup", "progressbar": "Progress", "checkbox": "Checkbox",
    "menubar": "Menubar / DropdownMenu", "menuitemradio": "DropdownMenu",
    "menuitemcheckbox": "DropdownMenu", "tabpanel": "Tabs",
}
# Widgets an exception comment can never excuse.
HARD_STOP_ROLES = {"dialog", "alertdialog", "menu", "menuitem", "menubar", "menuitemradio", "menuitemcheckbox",
                   "tooltip", "tablist", "tab", "tabpanel", "combobox", "listbox"}
PASSIVE_TAGS = {"div", "span", "li", "p", "section", "article", "td", "tr", "img", "svg",
                "header", "footer", "main", "aside", "figure"}
WIDGET_WORDS = (
    "modal", "dialog", "dropdown", "tooltip", "toast", "popover", "drawer", "sheet",
    "accordion", "tabs", "combobox", "command-palette", "commandpalette", "command-menu",
    "datepicker", "date-picker", "select", "switch", "checkbox", "slider",
)

EXCEPTION_RE = re.compile(r"ui-libraries:\s*hand-built[ \t]*[-:][ \t]*(.*)", re.I)
EXCEPTION_REASON = re.compile(r"[^;\n]*\S\s*;\s*checked\s+\S.*", re.I)
DIRECTIVE_RE = re.compile(r"""\s*(["'])use client\1;?\s*""")
TAG_RE = re.compile(r"<([A-Za-z][\w.:-]*)")
ANY_STRING = re.compile(r"""("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)""")
SPREAD_KEY = re.compile(r"""(?<![\w$.-])["']?(role|aria-modal|onClick(?:Capture)?)["']?\s*:\s*([^,}\s)]*)""")
SPREAD_SHORTHAND = re.compile(r"[{,]\s*(onClick(?:Capture)?)\s*(?=[,}])")
STRING_LITERAL = re.compile(r"""(?:"[^"]*"|'[^']*'|`[^`$]*`)""")
DISPLAY_CLASSES = {"block", "flex", "inline", "inline-block", "inline-flex", "grid"}
STATIC_IMPORT = re.compile(r"import(?:\s+(type)\s+|\s*)[^;'\"]*?\bfrom\s*", re.S)
# JSX text after a tag. "<" straight after a name, ")" or "]" is a comparison or a generic, never a tag.
TEXT_SAME_LINE = re.compile(r"(?:<(/)|(?<![\w)\]])<)[A-Za-z][\w.:-]*(?:[ \t][^<>\n]*?)?(/?)>([^<>{};=\n]*)$")
TEXT_ACROSS_LINES = re.compile(r"(?<![\w)\]])<[A-Za-z][\w.:-]*(?:\s[^<>]*)?(?<!/)>([^<>{}();=]*)$")
CLICK_NAMES = re.compile(r"^(?:onClick(?:Capture)?|onclick|on:click|@click|v-on:click)(?:[.|][\w-]+)*$")
IMPORT_RE = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\(\s*|^\s*import\s*)["']([^"']+)["']""", re.M)
HEX = r"#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})"
OFF_TOKEN = {
    "hex color": re.compile(r"(?<![\w-])(?:bg|text|border|ring|fill|stroke|from|to|via|shadow|outline|decoration|divide)-\[" + HEX + r"\]"),
    # bg-white and text-black count; alpha forms such as text-white/60 are left to the project's convention
    "fixed neutral": re.compile(r"(?<![\w-])(?:bg|text|border|ring|fill|stroke|from|to|via|divide|outline|placeholder|shadow)-(?:(?:zinc|slate|gray|neutral|stone)-\d{2,3}\b|(?:white|black)(?![\w/-]))"),
    "arbitrary radius": re.compile(r"(?<![\w-])rounded(?:-[a-z]{1,2})?-\[[^\]\s]+\]"),
    "arbitrary font": re.compile(r"(?<![\w-])font-\[[^\]\s]+\]"),
    "inline color": re.compile(r"\bstyle\s*=\s*\{\s*\{[^}]*"),
}
VAR_ONLY = re.compile(r"\[(?:[\w-]+:)?var\(--[\w-]+\)\]$")  # rounded-[var(--radius)] is a token reference


def die(msg: str):
    print(f"audit: {msg}", file=sys.stderr)
    raise SystemExit(2)


def read_json(path: Path, dict_fields: tuple) -> dict:
    """Missing file -> {}. Unreadable or malformed -> exit 2, never a silent 'no library'."""
    if not path.exists():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        die(f"{path}: {exc}")
    if not isinstance(data, dict) or any(not isinstance(data.get(k, {}), dict) for k in dict_fields):
        die(f"{path}: expected a JSON object with object-valued {', '.join(dict_fields)}")
    try:
        json.dumps(data, ensure_ascii=False).encode("utf-8")
    except UnicodeError as exc:
        die(f"{path}: {exc}")
    return data


def resolve_alias(root: Path, alias) -> Path | None:
    """'@/components/ui' -> root/src/components/ui or root/components/ui, whichever exists."""
    if not alias or not isinstance(alias, str):
        return None
    rel = re.sub(r"^\$lib/", "lib/", re.sub(r"^[@~]/?", "", alias)).strip("/")
    if not rel or rel == ".":
        return None  # an alias for the project root would trust everything
    for base in (root / "src", root, root / "app"):
        if (base / rel).is_dir():
            return (base / rel).resolve()
    return None


def find_project(root: Path) -> dict:
    pkg = read_json(root / "package.json", ("dependencies", "devDependencies"))
    deps = {**(pkg.get("dependencies") or {}), **(pkg.get("devDependencies") or {})}
    comp = read_json(root / "components.json", ("registries", "aliases"))
    aliases = comp.get("aliases") or {}
    shadcn = bool(aliases) or "shadcn" in str(comp.get("$schema", ""))

    lib_dirs = []
    ui = resolve_alias(root, aliases.get("ui"))
    if ui:
        lib_dirs.append(ui)
    comp_dirs = [d for d in (resolve_alias(root, aliases.get("components")),
                             root / "src" / "components", root / "components") if d and d.is_dir()]
    for cd in comp_dirs:
        for name in KNOWN_LIB_DIRS:
            if (cd / name).is_dir():
                lib_dirs.append((cd / name).resolve())

    # BoardUI copies source into components/base, /application and /foundations and has no package
    # of its own; its init leaves a rules marker behind.
    # Trusted only with all three signs: the marker, its primitive layer, and all three folders together.
    marker = False
    for mf in (root / ".cursor" / "rules" / "boardui.mdc", root / "AGENTS.md"):
        try:
            marker = marker or bool(BOARDUI_MARKER.search(mf.read_text("utf-8", "replace")))
        except OSError:
            pass
    trees = [cd for cd in comp_dirs
             if all((cd / n).is_dir() and not (cd / n).is_symlink() for n in BOARDUI_DIRS)]
    boardui = marker and "react-aria-components" in deps and bool(trees)
    if boardui:
        lib_dirs.extend((cd / n).resolve() for cd in trees for n in BOARDUI_DIRS)

    radix_split = any(d.startswith("@radix-ui/react-") and d not in RADIX_NOT_PRIMITIVES for d in deps)
    return {
        "has_package": (root / "package.json").is_file(),
        "deps": deps,
        "shadcn": shadcn,
        "style": comp.get("style") if shadcn else None,
        "registries": sorted((comp.get("registries") or {}).keys()),
        "lib_dirs": sorted({d for d in lib_dirs if root in d.parents}),  # never the root or anything outside it
        "styled": sorted({v for k, v in STYLED_KITS.items() if k in deps} | ({"BoardUI"} if boardui else set())),
        "primitives": sorted({v for k, v in PRIMITIVE_LAYERS.items() if k in deps} | ({"Radix"} if radix_split else set())),
        "specialists": sorted(k for k in SPECIALISTS if k in deps),
    }


def in_lib(path: Path, lib_dirs) -> bool:
    rp = path.resolve()
    return any(rp == d or d in rp.parents for d in lib_dirs)


def git(root: Path, *args: str) -> bytes:
    return subprocess.check_output(["git", *args], cwd=root, stderr=subprocess.DEVNULL)


def changed_files(root: Path, base: str):
    """({changed file: changed line numbers, or None when the whole file is new}, base commit id)."""
    try:
        oid = git(root, "rev-parse", "--verify", "--end-of-options", base + "^{commit}").strip().decode("ascii")
        tracked = git(root, "diff", "--relative", "--no-ext-diff", "--name-only", "-z", "--diff-filter=ACMRT", oid, "--", ".")
        others = git(root, "ls-files", "-z", "--others", "--exclude-standard", "--", ".")
    except Exception:
        die(f"--changed needs a git repo and a valid --base commit (got '{base}'). Pass the files or folders you touched instead.")
    out = {}
    for p in others.split(b"\0"):
        if p:
            out[root / os.fsdecode(p)] = None
    for p in tracked.split(b"\0"):
        if not p:
            continue
        rel = os.fsdecode(p)
        try:
            diff = git(root, "--literal-pathspecs", "diff", "--relative", "--no-color", "--no-ext-diff",
                       "--no-textconv", "--text", "-U0", oid, "--", rel).decode("utf-8", "replace")
        except Exception:
            out[root / rel] = None
            continue
        if "\nnew file mode " in diff:
            out[root / rel] = None
            continue
        lines = set()
        for m in re.finditer(r"^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@", diff, re.M):
            start, count = int(m.group(1)), int(m.group(2) or "1")
            lines.update(range(start, start + count))
            if not count and start:
                lines.add(-start)  # lines were deleted after this line: marks the seam
        out[root / rel] = lines
    return out, oid


def walk(paths) -> list:
    out = []
    for p in paths:
        if p.is_file():
            out.append(p)
            continue
        for dirpath, dirnames, filenames in os.walk(p):
            dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
            out.extend(Path(dirpath) / f for f in filenames)
    return sorted(set(out))


def in_child_text(s: str, i: int) -> bool:
    """True when position i sits in JSX text: <div>USD // EUR <button/>, </b>Click<button/>, or text on the
    lines after an opening tag. Pass text whose comments are already blanked."""
    window = s[max(0, i - 2000):i]
    m = TEXT_SAME_LINE.search(window)
    if m:
        return bool(m.group(3).strip()) or not m.group(2)  # "<Foo /> // note" is a comment, "<p>// x" is text
    m = TEXT_ACROSS_LINES.search(window)
    return bool(m and m.group(1).strip())


def mask_comments(text: str):
    """Blank out comments, keeping length and newlines. Returns (masked, [(line, comment text)])."""
    out = list(text)
    comments = []
    i, n, line = 0, len(text), 1
    quote = None
    while i < n:
        c = text[i]
        if c == "\n":
            line += 1
            if quote in ("'", '"'):
                quote = None  # JS strings do not span lines; this also ends a stray apostrophe in JSX text
            i += 1
            continue
        if quote:
            if c == "\\":
                i += 2
                continue
            if c == quote:
                quote = None
            i += 1
            continue
        two = text[i:i + 2]
        if two == "//" and (i == 0 or text[i - 1] not in ":\\") and not in_child_text("".join(out[max(0, i - 2000):i]), min(i, 2000)):
            j = text.find("\n", i)
            j = n if j == -1 else j
            comments.append((line, text[i + 2:j]))
            out[i:j] = " " * (j - i)
            i = j
            continue
        if two == "/*" or text.startswith("<!--", i):
            close = "*/" if two == "/*" else "-->"
            start = i + (2 if two == "/*" else 4)
            j = text.find(close, start)
            end = n if j == -1 else j + len(close)
            comments.append((line, text[start:(n if j == -1 else j)]))
            for k in range(i, end):
                if text[k] != "\n":
                    out[k] = " "
            line += text.count("\n", i, end)
            i = end
            continue
        if c in "\"'`":
            quote = c
        i += 1
    return "".join(out), comments


def open_tags(masked: str):
    """Yield (pos, tag, attribute text) for each opening tag, reading across lines."""
    n = len(masked)
    for m in TAG_RE.finditer(masked):
        pos = m.start()
        prev = masked[pos - 1] if pos else "\n"
        if (prev.isalnum() or prev in "_$\"'`)]") and not in_child_text(masked, pos):
            continue  # generics (useRef<HTMLButtonElement>), comparisons, tags inside string literals
        i, depth, quote = m.end(), 0, None
        limit = min(n, pos + 6000)
        while i < limit:
            c = masked[i]
            if quote:
                if c == quote:
                    quote = None
            elif c in "\"'`":
                quote = c
            elif c == "{":
                depth += 1
            elif c == "}":
                depth = max(0, depth - 1)
            elif c == ">" and depth == 0:
                break
            i += 1
        yield pos, m.group(1), masked[m.end():i]


def parse_attrs(attrs: str):
    """Split an opening tag's attribute text into ({name: value}, {names whose value is a string literal}).
    Values lose their quotes. Fields of a literal spread, {...{role: "dialog"}}, merge in source order."""
    out, literal = {}, set()
    i, n = 0, len(attrs)

    def put(name, value):
        value = value.strip()
        if STRING_LITERAL.fullmatch(value):
            value = value[1:-1]
            literal.add(name)
        else:
            literal.discard(name)
        out[name] = value

    def spread(chunk):  # {...{role: "dialog"}}, {...(open ? {role: "dialog"} : {})}, {...{role: "dialog"} as const}
        values = {}

        def blank(m):  # a string that is a value: remember it, then hide it so its text is not read as keys
            if re.search(r":\s*$", chunk[:m.start()]):
                values[m.start()] = m.group(0)
                return "\x00" * len(m.group(0))
            return m.group(0)
        flat = ANY_STRING.sub(blank, chunk)
        for m in SPREAD_KEY.finditer(flat):
            put(m.group(1), values.get(m.start(2), m.group(2)))
        for m in SPREAD_SHORTHAND.finditer(flat):
            put(m.group(1), m.group(1))

    def balanced(j):  # j at "{": return index after the matching "}"
        depth, quote = 0, None
        while j < n:
            c = attrs[j]
            if quote:
                if c == quote:
                    quote = None
            elif c in "\"'`":
                quote = c
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    return j + 1
            j += 1
        return n

    while i < n:
        c = attrs[i]
        if c.isspace() or c == "/":
            i += 1
            continue
        if c == "{":
            j = balanced(i)
            if re.match(r"\{\s*\.\.\.", attrs[i:j]):
                spread(attrs[i:j])
            i = j
            continue
        j = i
        while j < n and not attrs[j].isspace() and attrs[j] not in "=/>{":
            j += 1
        name = attrs[i:j]
        if not name:
            i += 1
            continue
        k = j
        while k < n and attrs[k].isspace():
            k += 1
        value = ""
        if k < n and attrs[k] == "=":
            k += 1
            while k < n and attrs[k].isspace():
                k += 1
            if k < n and attrs[k] in "\"'":
                e = attrs.find(attrs[k], k + 1)
                e = n if e == -1 else e
                value, k = attrs[k:e + 1], e + 1
            elif k < n and attrs[k] == "{":
                e = balanced(k)
                value, k = attrs[k + 1:e - 1].strip(), e
            else:
                e = k
                while e < n and not attrs[e].isspace() and attrs[e] not in "/>":
                    e += 1
                value, k = '"' + attrs[k:e] + '"', e  # unquoted HTML value: a literal
            j = k
        put(re.sub(r"^(?::|v-bind:)", "", name), value)
        i = max(j, i + 1)
    return out, literal


def line_of(text: str, pos: int) -> int:
    return text.count("\n", 0, pos) + 1


def audit_file(path: Path, root: Path, only_lines, shadcn: bool, lib_dirs=()):
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        return {"file": str(path), "unreadable": str(exc)}
    rel = str(path.relative_to(root)) if path.is_relative_to(root) else str(path)
    masked, comments = mask_comments(text)

    exception, bad_exception = None, None
    src_lines = text.split("\n")
    for ln, body in comments:
        m = EXCEPTION_RE.match(body.strip())
        if not m:
            continue
        reason = m.group(1).strip().rstrip("*/-> ").strip()
        first = (ln == 1 or (ln == 2 and DIRECTIVE_RE.fullmatch(src_lines[0]))) and (
            src_lines[ln - 1].lstrip().startswith("//") or re.search(r"\*/|-->", src_lines[ln - 1]))  # one line only
        is_header = first and re.match(r"\s*(?://|/\*|<!--)\s*ui-libraries:", src_lines[ln - 1], re.I)
        if is_header and EXCEPTION_REASON.fullmatch(reason):
            exception = reason
        else:
            bad_exception = (ln, ln, "exception", "hand-built comment must be the first line of the file and read "
                             "'// ui-libraries: hand-built - <what it is>; checked <where you looked>'")
        break

    findings = []  # (start line, end line, kind, message)
    declared = []  # (line, message)

    def add(pos, end, kind, msg, excusable):
        a, b = line_of(masked, pos), line_of(masked, end)
        if exception and excusable:
            declared.append((a, msg))
        else:
            findings.append((a, b, kind, msg))

    markup = path.suffix not in IMPORTS_ONLY_EXT
    for pos, tag, attrs in (open_tags(masked) if markup else ()):
        end = pos + len(tag) + len(attrs)
        if not (tag[0].islower() and "." not in tag):
            continue  # a component: its role and aria props belong to the library
        props, literal = parse_attrs(attrs)
        # role="menu listbox": the first one applies. role={open ? "menu" : "region"} proves nothing.
        role = (props["role"].split() or [""])[0].lower() if "role" in literal else ""
        # Only literal values can exempt an input: type={hidden} and className={hidden} prove nothing.
        typ = props["type"].lower() if "type" in literal else ""
        cls_name = "className" if "className" in props else "class"
        classes = set(props[cls_name].split()) if cls_name in literal else set()
        last = {c.split(":")[-1] for c in classes}
        tucked = ("hidden" in classes and not last & DISPLAY_CLASSES) or ("sr-only" in classes and "not-sr-only" not in last)
        plumbing = tag == "input" and (typ == "hidden" or (typ == "file" and tucked))  # hidden md:block is visible
        clicks = any(CLICK_NAMES.match(name) for name in props)
        if tag in RAW_ELEMENTS and not plumbing:  # plumbing: hidden values, and the file input behind an upload button
            add(pos, end, "raw-element", f"<{tag}> written by hand, use the library's {RAW_ELEMENTS[tag]}", True)
        elif tag in PASSIVE_TAGS and (clicks or role == "button"):
            add(pos, end, "clickable-container", f"<{tag}> used as a control (click handler or role=button), "
                "use the library's Button or a menu/list item", True)
        if role in ROLE_WIDGETS:
            add(pos, end, "hand-rolled-widget", f'role="{role}" on <{tag}>, use the library\'s {ROLE_WIDGETS[role]}',
                role not in HARD_STOP_ROLES)
        if "aria-modal" in props and props["aria-modal"].strip("\"'") != "false":
            add(pos, end, "hand-rolled-widget", f"aria-modal on <{tag}>, use the library's Dialog / Sheet / Drawer", False)

    if shadcn:
        for m in IMPORT_RE.finditer(masked):
            imp = m.group(1)
            quote_at = m.end() - len(imp) - 2  # the opening quote
            start = m.start()
            k = max((x.start() for x in re.finditer(r"\bimport\b", masked[:quote_at])), default=-1)
            stmt = STATIC_IMPORT.fullmatch(masked, k, quote_at) if k >= 0 else None
            if stmt:  # the whole statement, however many lines it spans
                start = k
                named = re.search(r"\{([^}]*)\}", stmt.group(0))
                names = [x for x in (named.group(1).split(",") if named else []) if x.strip()]
                default_too = re.match(r"import\s+(?!type\b)[\w$]", stmt.group(0))
                if stmt.group(1) or (names and not default_too and all(re.match(r"\s*type\s+\w", x) for x in names)):
                    continue  # type-only import
            if any(imp == p or imp.startswith(p + "/") for p in RADIX_NOT_PRIMITIVES):
                continue  # icons, colors
            if any(imp.startswith(p) if p.endswith("-") else (imp == p or imp.startswith(p + "/")) for p in WRAPPED_PACKAGES):
                add(start, m.end(), "direct-primitive", f'imports "{imp}" in feature code. Use the wrapper in the library folder '
                    "(add it with the CLI if it is missing), or declare the hand-built exception", True)

    off = {}
    for kind, rx in (OFF_TOKEN.items() if markup else ()):
        for m in rx.finditer(masked):
            if kind in ("arbitrary radius", "arbitrary font") and VAR_ONLY.search(m.group(0)):
                continue
            spots = ([m.start() + h.start() for h in re.finditer(HEX + r"\b", m.group(0))]
                     if kind == "inline color" else [m.start()])
            for spot in spots:
                ln = line_of(masked, spot)
                if only_lines is None or ln in only_lines:
                    off.setdefault(kind, []).append(ln)
    older = 0
    if only_lines is not None:
        keep = [f for f in findings if any(ln in only_lines for ln in range(f[0], f[1] + 1))
                or any(-ln in only_lines for ln in range(f[0], f[1]))]  # a deletion inside the tag also counts
        older = len(findings) - len(keep)
        findings = keep
    if off:
        total = sum(len(v) for v in off.values())
        kinds = ", ".join(f"{len(v)} {k}" for k, v in off.items())
        lines = sorted({ln for v in off.values() for ln in v})
        shown = ", ".join(map(str, lines[:8])) + (", ..." if len(lines) > 8 else "")
        findings.append((lines[0], lines[0], "off-token", f"{total} off-token style(s) ({kinds}) on lines {shown}. "
                         "Use the project's theme tokens and radius scale"))
    if bad_exception:
        findings.append(bad_exception)

    hint = None
    stem = re.sub(r"[^a-z-]", "", path.stem.lower())
    if markup and any(w in stem for w in WIDGET_WORDS) and not exception:
        def from_library(imp):
            if imp.startswith((".", "@/", "~/", "/", "$lib/")):  # a path: does it resolve into a library folder?
                if imp.startswith("$lib/"):
                    return in_lib(root / "src" / "lib" / imp[5:], lib_dirs)
                bases = [path.parent] if imp.startswith(".") else [root / "src", root, root / "app"]
                return any(in_lib(b / re.sub(r"^[@~]?/", "", imp), lib_dirs) for b in bases)
            if any(imp == p or imp.startswith(p + "/") for p in RADIX_NOT_PRIMITIVES):
                return False  # icons and colors
            return any(imp.startswith(p) if p.endswith("-") else imp == p or imp.startswith(p + "/")
                       for p in LIB_IMPORT_PREFIXES)
        if not any(map(from_library, set(IMPORT_RE.findall(masked)))):
            hint = f"{path.name} is named like a library widget and imports no library component. Confirm it is not a hand-built copy."

    return {"file": rel, "findings": [(a, k, msg) for a, _, k, msg in sorted(findings)],
            "declared": declared, "exception": exception, "older": older, "hint": hint}


def main() -> int:
    ap = argparse.ArgumentParser(description="Flag hand-built UI that should come from the project's component library.")
    ap.add_argument("paths", nargs="*", help="files or folders to check, relative to --root (default: the whole project)")
    ap.add_argument("--root", default=".", help="project root, where package.json lives (default: current folder)")
    ap.add_argument("--changed", action="store_true", help="only lines changed vs --base, plus new files")
    ap.add_argument("--base", default="HEAD", help="commit to compare against for --changed (default HEAD; "
                    "pass the commit you started from if you have committed since)")
    ap.add_argument("--vendor", action="append", default=[], help="extra folder that holds library source, relative to --root (repeatable)")
    ap.add_argument("--json", action="store_true", help="machine-readable output")
    args = ap.parse_args()

    root = Path(args.root).resolve()
    if not root.is_dir():
        die(f"--root {root} is not a folder")
    if args.changed and args.paths:
        die("pass either --changed or paths, not both")
    info = find_project(root)
    if not info["has_package"] and not args.paths:
        die(f"no package.json in {root}. Pass --root <project root>, or name the files to check.")
    for v in args.vendor:
        if not (root / v).is_dir() or root not in (root / v).resolve().parents:
            die(f"--vendor {v} must be a folder inside {root}")
    lib_dirs = info["lib_dirs"] = sorted(set(info["lib_dirs"]) | {(root / v).resolve() for v in args.vendor})

    line_filter, base_note = {}, ""
    if args.changed:
        line_filter, oid = changed_files(root, args.base)
        candidates = sorted(p for p in line_filter if p.exists())
        base_note = f" changed since {oid[:7]}"
    elif args.paths:
        targets = []
        for p in args.paths:
            t = Path(p).resolve() if Path(p).is_absolute() else (root / p).resolve()
            if not t.exists():
                die(f"{p} does not exist under {root}")
            targets.append(t)
        candidates = walk(targets)
    else:
        candidates = walk([root])

    def rel(p: Path) -> str:
        return str(p.relative_to(root)) if p.is_relative_to(root) else str(p)

    scanned, by_hand, lib_new, lib_touched, results, unreadable = 0, [], [], [], [], []
    for f in candidates:
        if in_lib(f, lib_dirs):
            if args.changed:
                (lib_new if line_filter.get(f) is None else lib_touched).append(rel(f))
            continue
        if f.suffix not in SRC_EXT:
            if f.suffix in REVIEW_BY_HAND_EXT and (args.changed or args.paths):
                by_hand.append(rel(f))
            continue
        r = audit_file(f, root, line_filter.get(f) if args.changed else None, info["shadcn"], lib_dirs)
        if "unreadable" in r:
            unreadable.append(r)
            continue
        scanned += 1
        if r["findings"] or r["declared"] or r["exception"] or r["older"] or r["hint"]:
            results.append(r)

    warnings = []
    kits = info["styled"] + (["shadcn/ui"] if info["shadcn"] else [])
    if len(kits) > 1:
        warnings.append("mixed-foundations: " + " + ".join(kits) + " are all present. Find out which one the app's screens use before adding components.")
    if len(info["primitives"]) > 1:
        warnings.append("mixed-primitives: " + " + ".join(info["primitives"]) + " are both installed. Keep one primitive layer in feature code unless a library you chose brings its own.")
    if info["has_package"] and not kits and not info["primitives"]:
        warnings.append("foundation-unverified: no known component library in package.json or components.json. Check the app's shared components before deciding it has none.")

    total = sum(len(r["findings"]) for r in results)
    older = sum(r["older"] for r in results)

    if args.json:
        print(json.dumps({
            "project": {k: ([str(p) for p in v] if k == "lib_dirs" else v) for k, v in info.items() if k != "deps"},
            "warnings": warnings, "scanned": scanned, "files": results, "older_findings_in_touched_files": older,
            "library_files_added": lib_new, "library_files_modified": lib_touched,
            "review_by_hand": by_hand, "unreadable": unreadable, "total": total,
        }, indent=2))
        return 2 if unreadable else (1 if total else 0)

    found = (["shadcn/ui" + (f" ({info['style']})" if info["style"] else "")] if info["shadcn"] else []) + info["styled"]
    print("Foundation:  " + (", ".join(found) or "none detected"))
    print("Primitives:  " + (", ".join(info["primitives"]) or "none detected"))
    print("Specialists: " + (", ".join(f"{s} ({SPECIALISTS[s]})" for s in info["specialists"]) or "none installed"))
    if info["registries"]:
        print("Registries:  " + ", ".join(info["registries"]))
    if lib_dirs:
        print("Library folders (trusted, not scanned): " + ", ".join(rel(d) for d in lib_dirs))
    print(f"Scanned {scanned} file(s){base_note}.\n")

    for w in warnings:
        print("WARNING  " + w)
    if warnings:
        print()
    for r in results:
        if not (r["findings"] or r["declared"] or r["hint"]):
            continue
        print(r["file"] + (f"   [declared hand-built: {r['exception']}]" if r["exception"] else ""))
        for line, kind, msg in r["findings"]:
            print(f"  {line:>4}  {kind:<20} {msg}")
        for line, msg in r["declared"]:
            print(f"  {line:>4}  {'declared':<20} {msg}")
        if r["hint"]:
            print(f"        {'review':<20} {r['hint']}")
        print()
    if lib_new:
        print("New files in library folders. Each must come from an install command, then be matched to the house style:")
        print("  " + "\n  ".join(lib_new) + "\n")
    if lib_touched:
        print("Edited library files (fine for restyling and variants; name them in your reply):")
        print("  " + "\n  ".join(lib_touched) + "\n")
    if by_hand:
        print("Not scanned, review by hand (no rules for this file type): " + ", ".join(by_hand) + "\n")
    for u in unreadable:
        print(f"UNREADABLE  {u['file']}: {u['unreadable']}")
    if older:
        print(f"{older} older finding(s) sit on lines you did not change in these files. Run without --changed to list them.\n")

    if unreadable:
        print("Incomplete: some files could not be read.")
        return 2
    if total:
        print(f"{total} finding(s). Replace each with the library component, or declare the hand-built exception if it qualifies.")
        return 1
    if args.changed and not scanned and not lib_new and not lib_touched:
        print("No changed UI files to check.")
        return 0
    print("No hand-built controls matched in the scanned " + ("lines" if args.changed else "files")
          + ". This is a text scan: still reconcile the diff with your manifest.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
