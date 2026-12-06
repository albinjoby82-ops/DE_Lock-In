"""The three real papers (18/19, 19/20, 23/24) turned into study material.

1. E: every part of the 18/19 and 19/20 papers, worked (the 23/24 parts are site.EX).
2. Path topic 4.5: the three real design questions, with the one pattern they share.
3. The Exam types tab (site.TYPES): each question type, the real questions, more like them.
4. The two older papers added to the Exam papers tab.

Only material that is in this year's slides is used. Runs after final_path_a/b/c."""
from final_site import *
from final_exam import *
import final_site as site
import final_path_a as A
import final_path_b as B
import final_path_c as C

E = {}
MK = C.MK


def real(id, ref, prompt, steps, a, sim=None):
    it = xq(id, ref, prompt, steps, a)
    if sim:
        it["sim"] = mk(*sim)
    E[id] = it
    return it


def same(a, b, names):
    """Two expressions are the same function."""
    for m in range(1 << len(names)):
        env = {names[i]: (m >> (len(names) - 1 - i)) & 1 for i in range(len(names))}
        assert ev(a, env) == ev(b, env), (a, b, m)


# ===================================================================== the big design question
# ---- 18/19 Q4(a): Moore against Mealy
MM_STEPS = [
    ["Draw the two block diagrams. Both have next-state logic, flip-flops and output logic:" + img(seq("moore-vs-mealy"), "Moore and Mealy block diagrams", True),
     "The only difference in the drawing is one wire: in the Mealy machine the input also goes to the output logic."],
    ["<b>Moore:</b> the outputs are a function of the <b>current state only</b>. They change only after a clock edge, so they are <b>synchronised</b> with the clock.",
     "The state changes only on the clock edge, and the output follows the state."],
    ["<b>Mealy:</b> the outputs are a function of the <b>current state and the inputs</b>. They react to an input change <b>at once</b>, without waiting for the next clock edge, so they may change asynchronously.",
     "The input reaches the output logic directly, so nothing makes it wait for the clock."],
    ["On a state diagram: Moore writes the output <b>inside the circle</b> (state / output). Mealy writes it <b>on the arrow</b> (input / output).",
     "Draw one small circle of each kind beside your block diagrams. The question asks for diagrams."],
    ["A Moore machine often needs <b>more states</b>. Example: a detector for 1001 has 4 states as a Mealy machine and 5 as a Moore machine.",
     "Moore needs a state that means “the whole pattern has just arrived”. Mealy puts that 1 on an arrow instead."],
]
real("e18-4a", "Exam 18/19 · Q4(a) · 20%",
     "<p>Use appropriate diagrams to briefly explain the differences between Moore and Mealy finite state machines.</p>" + MK("20%", 5),
     MM_STEPS, "Moore: output = f(state), inside the circle, synchronous. Mealy: output = f(state, input), on the arrow, reacts at once. Moore often needs more states.")

# ---- 18/19 Q4(b): Moore detector for 101, T flip-flops
NAME_M = lambda pat, kind: [f"Name the machine: a <b>sequence detector</b> for {' '.join(pat)}, overlap allowed. <b>Moore</b>, so the output goes inside the circle and there must be a state that means “{pat} has just arrived”. {kind} flip-flops.",
                            "A Moore detector for an n-bit pattern has n + 1 states."]
s_, R_, a_ = p_detector(["101"], "T", "e18-q4", moore=True, sample="1010110")
same("Q0 ^ X", R_["eqs"]["T0"], ["Q1", "Q0", "X"])
s_.insert(4, ["Fewest gates: " + M("T0 = Q0'X + Q0X' = Q0 ^ X") + " is <b>one XOR gate</b>.", "The question says to minimise the logic gates. Two terms of the form AB' + A'B are always one XOR."])
# the same machine with the codes in Gray order uses fewer gates: checked here
_T = {(c[i], x): (c[j], None) for c in [{0: 0, 1: 1, 2: 3, 3: 2}] for (i, x), (j, z) in det_table(["101"], True)[1].items()}
_G = fsm_design(2, _T, "T", moore_out={0: 0, 1: 0, 3: 0, 2: 1})
assert _G["eqs"] == {"T1": "Q0X' + Q1Q0'X", "T0": "Q0'X + Q1", "Y": "Q1Q0'"}
s_.append(["For the last mark: the gate count depends on the codes you pick. With A = 00, B = 01, C = 11, D = 10 the same method gives" + DD("T1 = Q0X' + Q1Q0'X \\qquad T0 = Q0'X + Q1 \\qquad Y = Q1Q0'"),
           "You are not expected to try every code. Codes in order, biggest K-map groups, and one sentence saying that another assignment could use fewer gates."])
s2_, _, a2_ = p_detector(["110"], "T", "e18-q4s", moore=True, sample="1101100")
P_184B = ("<p>Use <b>T flip-flops</b> and external gates to design a one-input and one-output synchronous <b>Moore</b> machine that will detect the occurrence of the sequence <b>{}</b> in a sequence of binary bits. "
          "The machine should output logic-1 only while the last bit of the sequence is detected and logic-0 at all other times. Overlapping sequences are to produce a logic-1 output. "
          "Minimise the number of flip-flops and logic gates used. Show the detailed design procedure and sketch the logic diagram.</p>" + MK("80%", 19))
real("e18-4b", "Exam 18/19 · Q4(b) · 80%", P_184B.format("101"), [NAME_M("101", "T")] + s_, a_,
     sim=(P_184B.format("110"), [NAME_M("110", "T")] + s2_, a2_))

# ---- 19/20 Q3: Moore detector for two sequences, one circuit
P_193 = ("<p>Design a one-input and one-output synchronous binary <b>Moore</b> machine that detects the occurrence of two specific 3-bit binary sequences, <b>{0}</b> and <b>{1}</b> (left-hand bit first for both):</p>"
         "<ol><li>If no sequence is detected, the output is 00.</li><li>If {0} is detected, the output {2} is generated.</li><li>If {1} is detected, the output {3} is generated.</li>"
         "<li>Do not distinguish which sequence comes first.</li><li>The two sequences must be detected by <b>ONE</b> circuit block. Two separate circuits will not receive marks.</li>"
         "<li>Overlapping sequences should be detected.</li><li>Use either JK or T flip-flops, with the minimum number of flip-flops and external gates.</li></ol>"
         "<p>Give detailed design procedures: state diagram, state tables, binary representation, logic simplification and logic circuit diagram.</p>" + MK("100%", 24))
NAME_2 = lambda a, b: [f"Name the machine: a <b>sequence detector</b> for two patterns, {a} and {b}, in one circuit. <b>Moore</b>, so each finished pattern needs its own state with its output written inside. Choose <b>JK</b> flip-flops.",
                       "JK or T is your choice. Half of every J and K column is x, so JK gives smaller equations (checked: fewer gates than T for this machine)."]
TIDY_193 = ({"J2": "Q1(Q0 ^ X)", "K2": "X + Q0", "K1": "X + Q0", "J0": "(Q1 + X)'", "K0": "(Q1 ^ X)'"},
            "<b>Fewest gates.</b> Look for one-gate forms and shared gates:" + DD("K2 = K1 = X + Q0 \\;\\text{(one OR gate, used twice)}") + DD("J0 = Q1'X' = (Q1 + X)' \\;\\text{(one NOR)}")
            + DD("K0 = Q1'X' + Q1X = (Q1 ^ X)' \\;\\text{(one XNOR)}") + DD("J2 = Q1(Q0 ^ X) \\;\\text{(one XOR, one AND)}") + "<p>J<sub>1</sub> = Q<sub>0</sub> and Z<sub>0</sub> = Q<sub>2</sub> are wires. Total: <b>6 gates</b>.</p>",
            "The question asks for the minimum number of external gates. Two inputs with the same equation share one gate. AB' + A'B is one XOR, AB + A'B' is one XNOR, A'B' is one NOR.")
s3_, R3_, z3_, a3_ = p_moore2(["010", "001"], {"010": "01", "001": "11"}, "JK", "e19-q3", "0010100", order=[0, 1, 2, 4, 5, 3], tidy=TIDY_193)
_, Rt_, zt_, _ = p_moore2(["010", "001"], {"010": "01", "001": "11"}, "T", "e19-q3t", "0010100", order=[0, 1, 2, 4, 5, 3])
_n = lambda eqs: sum(len(e.split("+")) > 1 for e in eqs.values() if e not in "01") + sum(sum(1 for t in e.split("+") if len(re.findall(r"[A-Z][0-9]?", t)) > 1) for e in eqs.values())
assert _n({**R3_["eqs"], **z3_}) < _n({**Rt_["eqs"], **zt_})  # JK really is the smaller choice here
s4_, _, _, a4_ = p_moore2(["110", "100"], {"110": "01", "100": "10"}, "JK", "e19-q3s", "1100110", order=[0, 1, 3, 5, 4, 2])
real("e19-3", "Exam 19/20 · Q3 · 100%", P_193.format("010", "001", "01", "11"), [NAME_2("010", "001")] + s3_, a3_,
     sim=(P_193.format("110", "100", "01", "10"), [NAME_2("110", "100")] + s4_, a4_))

# ===================================================================== the exam path (the Study path tab)
# Blocks in the order of the day-before checklist. A "deep" topic opens on the real exam
# question, with its notes folded away above it. Anything not used here goes to Off path.
OLD = {t["id"]: t for p in PATH for t in p["topics"]}
QS = {q["id"]: q for t in OLD.values() for q in t["qs"]}
X = []
site.XPATH = X


def item(i):
    return E.get(i) or EX.get(i) or QS[i]


def block(title):
    X.append(dict(title=title, topics=[]))


def keep(tid, qids, src, pri, title=None, deep=False):
    """An existing topic, cut down to these questions (real exam parts first)."""
    t = dict(OLD[tid], qs=[item(i) for i in qids], src=src, pri=pri)
    if title:
        t["title"] = title
    if deep:
        t["deep"] = True
    X[-1]["topics"].append(t)
    return t


def deep(id, title, src, pri, learn, qids, check=None, label="The pattern and the notes (open if you are stuck)"):
    """A question type: opens on the real exam question."""
    t = dict(id=id, title=title, src=src, learn=learn, check=dict(q=check[0], a=check[1]) if check else None, pri=pri, qs=[item(i) for i in qids], deep=True, label=label)
    X[-1]["topics"].append(t)
    return t


# names for the 23/24 parts, so the contents say what each one is
for k, nm in {"pp-1a": "circuit → Boolean function", "pp-1b": "truth table and K-map", "pp-1c": "Σm and ΠM", "pp-1d": "simplify, two-level NAND",
              "pp-2a": "ripple count-down, D flip-flops, waveforms", "pp-2b": "static-1 hazard", "pp-3": "counter with two loops, JK flip-flops",
              "pp-4a": "transition table", "pp-4b": "flow table", "pp-4c": "stability"}.items():
    a, b, c = EX[k]["ref"].split(" · ")
    EX[k]["ref"] = f"{a} · {b} · {nm} · {c}"
E["e18-4a"]["ref"] = "Exam 18/19 · Q4(a) · Moore against Mealy · 20%"
E["e18-4b"]["ref"] = "Exam 18/19 · Q4(b) · Moore detector, 101, T flip-flops · 80%"
E["e19-3"]["ref"] = "Exam 19/20 · Q3 · Moore detector, two sequences, one circuit · 100%"

PATTERN = f"""<p><b>Every paper has one question that says “design a synchronous … machine”.</b> It is worth 80 to 100% of a question: about 24 minutes.</p>
{table(["Paper", "Machine", "Flip-flops", "States → flip-flops"], [
    ["18/19 Q4(b)", "Moore detector for 101", "T", "4 → 2"],
    ["19/20 Q3", "Moore detector for 010 and 001, two-bit output", "JK or T", "6 → 3"],
    ["23/24 Q3", "counter with two loops", "JK", "8 → 3"]])}
<p><b>The pattern: the same six lines every time.</b> Write them down the margin before you start.</p>
<ol><li><b>State diagram.</b> Detector: one circle for each “how much of the pattern so far”. Counter: the loop you are given.</li>
<li><b>State table.</b> Present state, X, next state, output.</li>
<li><b>Binary codes.</b> Codes in order. The smallest n with 2ⁿ ≥ states is the number of flip-flops. Spare codes are x.</li>
<li><b>Flip-flop inputs</b> for every row, from this table:{ET}</li>
<li><b>K-map</b> every flip-flop input and every output → the logic functions.</li>
<li><b>Logic diagram.</b> Flip-flops on one clock, each function drawn as gates on its input.</li></ol>
<p><b>Only line 1 and the flip-flop type change.</b></p>
{table(["The question says", "What you do"], [
    ["Moore", "output inside the circle · one extra state per pattern that means “it has just arrived” · the output K-map uses the state bits only"],
    ["T flip-flops", "T = 1 exactly where the bit changes"],
    ["JK flip-flops", "present bit 0 → J = next bit, K = x · present bit 1 → K = opposite of next bit, J = x"],
    ["two sequences, ONE circuit block", "one state diagram · both patterns share the early states"],
    ["two modes, depending on its initial state", "both loops in one state table · no input"],
    ["minimum number of gates", "biggest groups, use every x · share a gate when two inputs have the same function · spot XOR and NOR"]])}"""
HR = '<hr style="border:0;border-top:1px solid #d6d6d6;margin:18px 0">'

block("Start here")
X[-1]["topics"].append(dict(OLD["plan"], qs=[dict(QS["plan-1"])]))

block("Block 1 · Combinational")
keep("c1", ["pp-1a", "pp-1b", "t1-1", "t1-3"], "Lecture 4 · 18/19 Q1(a) · 23/24 Q1(a), (b)", 3, deep=True)
keep("c2", ["pp-1c", "t2-1", "t2-3"], "Lectures 4–5 · 18/19 Q1(b) · 19/20 Q1(a) · 23/24 Q1(c)", 3, deep=True)
keep("c3", ["t3-2", "t3-3", "t3-5"], "Lectures 5–6 · inside Q1, the hazard question and the design question on all three papers", 3)
keep("c4", ["pp-1d", "t4-2", "t4-5"], "Lecture 6 · 18/19 Q1(c), (d) · 19/20 Q1(b) · 23/24 Q1(d)", 3, deep=True)
keep("c6", ["dec-1", "dec-2"], "Lecture 9 · 18/19 Q2(a) · 19/20 Q2(a)", 2, title="Decoders")

block("Block 2 · The big design question")
keep("f3", ["t5-1"], "Lectures 11–12, slides 34–39 · used in every counter and design question", 3, title="Warm-up: JK, T and D flip-flops")
keep("f4", ["t5-2", "exc-1"], "Lectures 14–16, slides 14–16 · line 4 of every design question", 3, title="Warm-up: excitation tables")
keep("s2", ["sd-1", "h2-3", "sd-3"], "Lectures 14–16, slides 2–25 and 33–35 · the slides' own example", 3, title="Sequence detector: the method (Mealy, 1001)")["learn"] = OLD["s2"]["learn"] + HR + OLD["s3"]["learn"]
deep("s6", "Design a Moore sequence detector", "The real questions: 18/19 Q4 · 19/20 Q3 · on paper first", 3,
     PATTERN + HR + OLD["s4"]["learn"], ["e18-4b", "e19-3", "e18-4a", "mo-1", "mo-3"],
     check=("19/20 Q3 has 6 states. How many flip-flops, and what happens to the spare codes?", "<b>3</b> (2² = 4 is too few, 2³ = 8 is enough). The 2 spare codes are <b>x</b> in every K-map."))
deep("s7", "Design a counter from its states", "The real question: 23/24 Q3 · on paper first", 3,
     "<p><b>The pattern.</b> A counter is the design question with <b>no input X</b>: the next state is just the next number in the loop. Same six lines: state diagram → state table → codes → J K from the excitation table → K-maps → logic diagram. “Two modes” means two loops in <b>one</b> state table.</p>" + HR + OLD["k1"]["learn"],
     ["pp-3", "t7-1", "t7-3"], check=OLD["k1"]["check"] and (OLD["k1"]["check"]["q"], OLD["k1"]["check"]["a"]))

block("Block 3 · Counters")
keep("k2", ["pp-2a", "t6-1"], "Lectures 17–18, slides 11–16 · 18/19 Q3(b) · 19/20 Q2(b) · 23/24 Q2(a)", 3, title="Ripple count-down counter", deep=True)
keep("r5", ["rj-2", "rj-1"], "Lecture 20 · 18/19 Q3(a) is the slide 10 exercise", 1, title="Johnson counter", deep=True)

block("Block 4 · Hazards and asynchronous")
keep("y5", ["pp-2b", "hz-s", "t8-3", "hz-0"], "Lectures 23–24, slides 30–38 · 18/19 Q2(b) · 19/20 Q1(c) · 23/24 Q2(b)", 3, deep=True)
keep("y1", ["pp-4a", "pp-4b", "pp-4c", "t9-1", "t9-3"], "Lectures 23–24, slides 2–23 · 23/24 Q4 · 18/19 Q5(a)", 2, deep=True)
keep("y2", ["as2-1"], "Lectures 23–24, slides 13–16 · 18/19 Q5(a)", 2)

block("Block 5 · Facts to memorise")
keep("m2", ["rom-2", "rom-1"], "Lecture 21, slides 14–33 · 18/19 Q5(b) · 19/20 Q4", 2, title="SRAM, DRAM and ROM")
keep("m4", ["cm-1"], "Lecture 25 · 19/20 Q5(c)", 1, title="Transmission gate and XOR")

block("If time · the class hint")
keep("c5", ["h1-2", "h1-1"], "Lecture 10 · hinted in class, but on none of the three papers", 0)
