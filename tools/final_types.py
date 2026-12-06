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

# ===================================================================== practice in the exam's wording
P = {}


def prac(id, ref, prompt, steps, a, sim=None):
    it = xq(id, ref, prompt, steps, a)
    if sim:
        it["sim"] = mk(*sim)
    P[id] = it
    return it


def ph(title, steps):
    """Start a part of a question: a header on its first step."""
    steps = [list(x) for x in steps]
    steps[0][0] = f'<div class="parth">{title}</div>' + steps[0][0]
    return steps


# ---- more Moore detectors for two sequences (like 19/20 Q3)
def two_seq(key, a, b, oa, ob, kind, sample, order=None):
    st, _, _, ans = p_moore2([a, b], {a: oa, b: ob}, kind, key, sample, order=order)
    return (P_193.format(a, b, oa, ob).replace("Use either JK or T flip-flops", f"Use {kind} flip-flops"),
            [[f"Name the machine: a sequence detector for two patterns, {a} and {b}, in one circuit. <b>Moore</b>, so each finished pattern needs its own state. {kind} flip-flops.", "Same six lines as every design question."]] + st, ans)


prac("xm-1", "Like 19/20 Q3 · two sequences 101 and 110, JK", *two_seq("xm-1", "101", "110", "01", "10", "JK", "1101011"), sim=two_seq("xm-1s", "011", "010", "01", "11", "T", "0110100"))

# ===================================================================== counters
# ---- ripple count-down: 18/19 Q3(b) and 19/20 Q2(b)
RIP_HOW = lambda kind, n: ["<b>How it works</b>, in three lines:<ol><li>" + {"JK": "J = K = 1", "T": "T = 1", "D": "D = Q'"}[kind] + " makes every flip-flop <b>toggle</b> each time it is clocked.</li>"
                           "<li>Q<sub>0</sub> is clocked by the count pulses, so it toggles on every pulse. Each later flip-flop is clocked by the Q of the one before it, so it toggles only when that Q goes 0 → 1. Counting down, that is exactly when a borrow is needed.</li>"
                           f"<li>So the count goes {'0' * n} → {'1' * n} → {bits((1 << n) - 2, n)} → … → {bits(1, n)} → {'0' * n}. The change passes from one flip-flop to the next, which is why it is called a <b>ripple</b> counter.</li></ol>",
                           "“Briefly explain” = the toggle connection, what clocks each stage, and the count sequence. Three lines is enough."]
P_RIP = "<p>Draw the logic diagram of a {}-bit binary ripple countdown counter using {} flip-flops.{}</p>"
r18 = p_ripple(3, "D", True, "e18-q3b")
real("e18-3b", "Exam 18/19 · Q3(b) · ripple count-down, D flip-flops · 40%", P_RIP.format("three", "D", "") + MK("40%", 10),
     r18[:3] + [["Check it with the waveforms (not asked, but it proves the count goes down):" + img("e18-q3b-wave", "waveforms"), r18[3][1]]],
     "D = Q' on each flip-flop · each later stage clocked from the previous Q (rising-edge flip-flops)",
     sim=(P_RIP.format("four", "T", ""), p_ripple(4, "T", True, "e18-q3bs")[:4], "T = 1 on each flip-flop · each later stage clocked from the previous Q (rising-edge flip-flops)"))
r19 = p_ripple(3, "JK", True, "e19-q2b")
real("e19-2b", "Exam 19/20 · Q2(b) · ripple count-down, JK flip-flops, explain · 40%", P_RIP.format("three", "JK", " Briefly explain how the counter works.") + MK("40%", 10),
     r19[:4] + [RIP_HOW("JK", 3)], "J = K = 1 on each flip-flop · each later stage clocked from the previous Q (rising-edge flip-flops)",
     sim=(P_RIP.format("two", "D", " Briefly explain how the counter works."), p_ripple(2, "D", True, "e19-q2bs")[:4] + [RIP_HOW("D", 2)], "D = Q' on each flip-flop · stage 2 clocked from Q<sub>0</sub>"))

# ---- Johnson counter + gates: 18/19 Q3(a) (the Lecture 20 slide 10 exercise)
ABCE = list("ABCE")


def jq(k, names, key, codes=None, what=None):
    st, eqs, ans = p_johnson(k, names, key, codes)
    n = 2 * k
    what = what or f"a modulo-{n} BCD-code binary counter counting 0 to {n - 1}"
    pr = f"<p>Use a {k}-bit binary Johnson counter and external gates to design {what}. Show the design procedure and give the circuit diagram.</p>" + MK("60%", 14)
    lead = [f"Name it: a {k}-bit Johnson counter has 2 × {k} = <b>{n} states</b>, so it already counts modulo {n}. Its states are not binary numbers though. The external gates must turn each state into the code the question asks for.",
            "For 0 to 5 the BCD code is the same as binary: 000, 001, 010, 011, 100, 101." if not codes and k == 3 else "List the Johnson states in order, then write the wanted code beside each one."]
    return pr, [lead] + st, ans, eqs


pj, sj, aj, ej = jq(3, ABC, "e18-q3a")
for s_ in johnson(3):  # Y0 is also the parity of the three bits (one XOR chain)
    env_ = {"A": int(s_[0]), "B": int(s_[1]), "C": int(s_[2])}
    assert ev(ej["Y0"], env_) == ev("A ^ B ^ C", env_)
sj[4][1] += f" Fewer gates for {M('Y0')}: only one bit changes at each step, so {M('Y0 = A ^ B ^ C')} works too."
pjs, sjs, ajs, _ = jq(4, ABCE, "e18-q3as")
real("e18-3a", "Exam 18/19 · Q3(a) · Johnson counter + gates → count 0 to 5 · 60%", pj, sj, aj, sim=(pjs, sjs, ajs))
pj2, sj2, aj2, _ = jq(3, ABC, "xj-1", [5, 4, 3, 2, 1, 0], "a modulo-6 binary <b>down</b> counter counting 5, 4, 3, 2, 1, 0")
pj3, sj3, aj3, _ = jq(2, list("AB"), "xj-1s")
prac("xj-1", "Like 18/19 Q3(a) · Johnson counter → count down 5 to 0", pj2, sj2, aj2, sim=(pj3, sj3, aj3))
pj4, sj4, aj4, _ = jq(3, ABC, "xj-2", [1, 2, 3, 4, 5, 6], "a binary counter counting 1 to 6 (a dice counter)")
pj5, sj5, aj5, _ = jq(3, ABC, "xj-2s", [0, 2, 4, 6, 8, 10], "a counter that shows the even numbers 0, 2, 4, 6, 8, 10 in binary")
prac("xj-2", "Like 18/19 Q3(a) · Johnson counter → count 1 to 6", pj4, sj4, aj4, sim=(pj5, sj5, aj5))

# ===================================================================== hazards
F18 = "AC'D' + ABC' + C'D + A'CD"
h1_, a1_ = p_hazard(F18, ABCD, "e18-q2b")
h0_, a0_, _ = p_hazard_pos(minterms(F18, ABCD), ABCD, "e18-q2b0")
assert a1_ == "A'D + AC' + C'D" and a0_ == "(A + D)(A' + C')(C' + D)"
P_182B = "<p>A logic circuit is defined by the Boolean function</p>{}<p>(i) Find a minimised <b>sum of products</b> expression for F that does not possess static-1 hazards.<br>(ii) Find a minimised <b>product of sums</b> expression for F that does not possess static-0 hazards.</p>" + MK("50%", 12)


def haz2(key, e, show):
    a, x = p_hazard(e, ABCD, key)
    b, y, _ = p_hazard_pos(minterms(e, ABCD), ABCD, key + "0")
    return (P_182B.format(DD("F(A, B, C, D) = " + show)), ph("Part (i) · sum of products, static-1", a) + ph("Part (ii) · product of sums, static-0", b), f"(i) {M('F = ' + x)}<br>(ii) {M('F = ' + y)}")


real("e18-2b", "Exam 18/19 · Q2(b) · hazard-free SOP and POS · 50%", P_182B.format(DD("F = " + F18)),
     ph("Part (i) · sum of products, static-1", h1_) + ph("Part (ii) · product of sums, static-0", h0_), f"(i) {M('F = ' + a1_)}<br>(ii) {M('F = ' + a0_)}",
     sim=haz2("e18-q2bs", "A'D + AC", sigma([1, 3, 5, 7, 10, 11, 14, 15])))
prac("xh-1", "Like 18/19 Q2(b) · hazard-free SOP and POS", *haz2("xh-1", "BD' + A'D", sigma([1, 3, 4, 5, 6, 7, 12, 14])), sim=haz2("xh-1s", "B'C' + A'B", sigma([0, 1, 4, 5, 6, 7, 8, 9])))
F19 = "AB + A'C'D' + ABD' + A'B'(C'+D') + A'CD'"
h19, a19 = p_hazard(F19, ABCD, "e19-q1c")
assert cover_tex(mincover(4, minterms(F19, ABCD)), ABCD) == "A'D' + AB + A'B'C'" and a19 == "A'D' + AB + A'B'C' + BD'"
fig_sop("e19-q1c-ckt", a19, "F")
real("e19-1c", "Exam 19/20 · Q1(c) · check for hazards, re-design · 30%",
     f"<p>From Q1(b), the simplified function is {M('F = A' + chr(39) + 'D' + chr(39) + ' + AB + A' + chr(39) + 'B' + chr(39) + 'C' + chr(39))}, built as a two-level AND-OR circuit.</p>"
     "<p>Check whether static hazards can occur if this simplified combinational logic is used in a real system. If a static hazard occurs, re-design the circuit to avoid the hazard.</p>" + MK("30%", 7),
     [["The circuit is AND gates into an OR gate (sum of products), so the hazard to look for is <b>static-1</b>: the output should stay 1 but dips to 0. Check the <b>1s</b> on the K-map from part (b).",
       "Static-1 hazards belong to sum-of-products circuits. Static-0 hazards belong to product-of-sums circuits."]] + h19[1:]
     + [["Re-designed circuit: one more AND gate for the bridging term:" + img("e19-q1c-ckt", "hazard-free circuit"), "Same two-level AND-OR shape. The extra gate is the price of no glitch."]],
     M("F = " + a19) + " (the extra term BD' removes the hazard)")

# ===================================================================== asynchronous circuits, two state variables
P_185A = ("<p>An asynchronous sequential circuit has one external input x, two internal states y<sub>1</sub> and y<sub>2</sub>, and one output z, described by</p>{}"
          "<p>(i) Derive the transition table and show it on a Karnaugh map.<br>(ii) Obtain a flow table for the circuit.</p>" + MK("60%", 14))


def as2q(key, Y1, Y2, z):
    a, b, _ = p_async2z(Y1, Y2, z, key)
    return (P_185A.format(DD("Y1 = " + Y1) + DD("Y2 = " + Y2) + DD("z = " + z)), ph("Part (i) · transition table", a) + ph("Part (ii) · flow table", b),
            "Transition table: map (c) in part (i). Flow table: the table in part (ii).")


real("e18-5a", "Exam 18/19 · Q5(a) · two state variables: transition table, flow table · 60%", *as2q("e18-q5a", "xy2' + x'y1", "x + x'y1y2'", "x + y1"),
     sim=as2q("e18-q5as", "xy1 + x'y2", "xy1' + x'y2", "y1y2'"))
prac("xa-1", "Like 18/19 Q5(a) · two state variables", *as2q("xa-1", "x'y1 + xy2", "x'y1' + xy2", "x'y2"), sim=as2q("xa-1s", "x + y1y2", "xy1' + x'y2", "y1 + y2"))
prac("xa-2", "Like 18/19 Q5(a) · two state variables, another one", *as2q("xa-2", "xy2' + x'y1", "x + y1y2", "xy1"), sim=as2q("xa-2s", "x'y2 + xy1'", "xy1 + x'y2'", "x + y2"))

# ===================================================================== the exam path (the Study path tab)
# Blocks in the order of the day-before checklist. A "deep" topic opens on the real exam
# question, with its notes folded away above it. Anything not used here goes to Off path.
OLD = {t["id"]: t for p in PATH for t in p["topics"]}
QS = {q["id"]: q for t in OLD.values() for q in t["qs"]}
X = []
site.XPATH = X


def item(i):
    return E.get(i) or P.get(i) or EX.get(i) or QS[i]


def block(title):
    X.append(dict(title=title, topics=[]))


def var(ref):
    """One similar question: 'id' = that question as it is, 'id~' = its Similar-question variant."""
    it = item(ref.rstrip("~"))
    v = it["sim"] if ref.endswith("~") else it
    return dict(ref=it["ref"], q=v["q"], steps=v["steps"], a=v["a"])


MAINS = []


def pages(spec):
    """spec: [(main question id, [similar refs])]. Each page is the question with its similar ones underneath."""
    out = []
    for main, sims in spec:
        it = item(main)
        it["sims"] = [var(r) for r in sims]
        MAINS.append(it)
        out.append(it)
    return out


def keep(tid, spec, src, pri, title=None, learn=None):
    """An existing topic: its notes, with these pages."""
    t = dict(OLD[tid], qs=pages(spec), src=src, pri=pri)
    if title:
        t["title"] = title
    if learn:
        t["learn"] = learn
    X[-1]["topics"].append(t)
    return t


def deep(id, title, src, pri, learn, spec, check=None):
    """A question type that is not one old topic."""
    t = dict(id=id, title=title, src=src, learn=learn, check=dict(q=check[0], a=check[1]) if check else None, pri=pri, qs=pages(spec))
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

# two more two-sequence state diagrams, so the slides' example has three similar ones
prac("xs-1", "Two sequences, one circuit: 101 and 011", *A.sd(["101", "011"], "xs-1"), sim=A.sd(["010", "110"], "xs-1s"))

block("Block 1 · Combinational")
keep("c1", [("pp-1a", ["t1-1", "t1-1~", "t1-3"]), ("pp-1b", ["t1-3~", "t1-5", "t1-5~"])], "Lecture 4 · 18/19 Q1(a) · 23/24 Q1(a), (b)", 3)
keep("c2", [("pp-1c", ["t2-1", "t2-2", "t2-3"]), ("t2-4", ["t2-1~", "t2-2~", "t2-3~"])], "Lectures 4–5 · 18/19 Q1(b) · 19/20 Q1(a) · 23/24 Q1(c)", 3)
keep("c3", [("t3-3", ["t3-2", "t3-5", "t3-7"]), ("t3-9", ["t3-3~", "t3-7~", "t3-9~"])], "Lectures 5–6 · inside Q1, the hazard question and the design question on all three papers", 3)
keep("c4", [("pp-1d", ["t4-1", "t4-2", "t4-7"]), ("t4-5", ["t4-5~", "t4-9", "t4-9~"])], "Lecture 6 · 18/19 Q1(c), (d) · 19/20 Q1(b) · 23/24 Q1(d)", 3)
keep("c6", [("dec-1", ["dec-1~", "dec-3", "dec-3~"]), ("dec-2", [])], "Lecture 9 · 18/19 Q2(a) · 19/20 Q2(a)", 2, title="Decoders")

block("Block 2 · The big design question")
keep("f3", [("t5-1", ["t5-1~", "t5-3", "t5-3~"])], "Lectures 11–12, slides 34–39 · used in every counter and design question", 3, title="Warm-up: JK, T and D flip-flops")
keep("f4", [("t5-2", ["exc-1", "exc-1~", "exc-2"])], "Lectures 14–16, slides 14–16 · line 4 of every design question", 3, title="Warm-up: excitation tables")
keep("s2", [("sd-1", ["sd-1~", "sd-5", "sd-5~"]), ("h2-3", ["h2-3~", "h2-4", "d-1"]), ("sd-3", ["sd-3~", "xs-1", "xs-1~"])],
     "Lectures 14–16, slides 2–25 and 33–35 · the slides' own example", 3, title="Sequence detector: the method (Mealy, 1001)", learn=OLD["s2"]["learn"] + HR + OLD["s3"]["learn"])
deep("s6", "Design a Moore sequence detector", "The real questions: 18/19 Q4 · 19/20 Q3 · on paper first", 3, PATTERN + HR + OLD["s4"]["learn"],
     [("e18-4b", ["e18-4b~", "mo-1", "sw-3~"]), ("e19-3", ["e19-3~", "xm-1", "xm-1~"]), ("e18-4a", []), ("mo-3", ["mo-3~", "sw-3", "mo-1~"])],
     check=("19/20 Q3 has 6 states. How many flip-flops, and what happens to the spare codes?", "<b>3</b> (2² = 4 is too few, 2³ = 8 is enough). The 2 spare codes are <b>x</b> in every K-map."))
deep("s7", "Design a counter from its states", "The real question: 23/24 Q3 · on paper first", 3,
     "<p><b>The pattern.</b> A counter is the design question with <b>no input X</b>: the next state is just the next number in the loop. Same six lines: state diagram → state table → codes → J K from the excitation table → K-maps → logic diagram. “Two modes” means two loops in <b>one</b> state table.</p>" + HR + OLD["k1"]["learn"],
     [("pp-3", ["t7-3", "t7-3~", "t7-5"]), ("t7-1", ["t7-1~", "t7-5~", "t7-7"])], check=(OLD["k1"]["check"]["q"], OLD["k1"]["check"]["a"]))

block("Block 3 · Counters")
keep("k2", [("pp-2a", ["t6-7~", "t6-7", "t6-5~"]), ("e18-3b", ["e18-3b~", "t6-1~", "t6-1"]), ("e19-2b", ["e19-2b~", "t6-5", "t6-3"])],
     "Lectures 17–18, slides 11–16 · 18/19 Q3(b) · 19/20 Q2(b) · 23/24 Q2(a)", 3, title="Ripple count-down counter")
keep("r5", [("e18-3a", ["e18-3a~", "xj-1", "xj-2"]), ("rj-1", ["rj-1~", "rj-3", "rj-3~"])], "Lecture 20 · 18/19 Q3(a) is the slide 10 exercise", 1, title="Johnson counter")

block("Block 4 · Hazards and asynchronous")
keep("y5", [("pp-2b", ["t8-4", "t8-4~", "t8-3"]), ("e18-2b", ["e18-2b~", "xh-1", "xh-1~"]), ("e19-1c", ["hz-s~", "t8-3~", "t8-7"]), ("hz-0", ["hz-0~"])],
     "Lectures 23–24, slides 30–38 · 18/19 Q2(b) · 19/20 Q1(c) · 23/24 Q2(b)", 3)
keep("y1", [("pp-4a", []), ("pp-4b", []), ("pp-4c", ["t9-1", "t9-5", "t9-7"])], "Lectures 23–24, slides 2–23 · 23/24 Q4", 2, title="Asynchronous circuit: transition table, flow table, stability")
keep("y2", [("e18-5a", ["e18-5a~", "xa-1", "xa-2"])], "Lectures 23–24, slides 13–16 · 18/19 Q5(a)", 2, title="Asynchronous circuit with two state variables")

block("Block 5 · Facts to memorise")
keep("m2", [("rom-2", []), ("rom-1", ["rom-1~", "rom-3", "rom-3~"])], "Lecture 21, slides 14–33 · 18/19 Q5(b) · 19/20 Q4", 2, title="SRAM, DRAM and ROM")
keep("m4", [("cm-1", ["cm-1~", "cm-2", "cm-3"])], "Lecture 25 · 19/20 Q5(c)", 1, title="Transmission gate and XOR")

block("If time · the class hint")
keep("c5", [("h1-2", ["h1-2~", "h1-5", "h1-5~"]), ("h1-1", ["h1-1~", "h1-6", "h1-6~"])], "Lecture 10 · hinted in class, but on none of the three papers", 0)

for it in MAINS:  # the similar questions are on the page now, so the old one-at-a-time variant goes
    it.pop("sim", None)
