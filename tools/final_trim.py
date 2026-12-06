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
<p><b>What this is.</b> Only what the three real papers ask (18/19, 19/20, 23/24). All three were set from these same slides, and they repeat the same ten question types. Every block is <b>two question types</b>, and every page is a <b>full exam question</b>. No warm-ups.</p>
<h3>Deep end: the rule for every page</h3>
<ol><li>Read the question and <b>struggle with it on paper</b>.</li>
<li>Stuck? Open the <b>notes</b> box above it (closed until you click it, in small drop-downs) and reveal the solution one step at a time (Space).</li>
<li>Then do the <b>three similar questions underneath</b>, on the same page. Tick each one done.</li>
<li>Tick the page ✓ and move on.</li></ol>
<h3>Today's checklist</h3>
{table(["Block", "Two question types", "On", "Budget today"], [
    ["<b>Block 1</b><br>Combinational", "Question 1: the whole combinational question<br>The decoder question", "every paper<br>two papers", "75 min<br>30 min"],
    ["<b>Block 2</b><br>The big design question", "Design a sequence detector<br>Design a counter from its states", "two papers<br>one paper", "90 min<br>45 min"],
    ["<b>Block 3</b><br>Counters", "Ripple count-down counter<br>Johnson counter + gates", "every paper<br>one paper", "35 min<br>30 min"],
    ["<b>Block 4</b><br>Hazards and asynchronous", "Static hazards<br>Asynchronous circuit: transition table, flow table, stability", "every paper<br>two papers", "45 min<br>50 min"],
    ["<b>Block 5</b><br>Memory and transistors", "Functions on a ROM, static against dynamic memory<br>Transmission gate and XOR", "two papers<br>one paper", "30 min<br>15 min"],
    ["<b>If time</b>", "A function on a multiplexer", "class hint only", "15 min"]])}
<p><b>About 7½ hours of work in all.</b> The budget is for the real question plus <b>one</b> similar question on each page. The other similar questions are tomorrow's practice. When a topic's time is up, move on: every topic is worth the same.</p>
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
