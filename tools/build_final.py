"""Build the final-exam Lock-In page: docs/final/data.js + figures, and stamp index.html.

Run: python3 tools/build_final.py

Content lives in final_path_a.py, final_path_b.py (the study path, slide order),
final_path_c.py (2.7 and 4.5 whole exam-style questions, extra practice on every topic)
and final_papers.py (23/24 paper + mocks). Builders are in final_q.py,
final_more.py and final_design.py; circuit drawings in final_draw.py.
Every answer is computed and asserted there.
"""
import shutil
import glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "docs", "final")
for f in glob.glob(os.path.join(OUT, "fig", "*.svg")):  # figures are all redrawn below
    os.remove(f)
sys.path.insert(0, HERE)
import final_site as site  # noqa: E402
import final_path_a, final_path_b, final_path_c, final_papers  # noqa: E402,F401
import final_demos  # noqa: E402,F401  (the "Try it" boxes at the top of the notes)
import final_types  # noqa: E402,F401  (the three real papers: worked parts, question types, the exam path)
import final_trim  # noqa: E402  (everything that is not on the exam path moves to Off path)

final_trim.apply()
MODES = ("path", "papers")

VERSION = "2026-12-06a"
data = dict(version=VERSION, module="EEEN20050 Digital Electronics", path=site.PATH, papers=site.PAPERS)

# unicode super/subscripts have no glyph in the page font: turn them into real <sup>/<sub>
SUP = dict(zip("⁰¹²³⁴⁵⁶⁷⁸⁹⁺ⁿᵏᵐ", "0123456789+nkm"))
SUB = dict(zip("₀₁₂₃₄₅₆₇₈₉", "0123456789"))


def clean(o):
    if isinstance(o, str):
        o = re.sub("[" + "".join(SUP) + "]+", lambda m: "<sup>" + "".join(SUP[c] for c in m.group()) + "</sup>", o)
        return re.sub("[" + "".join(SUB) + "]+", lambda m: "<sub>" + "".join(SUB[c] for c in m.group()) + "</sub>", o)
    if isinstance(o, list):
        return [clean(x) for x in o]
    if isinstance(o, dict):
        for k in o:
            o[k] = clean(o[k])
    return o


clean(site.EX)
clean(data)

# ---------------------------------------------------------------- checks
ids, nq, nsim = {}, 0, 0
for mode in MODES:
    seen = set()
    for p in data[mode]:
        for t in p["topics"]:
            assert t["qs"], t["id"]
            for q in t["qs"]:
                assert q["id"] not in seen, "duplicate id in " + mode + ": " + q["id"]
                seen.add(q["id"])
                assert q["q"] and (q.get("page") or (q["steps"] and q["a"])), q["id"]
                if q["id"] in ids:
                    assert ids[q["id"]] is q, "two different questions share the id " + q["id"]
                ids[q["id"]] = q
    data[mode + "_n"] = len(seen)
blob = json.dumps(data, ensure_ascii=False)
for src in set(re.findall(r'<img src=\\"([^"\\]+)\\"', blob)):
    assert os.path.exists(os.path.normpath(os.path.join(OUT, src))), "missing figure " + src
nq = sum(1 for q in ids.values() if not q.get("page"))
nsim = sum(len(q.get("sims", ())) + ("sim" in q) for q in ids.values())
used = {os.path.basename(s) for s in re.findall(r'fig/([^"\\]+\.svg)', blob)}
# figures the "Notes as we go" pop-up shows: hand-drawn ones are copied in from tools/note_figs, and none may go missing
for f in glob.glob(os.path.join(HERE, "note_figs", "*.svg")):
    shutil.copy(f, os.path.join(OUT, "fig", os.path.basename(f)))
with open(os.path.join(OUT, "mynotes.js"), encoding="utf8") as f:
    note_figs = set(re.findall(r'fig/([^"\'\\]+\.svg)', f.read()))
for nf in note_figs:
    assert os.path.exists(os.path.join(OUT, "fig", nf)), "the notes pop-up shows a missing figure: " + nf
used |= note_figs
for f in glob.glob(os.path.join(OUT, "fig", "*.svg")):  # drop figures nothing points at
    if os.path.basename(f) not in used:
        os.remove(f)

with open(os.path.join(OUT, "data.js"), "w", encoding="utf8") as f:
    f.write("window.DATA = " + blob + ";\n")
ver = hashlib.md5(blob.encode("utf8")).hexdigest()[:8]

# interactive demos: join tools/demos/*.js into one file, and check every demo the notes ask for exists
js = ""
for f in sorted(glob.glob(os.path.join(HERE, "demos", "*.js"))):
    with open(f, encoding="utf8") as fh:
        js += fh.read().rstrip() + "\n"
have = set(re.findall(r"DEMOS\.(\w+)\s*=", js))
want = set(re.findall(r'data-demo=\\"(\w+)\\"', blob))
assert want <= have, "demo used in the notes but not written: " + ", ".join(sorted(want - have))
with open(os.path.join(OUT, "demos.js"), "w", encoding="utf8") as f:
    f.write(js)
dver = hashlib.md5(js.encode("utf8")).hexdigest()[:8]

ip = os.path.join(OUT, "index.html")
with open(ip, encoding="utf8") as f:
    h = f.read()
h2 = re.sub(r'<script src="data\.js(\?v=\w+)?"></script>', f'<script src="data.js?v={ver}"></script>', h)
assert h2 != h or ver in h
assert '<script src="demos.js' in h2, "index.html must load demos.js"
h2 = re.sub(r'<script src="demos\.js(\?v=\w+)?"></script>', f'<script src="demos.js?v={dver}"></script>', h2)
with open(os.path.join(OUT, "buddy.js"), "rb") as f:  # the lock-in buddy: stamp it so a new version is fetched
    bver = hashlib.md5(f.read()).hexdigest()[:8]
assert '<script src="buddy.js' in h2, "index.html must load buddy.js"
h2 = re.sub(r'<script src="buddy\.js(\?v=\w+)?"></script>', f'<script src="buddy.js?v={bver}"></script>', h2)
with open(ip, "w", encoding="utf8") as f:
    f.write(h2)
print("study path:", sum(len(p["topics"]) for p in site.PATH), "topics,", data["path_n"], "screens")
print("papers:", len(site.PAPERS), "papers,", data["papers_n"], "parts")
print("questions", nq, "· similar questions", nsim, "· figures", len(used), "· data.js?v=" + ver)
print("demos:", len(have), "written,", len(want), "used in the notes · demos.js?v=" + dver)
