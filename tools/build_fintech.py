#!/usr/bin/env python3
"""Regenerate the "Selected fintech projects" block in index.html from data/fintech-projects.json.

Hierarchy (the only relationships the UI may show):
    organization  >  project (optional)  >  applications / platforms
Applications are always rendered under their organization and never as an organization.

Usage:  python3 tools/build_fintech.py        (run from the repository root; no dependencies)
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "fintech-projects.json"
PAGE = ROOT / "index.html"
START = "<!-- fintech:start (generated from data/fintech-projects.json by tools/build_fintech.py; edit the JSON, not this block) -->"
END = "<!-- fintech:end -->"

e = lambda s: html.escape(s, quote=False)


def validate(projects):
    orgs = {p["organization"] for p in projects}
    for p in projects:
        assert p["organization"] and p["applications"], f"{p['id']}: organization and applications are required"
        clash = orgs.intersection(p["applications"])
        assert not clash, f"{p['id']}: application listed as an organization: {clash}"


def card(p, first):
    sub = ""
    if p.get("project"):
        sub += f'<span class="fx-sub"><span class="fx-k mono">Project</span>{e(p["project"])}</span>'
    if p.get("location"):
        sub += f'<span class="fx-sub"><span class="fx-k mono">Location</span>{e(p["location"])}</span>'
    apps = "".join(f'<i data-app>{e(a)}</i>' for a in p["applications"])
    return (
        f'<button type="button" role="tab" class="fx-card" data-proj="{p["id"]}" data-org="{e(p["organization"])}" '
        f'id="fx-t-{p["id"]}" aria-controls="fx-p-{p["id"]}" aria-selected="{"true" if first else "false"}" tabindex="{0 if first else -1}">'
        f'<svg class="ic fx-glyph" aria-hidden="true"><use href="#{p["glyph"]}"/></svg>'
        f'<span class="fx-k mono">Organization</span><strong>{e(p["organization"])}</strong>{sub}'
        f'<span class="fx-inv">{e(p["involvement"])}</span>'
        f'<span class="fx-k mono fx-apps-k">Applications / platforms</span><span class="fx-tags">{apps}</span></button>'
    )


def panel(p, first):
    title = e(p["organization"]) + (f'<span class="fx-h3-sub">{e(p["project"])}</span>' if p.get("project") else "")
    rows = ""
    if p.get("location"):
        rows += f'<div><dt>Location</dt><dd>{e(p["location"])}</dd></div>'
    rows += f'<div><dt>My involvement</dt><dd>{e(p["involvement"])}</dd></div>'
    apps = "".join(f'<li data-app>{e(a)}</li>' for a in p["applications"])
    rows += f'<div><dt>Applications / platforms</dt><dd><ul class="fx-apps" aria-label="Applications and platforms of {e(p["organization"])}">{apps}</ul></dd></div>'
    items = "".join(
        f'<li style="--n:{i}"><span class="fx-lab mono">{e(h["label"])}</span><p>{e(h["text"])}</p></li>'
        for i, h in enumerate(p["highlights"])
    )
    return (
        f'<div class="fx-panel" data-proj="{p["id"]}" data-org="{e(p["organization"])}" role="tabpanel" id="fx-p-{p["id"]}" '
        f'aria-labelledby="fx-t-{p["id"]}"{"" if first else " hidden"}>\n'
        f'          <header class="fx-head"><svg class="fx-mark" aria-hidden="true"><use href="#{p["glyph"]}"/></svg>'
        f'<span class="k mono">Fintech · Organization</span><h3>{title}</h3><dl class="fx-meta">{rows}</dl></header>\n'
        f'          <ul class="fx-items">{items}</ul>\n        </div>'
    )


def main():
    projects = json.loads(DATA.read_text(encoding="utf-8"))["projects"]
    validate(projects)
    block = (
        f'{START}\n      <div class="fx-list" role="tablist" aria-label="Fintech projects">'
        + "".join(card(p, i == 0) for i, p in enumerate(projects))
        + '</div>\n      <div class="fx-panels">\n        '
        + "".join(panel(p, i == 0) for i, p in enumerate(projects))
        + f"\n      </div>\n      {END}"
    )
    page = PAGE.read_text(encoding="utf-8")
    new, n = re.subn(re.escape(START) + r".*?" + re.escape(END), lambda m: block, page, flags=re.S)
    assert n == 1, "fintech markers not found exactly once in index.html"
    PAGE.write_text(new, encoding="utf-8")
    print(f"Rebuilt {len(projects)} fintech projects from {DATA.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
