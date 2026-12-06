"""Trim the study path to what the three real papers ask (18/19, 19/20, 23/24).

Runs after the whole path has been built (final_path_a/b/c, final_demos). Nothing is
deleted: every topic and question that is not on the trimmed path moves to site.OFF,
which the page shows as the "Off path" tab.

SPEC is the day-before-the-exam checklist, in the order to study it:
(part title, [(topic id, [question ids to keep], new source line, stars)]).
Stars: 3 = on every paper, 2 = on two of the three, 1 = on one, 0 = class hint only.
"""
import copy
import final_site as site
from final_lib import table

SPEC = [
    ("Start here", [("plan", ["plan-1"], None, 0)]),
    ("Combinational logic · Q1 on every paper", [
        ("c1", ["t1-1", "t1-3"], "Lecture 4 · 18/19 Q1(a) · 23/24 Q1(a), (b)", 3),
        ("c2", ["t2-1", "t2-3"], "Lectures 4–5 · 18/19 Q1(b) · 19/20 Q1(a) · 23/24 Q1(c)", 3),
        ("c3", ["t3-2", "t3-3", "t3-5"], "Lectures 5–6 · inside Q1, the hazard question and the design question on all three papers", 3),
        ("c4", ["t4-2", "t4-5"], "Lecture 6 · 18/19 Q1(c), (d) · 19/20 Q1(b) · 23/24 Q1(d)", 3),
        ("c6", ["dec-1", "dec-2"], "Lecture 9 · 18/19 Q2(a) · 19/20 Q2(a)", 2),
    ]),
    ("Flip-flops · the tables every design needs", [
        ("f3", ["t5-1"], "Lectures 11–12, slides 34–39 · used in every counter and design question", 3),
        ("f4", ["t5-2", "exc-1"], "Lectures 14–16, slides 14–16 · step 3 of every design question", 3),
    ]),
    ("The big design question · 20 to 25% of every paper", [
        ("s2", ["sd-1", "sd-3"], "Lectures 14–16 · 18/19 Q4(b) · 19/20 Q3", 3),
        ("s3", ["h2-3"], "Lectures 14–16, slides 5 and 12–25 · 18/19 Q4(b) · 19/20 Q3", 3),
        ("s4", ["mo-1", "mo-3"], "Lectures 14–16, slides 26–32 · 18/19 Q4 · 19/20 Q3 (both papers asked for Moore)", 3),
        ("k1", ["t7-1", "t7-3"], "Lectures 17–18, slides 2–10 · 23/24 Q3", 3),
    ]),
    ("Counters", [
        ("k2", ["t6-1", "pp-2a"], "Lectures 17–18, slides 11–16 · 18/19 Q3(b) · 19/20 Q2(b) · 23/24 Q2(a)", 3),
        ("r5", ["rj-1", "rj-2"], "Lecture 20 · 18/19 Q3(a) is the slide 10 exercise", 1),
    ]),
    ("Hazards and asynchronous circuits", [
        ("y5", ["hz-s", "t8-3", "hz-0"], "Lectures 23–24, slides 30–38 · 18/19 Q2(b) · 19/20 Q1(c) · 23/24 Q2(b)", 3),
        ("y1", ["t9-1", "t9-3"], "Lectures 23–24, slides 2–23 · 23/24 Q4 · 18/19 Q5(a)", 2),
        ("y2", ["as2-1"], "Lectures 23–24, slides 13–16 · 18/19 Q5(a)", 2),
    ]),
    ("Facts to memorise", [
        ("m2", ["rom-2", "rom-1"], "Lecture 21, slides 14–33 · 18/19 Q5(b) · 19/20 Q4", 2),
        ("m4", ["cm-1"], "Lecture 25 · 19/20 Q5(c)", 1),
    ]),
    ("If time · the class hint", [
        ("c5", ["h1-2", "h1-1"], "Lecture 10 · hinted in class, but on none of the three papers", 0),
    ]),
]

# section numbers that the kept notes mention, old layout → trimmed layout
RENUM = {"(5.1)": "(4.4)"}


def _fix(o):
    """Renumber in place (questions are shared with the Papers tab, so they must stay the same objects)."""
    if isinstance(o, str):
        for a, b in RENUM.items():
            o = o.replace(a, b)
        return o
    if isinstance(o, list):
        for i, x in enumerate(o):
            o[i] = _fix(x)
    elif isinstance(o, dict):
        for k in o:
            o[k] = _fix(o[k])
    return o


PLAN = f"""
<p><b>What this is.</b> The study path, cut down to <b>only what the three real papers ask</b> (18/19, 19/20, 23/24). All three were set from these same slides, and they repeat the same ten question types. Today you learn each type once. Tomorrow you practise them in the <b>Exam types</b> tab.</p>
<h3>The rule for every topic (25 minutes at most)</h3>
<ol><li>Open the <b>Notes</b> box. Play with the <b>Try it</b> demo if there is one.</li>
<li>Do question 1 <b>on paper</b>. Then reveal it step by step (Space).</li>
<li>Press <b>Similar question</b> (S) and do that one alone.</li>
<li>Tick it ✓ and move on. Do not do every question.</li></ol>
<h3>Today's checklist</h3>
{table(["Block", "Topics", "Why"], [
    ["<b>1</b> · Combinational", "2.1 Circuit → function → truth table<br>2.2 Σm and ΠM<br>2.3 K-maps<br>2.4 NAND and NOR circuits<br>2.5 Decoders", "Question 1 on every paper. Decoders on two."],
    ["<b>2</b> · The big design question", "3.1 JK, T and D flip-flops<br>3.2 Excitation tables<br>4.1 Sequence detector: state diagram<br>4.2 Design it with JK flip-flops<br>4.3 The Moore version<br>4.4 Synchronous counter", "A whole question (80 to 100%) on every paper: a sequence detector on two, a counter on one."],
    ["<b>3</b> · Counters", "5.1 Ripple counter<br>5.2 Johnson counter", "The ripple count-down counter is on every paper."],
    ["<b>4</b> · Hazards and asynchronous", "6.1 Static hazards<br>6.2 Transition table, flow table, stability<br>6.3 Two state variables", "Hazards on every paper. An asynchronous circuit on two."],
    ["<b>5</b> · Facts", "7.1 SRAM, DRAM and ROM<br>7.2 Transmission gate and XOR", "“Static against dynamic memory” was asked twice."],
    ["If time", "8.1 Multiplexers", "The hint from class. On none of the three papers."]])}
<h3>What the three papers asked</h3>
{table(["Question type", "18/19", "19/20", "23/24"], [
    ["Combinational: function → Σm, ΠM → K-map → gates", "Q1", "Q1(a), (b)", "Q1"],
    ["Static hazards", "Q2(b)", "Q1(c)", "Q2(b)"],
    ["Ripple count-down counter", "Q3(b)", "Q2(b)", "Q2(a)"],
    ["Design a synchronous machine (whole question)", "Q4(b) Moore, 101", "Q3 Moore, two sequences", "Q3 two count loops"],
    ["Function on 2-to-4 active-low decoders", "Q2(a)", "Q2(a)", ""],
    ["Asynchronous circuit: transition and flow tables", "Q5(a)", "", "Q4"],
    ["Static against dynamic memory", "Q5(b)", "Q4(a)", ""],
    ["Johnson counter + gates", "Q3(a)", "", ""],
    ["Functions on a ROM", "", "Q4(b)", ""],
    ["Moore against Mealy · transmission gate XOR", "Q4(a)", "Q5(c)", ""]])}
<p>★★★ in the contents = on every paper. ★★ = on two. ★ = on one.</p>
<p><b>Cut from the path</b> (on none of the three papers): latches, analysing a clocked circuit, flip-flop conversions, BCD counter, registers, races, flow table → circuit, memory sizes, PLDs. They are all still there in the <b>Off path</b> tab.</p>
<p><b>Not in this year's slides:</b> noise margin and fan-out (19/20 Q5(a), (b)). Lecture 25 does not cover them, so they are left out.</p>
<p>On a phone, <b>tap any diagram</b> to see it full size.</p>
"""


def apply():
    by_id = {t["id"]: (p, t) for p in site.PATH for t in p["topics"]}
    new, kept = [], set()
    for title, topics in SPEC:
        part = dict(title=title, topics=[])
        for tid, qids, src, pri in topics:
            _, t = by_id[tid]
            have = {q["id"]: q for q in t["qs"]}
            missing = [i for i in qids if i not in have]
            assert not missing, (tid, missing)
            nt = dict(t)
            nt["qs"] = [have[i] for i in qids]
            nt["pri"] = pri
            if src:
                nt["src"] = src
            kept.update((tid, i) for i in qids)
            part["topics"].append(nt)
        new.append(part)
    new[0]["topics"][0]["src"] = "Built from the three real papers (18/19, 19/20, 23/24) and this year's lecture slides"
    new[0]["topics"][0]["qs"][0] = dict(new[0]["topics"][0]["qs"][0], q=PLAN, ref="Today's checklist")

    on_path = {tid for _, ts in SPEC for tid, *_ in ts}
    off = []
    for p in site.PATH:
        part = dict(title=p["title"], topics=[])
        for t in p["topics"]:
            if t["id"] == "plan":
                continue
            left = [q for q in t["qs"] if (t["id"], q["id"]) not in kept and not q["id"].startswith("pp-")]
            if not left:
                continue
            nt = copy.copy(t)
            nt["qs"] = left
            nt["pri"] = 0
            if t["id"] in on_path:
                nt["id"] = t["id"] + "-x"
                nt["title"] = "More: " + t["title"]
            part["topics"].append(nt)
        if part["topics"]:
            off.append(part)
    site.PATH[:] = _fix(new)
    site.OFF = off
