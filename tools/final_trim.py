"""Finish the trimmed study path and collect everything that was cut.

The path itself (site.XPATH) is laid out in final_types.py: blocks in the order of the
day-before checklist, built from the three real papers (18/19, 19/20, 23/24).
Nothing is deleted: every topic and question that is not on it moves to site.OFF,
which the page shows as the "Off path" tab.
"""
import copy
import final_site as site
from final_lib import table

# section numbers that the kept notes mention, old layout → trimmed layout
RENUM = {"(5.1)": "(Block 2: design a counter)"}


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
<p><b>What this is.</b> Only what the three real papers ask (18/19, 19/20, 23/24). All three were set from these same slides, and they repeat the same ten question types. <b>Today:</b> every block, once. <b>Tomorrow:</b> the same questions again from a blank page, then the papers.</p>
<h3>Deep end: the rule for every page</h3>
<ol><li>Each page opens on a question. In most topics it is a <b>real exam question</b> (in bold in the contents). Read it and <b>struggle with it on paper</b>.</li>
<li>Then open the <b>notes</b> box above it (it stays closed until you click it) and reveal the solution one step at a time (Space).</li>
<li>Underneath are <b>three similar questions on the same page</b>. Do each one on paper, check it, tick it done.</li>
<li>Tick the page ✓ and move on.</li></ol>
<h3>Today's checklist</h3>
{table(["Block", "Topics", "Why"], [
    ["<b>Block 1</b><br>Combinational", "<b>The whole Question 1</b><br>Circuit → function → truth table<br>Σm and ΠM<br>K-maps<br>NAND and NOR circuits<br><b>A function on 2-to-4 active-low decoders</b>", "Question 1 on every paper. The decoder question on two."],
    ["<b>Block 2</b><br>The big design question", "Warm-up: JK, T and D flip-flops<br>Warm-up: excitation tables<br>Sequence detector: the method<br><b>Design a Moore sequence detector</b><br><b>Design a counter from its states</b>", "A whole question (80 to 100%) on every paper: a Moore detector on two, a counter on one."],
    ["<b>Block 3</b><br>Counters", "<b>Ripple count-down counter</b><br><b>Johnson counter</b>", "The ripple count-down counter is on every paper."],
    ["<b>Block 4</b><br>Hazards and asynchronous", "<b>Static hazards</b><br><b>Asynchronous circuit: transition table, flow table, stability</b><br><b>Asynchronous circuit with two state variables</b>", "Hazards on every paper. An asynchronous circuit on two."],
    ["<b>Block 5</b><br>Memory and transistors", "<b>Static against dynamic memory, and functions on a ROM</b><br><b>Transmission gate and XOR</b>", "“Static against dynamic memory” was asked twice."],
    ["<b>If time</b>", "Multiplexers", "The hint from class. On none of the three papers."]])}
<p>Topics in <b>bold</b> open on a real exam question.</p>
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
<p><b>Cut from the site</b> (on none of the three papers): latches, analysing a clocked circuit, flip-flop conversions, BCD counter, registers, races, flow table → circuit, memory sizes, PLDs.</p>
<p><b>Not in this year's slides:</b> noise margin and fan-out (19/20 Q5(a), (b)). Lecture 25 does not cover them, so they are left out.</p>
<p>On a phone, <b>tap any diagram</b> to see it full size.</p>
"""


def apply():
    new = site.XPATH
    plan = new[0]["topics"][0]
    plan["src"] = "Built from the three real papers (18/19, 19/20, 23/24) and this year's lecture slides"
    plan["qs"][0].update(q=PLAN, ref="Today's checklist")
    kept = {q["id"] for p in new for t in p["topics"] for q in t["qs"]}
    used = {t["id"] for p in new for t in p["topics"]}
    off = []
    for p in site.PATH:
        part = dict(title=p["title"], topics=[])
        for t in p["topics"]:
            if t["id"] == "plan":
                continue
            left = [q for q in t["qs"] if q["id"] not in kept and not q["id"].startswith("pp-")]
            if not left:
                continue
            nt = copy.copy(t)
            nt["qs"] = left
            nt["pri"] = 0
            if t["id"] in used:
                nt["id"] = t["id"] + "-x"
                nt["title"] = "More: " + t["title"]
            part["topics"].append(nt)
        if part["topics"]:
            off.append(part)
    site.PATH[:] = _fix(new)
    site.OFF = off
