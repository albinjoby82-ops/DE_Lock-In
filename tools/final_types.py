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

# ===================================================================== Question 1: the whole combinational question
N_ = lambda v: ("NOT", v)


def parts_table(parts):
    return '<table class="exq">' + "".join(f"<tr><td>({k})</td><td>{t}</td><td>{pc}</td></tr>" for k, t, pc, _ in parts) + "</table>"


def part_steps(parts, groups):
    out = []
    for (k, _, pc, mins), st in zip(parts, groups):
        out += ph(f"Part ({k}) · {pc} · about {mins} minutes", st)
    return out


Q1C = [("a", "Obtain the logic function for the circuit.", "10%", 2),
       ("b", "Express the function in (a) as a sum of minterms and as a product of maxterms, using short-hand format.", "30%", 7),
       ("c", "Simplify the function in (a), and implement it using AND, OR, and NOT gates.", "40%", 10),
       ("d", "Implement the simplified function in (c) using NAND or NOR gates, but not both.", "20%", 5)]


def q1_circuit(key, tree, fig=None):
    """The shape of 18/19 Q1: a four-input circuit, then parts (a) to (d)."""
    names = ABCD
    fig = fig or draw_tree(key, tree, "F", title="Fig. 1")
    sa = p_function(tree)
    tt, ms = p_truth(tree, names, key)
    zs = [m for m in range(16) if m not in ms]
    lst = lambda v: ", ".join(map(str, v))
    sb = [tt[0], tt[1]] + p_minmax(ms, names)
    sc, cov = p_simplify(ms, names, key)
    sop = cover_tex(cov, names)
    assert sorted(minterms(sop, names)) == ms
    fig_sop(key + "-aon", sop, "F")
    nots = sorted({l[:-1] for g in cov for l in lits(g, names) if l.endswith("'")})
    sc.append(["Draw it. <b>One AND gate per product term, one OR gate to join them.</b> A term with one letter goes straight into the OR gate:" + img(key + "-aon", "AND-OR-NOT circuit")
               + (f"<p>NOT gates needed for: {', '.join(nots)}.</p>" if nots else "<p>No dashed letters, so no NOT gates.</p>"),
               "Read the simplified function like a parts list: the number of terms is the number of OR inputs, the number of letters in a term is the number of AND inputs."])
    zc = mincover(4, zs)
    pos = "".join("(" + " + ".join(flip(l) for l in lits(g, names)) + ")" for g in zc)
    assert minterms(pos, names) == ms
    sd = p_nand(cov, names, key)
    sd.append([f"NOR instead? Group the 0s to get the product of sums {M('F = ' + pos)}, then every OR gate and the AND gate become NOR gates.", "The question says NAND <b>or</b> NOR, not both. One correct circuit gets the marks. NAND is quicker because you already have the sum of products."])
    prompt = "<p>A logic circuit diagram is shown in Fig. 1.</p>" + img(fig, "Fig. 1") + parts_table(Q1C) + "<p><i>One question of five: aim for 24 minutes. Do all four parts on paper before you reveal anything.</i></p>"
    ans = f"(a) {M('F = ' + T_tex(tree))}<br>(b) ${sigma(ms)} = {pi(zs)}$<br>(c) {M('F = ' + sop)}<br>(d) NAND-NAND from (c)"
    return prompt, part_steps(Q1C, [sa, sb, sc, sd]), ans


T18 = ("OR", ("AND", ("OR", N_("A"), "B", "D"), "C"), ("AND", N_("A"), "B", "C"), ("AND", "B", N_("C")))
assert T_ms(T18, ABCD) == [2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15]
fig_e18q1("e18-q1")
real("e18-1", "Exam 18/19 · Q1 · circuit → function → Σm, ΠM → simplify → NAND · 100%", *q1_circuit("e18-q1x", T18, fig="e18-q1"))
prac("x1-1", "Like 18/19 Q1 · four-input circuit, parts (a) to (d)", *q1_circuit("x1-1", ("OR", ("AND", ("OR", "A", N_("C")), "D"), ("AND", N_("A"), "B"), ("AND", "B", N_("D")))))
prac("x1-2", "Like 18/19 Q1 · a circuit that ends in an AND gate", *q1_circuit("x1-2", ("AND", ("OR", "A", "B"), ("OR", N_("C"), ("AND", "B", "D")))))
prac("x1-3", "Like 18/19 Q1 · another four-input circuit", *q1_circuit("x1-3", ("OR", ("AND", ("OR", "A", "B", N_("D")), N_("C")), ("AND", "A", N_("B"), "C"), ("AND", N_("A"), "D"))))

Q1E = [("a", "Express the logic function as a sum of minterms and as a product of maxterms, using shorthand format.", "30%", 7),
       ("b", "Simplify the function using a Karnaugh map, and implement it using two-level logic with a minimum number of AND, OR, and NOT gates. Give the simplified logic function and draw the logic diagram.", "40%", 10),
       ("c", "Check whether static hazards can occur if the simplified combinational logic is used in a real system. If a static hazard occurs, re-design the circuit to avoid the hazard.", "30%", 7)]


def q1_expr(key, expr, expanded):
    """The shape of 19/20 Q1: a four-variable expression, then Σm and ΠM, K-map and gates, hazards."""
    names = ABCD
    ms = minterms(expr, names)
    assert minterms(expanded, names) == ms
    zs = [m for m in range(16) if m not in ms]
    lst = lambda v: ", ".join(map(str, v))
    terms = [t.strip() for t in expanded.split("+")]
    trows = [[M(t), lst(minterms(t, names))] for t in terms]
    sa = [["Multiply out the bracket so that every term is a plain product:" + DD("F = " + expanded), "You can only place plain product terms on a K-map or in a list of minterms."],
          ["Find the rows each term covers. A missing letter means both values, so a term with 2 letters covers 4 rows and a term with 3 letters covers 2:" + table(["Term", "Rows where it is 1"], trows),
           "Write the term's letters as bits in the order A B C D, with a dash for each missing letter, then count through the dashes. Example: AB = 1 1 – – = rows 12, 13, 14, 15."],
          ["Collect every row that appears (once each):" + "$$F(A, B, C, D) = " + sigma(ms) + "$$" + "The product of maxterms is every other row:" + "$$F(A, B, C, D) = " + pi(zs) + "$$",
           "Σm lists the rows where F = 1. ΠM lists the rows where F = 0. Together they are all 16 rows."]]
    sb, cov = p_simplify(ms, names, key)
    sop = cover_tex(cov, names)
    fig_sop(key + "-aon", sop, "F")
    nots = sorted({l[:-1] for g in cov for l in lits(g, names) if l.endswith("'")})
    na = sum(1 for g in cov if len(lits(g, names)) > 1)
    sb.append([f"Two-level logic diagram: {na} AND gate{'s' if na != 1 else ''} into one OR gate" + (f", with NOT gates for {', '.join(nots)}" if nots else "") + ":" + img(key + "-aon", "two-level circuit"),
               "Two-level = every signal passes through one AND gate and then the OR gate. The K-map answer is already the minimum number of gates."])
    h, hans = p_hazard(sop, names, key + "-hz")
    sc = [["The circuit is AND gates into an OR gate, so look for <b>static-1</b> hazards: use the K-map and groups from part (b).", "Static-1 belongs to sum of products: the output should stay 1 but dips to 0."]] + h[2:]
    if hans != sop:
        fig_sop(key + "-safe", hans, "F")
        sc.append(["Re-designed circuit, with one more AND gate for each bridging term:" + img(key + "-safe", "hazard-free circuit"), "Same two-level shape. The extra gate is the price of no glitch."])
    prompt = "<p>A logic function is given by</p>" + DD("F = " + expr) + parts_table(Q1E) + "<p><i>One question of five: aim for 24 minutes. Do all three parts on paper before you reveal anything.</i></p>"
    ans = f"(a) ${sigma(ms)} = {pi(zs)}$<br>(b) {M('F = ' + sop)}<br>(c) " + (M("F = " + hans) if hans != sop else "no static hazard")
    return prompt, part_steps(Q1E, [sa, sb, sc]), ans


real("e19-1", "Exam 19/20 · Q1 · expression → Σm, ΠM → K-map → gates → hazards · 100%", *q1_expr("e19-q1", F19, "AB + A'C'D' + ABD' + A'B'C' + A'B'D' + A'CD'"))
prac("x1e-1", "Like 19/20 Q1 · expression, parts (a) to (c)", *q1_expr("x1e-1", "AC + A'B'D' + ACD' + A'B(C'+D') + A'CD'", "AC + A'B'D' + ACD' + A'BC' + A'BD' + A'CD'"))
prac("x1e-2", "Like 19/20 Q1 · another expression", *q1_expr("x1e-2", "A'D' + ABC + A'BD' + B'C(A + D')", "A'D' + ABC + A'BD' + AB'C + B'CD'"))
prac("x1e-3", "Like 19/20 Q1 · one more", *q1_expr("x1e-3", "BD + A'B'C' + BCD + AC'(B + D')", "BD + A'B'C' + BCD + ABC' + AC'D'"))

# ---- a function on 2-to-4 active-low decoders: 18/19 Q2(a), 19/20 Q2(a)
P_DEC = "<p>Use 2-to-4 <u>active low</u> decoders and external gates to design a combinational logic circuit defined by the Boolean function:</p>{}<p>Show the design procedure and sketch the logic diagram.</p>"
XYZl = list("xyz")


def decq(key, expr, pc="50%", mins=12):
    st, a = p_dec24(XYZl, expr, key)
    return P_DEC.format(DD("F = " + expr)) + MK(pc, mins), st, a


real("e18-2a", "Exam 18/19 · Q2(a) · function on 2-to-4 active-low decoders · 50%", *decq("e18-q2a", "x'y + xyz"))
real("e19-2a", "Exam 19/20 · Q2(a) · function on two 2-to-4 active-low decoders · 60%", *decq("e19-q2a", "(x + y)z' + xyz", "60%", 14))
for i_, e_ in enumerate(["xy' + x'z'", "x'y'z + xy", "(x' + z)y' + xyz'", "x(y + z') + x'y'z", "y'z' + x'yz", "(x + z')y"]):
    prac(f"xd-{i_ + 1}", "Like 18/19 Q2(a) · 2-to-4 active-low decoders", *decq(f"xd-{i_ + 1}", e_))

# ---- the same question, twisted the three ways Lecture 9 allows
P_DECH = "<p>Use 2-to-4 <u>active high</u> decoders and external gates to design a combinational logic circuit defined by the Boolean function:</p>{}<p>Show the design procedure and sketch the logic diagram.</p>"
P_DECM = "<p>Use 2-to-4 <u>active low</u> decoders and an <b>AND</b> gate to implement the function below as a <b>product of maxterms</b>:</p>{}<p>Show the design procedure and sketch the logic diagram.</p>"


def dech(key, expr):
    st, a = p_dec24(XYZl, expr, key, high=True)
    return P_DECH.format(DD("F = " + expr)) + MK("50%", 12), st, a


def decm(key, expr):
    st, a = p_dec24(XYZl, expr, key, gate="AND")
    zs = [m for m in range(8) if m not in minterms(expr, XYZl)]
    st = st[:3] + [[f"<b>The maxterm way.</b> List the rows where F = <b>0</b>: {', '.join(map(str, zs))}. AND their decoder outputs:" + DD("F = " + pi(zs)),
                    "On any row where F should be 0, one of those lines goes to 0 and pulls the AND gate down. On every other row all of them stay at 1, so F = 1."]] + st[4:]
    return P_DECM.format(DD("F = " + expr)) + MK("50%", 12), st, a


def dec8(key, outs, low, prompt, pre=None):
    st = p_decoder(XYZl, outs, key, low=low)
    if pre:
        st = [pre] + st
    a = " · ".join(f"{k} = {'NAND' if low else 'OR'} of decoder outputs {', '.join(map(str, v))}" for k, v in outs.items())
    return prompt + MK("40%", 10), st, a


prac("dh-1", "Twist: active-high decoders", *dech("dh-1", "x'y + xyz"), sim=dech("dh-2", "xy' + x'z"))
FA = {"S": [1, 2, 4, 7], "C": [3, 5, 6, 7]}
for m in range(8):  # the full adder: S = x ⊕ y ⊕ z, C = majority
    b = [(m >> 2) & 1, (m >> 1) & 1, m & 1]
    assert (m in FA["S"]) == (sum(b) % 2 == 1) and (m in FA["C"]) == (sum(b) >= 2)
prac("d8-1", "Twist: one 3-to-8 decoder, two outputs (the slides' full adder)", *dec8("d8-1", FA, False,
     "<p>Implement a <b>full adder</b> (inputs x, y and carry-in z; outputs sum S and carry C) using one 3-to-8 decoder (active high) and external gates.</p>",
     ["<b>Full adder truth table rules:</b> S = 1 when an <b>odd</b> number of inputs are 1 · C = 1 when <b>two or more</b> inputs are 1.", "This is Lecture 9's own example."]),
     sim=dec8("d8-2", {"F": minterms("x'y + xz'", XYZl)}, True,
              "<p>Use one 3-to-8 <u>active low</u> decoder and external gates to implement:</p>" + DD("F = x'y + xz'")))
prac("dm-1", "Twist: product of maxterms (AND gate)", *decm("dm-1", "x'y + xyz"), sim=decm("dm-2", "y'z + xy"))

# ===================================================================== memory, ROM, transmission gates
fig_memcells("mem-cells")
fig_johnson("note-johnson-3", list("ABC"), None, title="3-bit Johnson counter")      # the ring alone, for the Notes as we go pop-up
fig_ripple_cmp("note-ripple-cmp-up", False)                                           # up against down, side by side in the notes
fig_ripple_cmp("note-ripple-cmp-down", True)
MEM_STEPS = [
    ["Both are <b>RAM</b>: you can read and write, and both lose their data when the power goes off (volatile). The difference is <b>how one bit is stored</b>:" + img("mem-cells", "SRAM and DRAM cells"),
     "Start with what they have in common, then give the one difference. That is what “explain the difference” asks for."],
    ["<b>Static memory (SRAM):</b> each bit is held in a <b>latch</b>, built from <b>six transistors</b>. The latch keeps its state for as long as the power is on. Nothing has to be done to keep the data.",
     "Lecture 21, slide 14: the binary cell (latch plus gates) is the SRAM cell."],
    ["<b>Dynamic memory (DRAM):</b> each bit is stored as <b>charge on a capacitor</b>, with <b>one MOS transistor</b> as a switch. Select = 1 closes the switch: writing charges (1) or discharges (0) the capacitor, reading connects the capacitor to the output.",
     "Slides 15 to 18. One transistor and one capacitor is a far smaller cell than a six-transistor latch."],
    ["The transistor is not a perfect switch, so the <b>charge leaks away</b>. Every cell must be <b>topped up (refreshed)</b> again and again before the capacitors discharge. That constant refreshing is why it is called <b>dynamic</b>.",
     "Slide 19. Static = holds by itself. Dynamic = must keep being refreshed."],
    ["Put the comparison in a small table:" + table(["", "Static (SRAM)", "Dynamic (DRAM)"], [["One bit is", "the state of a latch", "charge on a capacitor"], ["Cell", "6 transistors", "1 transistor + 1 capacitor"], ["Size", "larger", "about a quarter of the area → higher density"], ["Refresh", "not needed", "needed: the charge leaks"], ["Power off", "data lost", "data lost"]]),
     "A table is the fastest way to collect the marks: storage element, cell size, refresh."],
]
MEM_ANS = "SRAM: bit in a 6-transistor latch, no refresh, bigger cell. DRAM: bit as charge on a capacitor (1 transistor + 1 capacitor), about a quarter of the area, must be refreshed because the charge leaks. Both are volatile."
real("e18-5b", "Exam 18/19 · Q5(b) · static against dynamic memory · 40%", "<p>Explain the difference between static memory and dynamic memory.</p>" + MK("40%", 10), MEM_STEPS, MEM_ANS)
real("e19-4a", "Exam 19/20 · Q4(a) · static against dynamic memory · 40%", "<p>Explain the difference between static memory and dynamic memory.</p>" + MK("40%", 10), MEM_STEPS, MEM_ANS)

P_ROM = "<p>Implement the following Boolean functions using an 8 × 4 ROM:</p>{}<p>If considering the ROM as a memory, specify the memory contents at addresses {} and {}.</p>" + MK("60%", 14)


def romq(key, funcs, ask):
    st, _, a = p_rom(XYZl, funcs, key, ask)
    show = "".join("$$" + nm + "(x, y, z) = " + (sigma(l) if k == "S" else pi(l)) + "$$" for nm, k, l in funcs)
    return P_ROM.format(show, *ask), st, a


real("e19-4b", "Exam 19/20 · Q4(b) · four functions on an 8 × 4 ROM · 60%", *romq("e19-q4b", [("A", "S", [0, 2, 4, 6]), ("B", "P", [0, 1, 4]), ("C", "P", [1, 5]), ("D", "S", [0, 4, 6, 7])], [2, 4]))
assert E["e19-4b"]["a"] == "address 2: 1110 · address 4: 1011"
prac("xr-1", "Like 19/20 Q4(b) · functions on an 8 × 4 ROM", *romq("xr-1", [("A", "S", [1, 3, 5, 7]), ("B", "P", [2, 3, 6]), ("C", "S", [0, 1, 6]), ("D", "P", [0, 7])], [3, 6]))
prac("xr-2", "Like 19/20 Q4(b) · another ROM", *romq("xr-2", [("A", "P", [0, 5]), ("B", "S", [1, 2, 4, 7]), ("C", "P", [3, 4, 6, 7]), ("D", "S", [3, 5, 6, 7])], [1, 5]))
prac("xr-3", "Like 19/20 Q4(b) · a full adder and two more functions on a ROM", *romq("xr-3", [("A", "S", [1, 2, 4, 7]), ("B", "S", [3, 5, 6, 7]), ("C", "P", [0, 2, 4]), ("D", "P", [1, 3, 5, 7])], [5, 7]))



def lutq(key, f, ftxt, ask):
    """A ROM used as a look-up table for y = f(x), x a 3-bit number. Lecture 22 slide 5 does y = x² + 1."""
    ys = [f(x) for x in range(8)]
    nb = max(ys).bit_length()
    assert (1 << (nb - 1)) <= max(ys) < (1 << nb)
    outs = {f"B{nb - 1 - i}": [x for x in range(8) if (ys[x] >> (nb - 1 - i)) & 1] for i in range(nb)}
    word = lambda x: format(ys[x], f"0{nb}b")
    for x in range(8):   # the stored word, read as a binary number, is f(x)
        assert int("".join(str(int(x in outs[k])) for k in outs), 2) == ys[x] == int(word(x), 2)
    fig_rom(key + "-rom", ["A₂", "A₁", "A₀"], {uni(k): v for k, v in outs.items()}, title=f"8 × {nb} ROM as a look-up table")
    rows = [[x, " ".join(format(x, "03b")), ys[x], "<b>" + " ".join(word(x)) + "</b>"] for x in range(8)]
    k0 = f"B0"
    prompt = (f"<p>A ROM is to be used as a <b>look-up table</b> for the function</p>" + DD(ftxt) + "<p>where x is a 3-bit binary number (A₂A₁A₀).</p>"
              f"<p>(a) What size of ROM is needed? (b) Give the ROM truth table. (c) What is stored at address {ask}?</p>" + MK("60%", 12))
    steps = [
        [f"<b>Size.</b> x has 3 bits → 2³ = <b>8 words</b>. The biggest answer is x = 7 → y = {ys[7]}, which needs <b>{nb} bits</b> (2{sup(nb - 1)} = {1 << (nb - 1)} ≤ {ys[7]} &lt; {1 << nb} = 2{sup(nb)}). So it is an <b>8 × {nb} ROM</b>: 3 address inputs, {nb} outputs. Inside: a 3-to-8 decoder and {nb} OR gates.",
         "Same pattern as the name of any ROM: words × bits. Words come from the input bits, bits from the biggest output."],
        ["<b>Table.</b> For each x, work out y, then write y in binary. That binary number is the word stored at address x:" + table(["Address (x)", "A₂ A₁ A₀", "y", f"Word ({' '.join(uni(k) for k in outs)})"], rows),
         "No multiplier and no adder: the ROM just stores every answer. That is what a look-up table is."],
        [f"<b>Each column is one function of the address</b>, exactly like the exam question. For example {M(k0 + ' = ' + sigma(outs[k0]))}. Program it with an × at every 1:" + img(key + "-rom", "ROM look-up table"),
         "This is the same drawing as functions on a ROM. The only new step was working out the table yourself."],
        [f"<b>Contents at address {ask}</b> ({format(ask, '03b')}): <b>{word(ask)}</b>, which is {ys[ask]}.", "Read row " + str(ask) + " of the table."],
    ]
    return prompt, steps, f"8 × {nb} ROM · address {ask} holds {word(ask)} (= {ys[ask]})"


sup = lambda n: "".join("⁰¹²³⁴⁵⁶⁷⁸⁹"[int(c)] for c in str(n))
prac("lut-1", "Twist: ROM as a look-up table (Lecture 22's own example)", *lutq("lut-1", lambda x: x * x + 1, "y = x^2 + 1", 5), sim=lutq("lut-2", lambda x: 3 * x + 2, "y = 3x + 2", 6))
assert P["lut-1"]["a"] == "8 × 6 ROM · address 5 holds 011010 (= 26)"      # the slide's own row: x = 5 → 26 → 011010

fig_tg("tg")


def tgq(key, xnor=False):
    top, bot = ("B'", "B") if xnor else ("B", "B'")
    name = "XNOR" if xnor else "exclusive OR (XOR)"
    fig_tgxor(key, top, bot, title=("XNOR" if xnor else "XOR") + " from two transmission gates and two inverters")
    rows = []
    for a in (0, 1):
        for b in (0, 1):
            y = (b if a == 0 else 1 - b) ^ int(xnor)
            assert y == (a ^ b) ^ int(xnor)
            rows.append([a, b, "closed" if a == 0 else "open", "open" if a == 0 else "closed", f"<b>{y}</b>"])
    eq = "A'B' + AB = (A ^ B)'" if xnor else "A'B + AB' = A ^ B"
    st = [
        ["<b>Transmission gate:</b> an NMOS and a PMOS transistor side by side (in parallel) between X and Y. It has two control inputs, N and P:" + img("tg", "transmission gate")
         + ul(["N high, P low: both transistors conduct → a <b>closed</b> path between X and Y", "N low, P high: both transistors are off → an <b>open</b> circuit between X and Y"]),
         "It is a switch. N and P are always driven with opposite values, which is why a circuit that uses one needs an inverter."],
        [f"<b>{name} gate:</b> two transmission gates and two inverters. A and A' drive the controls, so exactly one gate is closed at a time. TG1 is closed when A = 0 and passes {M(top)}. TG2 is closed when A = 1 and passes {M(bot)}:" + img(key, name),
         "The two outputs are joined. Only one gate is closed, so they never fight."],
        ["Check all four input combinations:" + table(["A", "B", "TG1", "TG2", "Y"], rows) + DD("Y = " + eq),
         f"A = 0 → Y = {top}. A = 1 → Y = {bot}. That is exactly the {'XNOR' if xnor else 'XOR'} truth table."],
        ["Transistor count: 2 transmission gates × 2 + 2 inverters × 2 = <b>8 transistors</b>.", "Lecture 25, slide 20. A transmission gate is 2 transistors and a CMOS inverter is 2."],
    ]
    pr = f"<p>Explain the concept of a transmission gate and show how to construct a two-input {name} gate using transmission gates.</p>" + MK("40%", 10)
    return pr, st, f"Two transmission gates and two inverters: A = 0 passes {top}, A = 1 passes {bot}, so {M('Y = ' + eq)}. 8 transistors."


real("e19-5c", "Exam 19/20 · Q5(c) · transmission gate, XOR from transmission gates · 40%", *tgq("tg-xor"))
prac("xt-1", "Like 19/20 Q5(c) · XNOR from transmission gates", *tgq("tg-xnor", True))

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
    name = it["ref"]
    if ref.endswith("~") and name.startswith("Exam "):  # a new-numbers version of a real exam question
        name = "Like " + re.sub(r" · \d+%$", "", name[5:]).replace(" · ", " ", 1)
    return dict(ref=name, q=v["q"], steps=v["steps"], a=v["a"])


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


MINS = {"b1q1": 75, "b1dec": 45, "b2det": 90, "b2cnt": 45, "b3rip": 35, "b3joh": 30, "b4haz": 45, "b4asy": 50, "b5mem": 30, "b5tg": 15, "b6mux": 15}


def deep(id, title, src, pri, learn, spec, check=None):
    """A question type: full exam questions only. MINS is today's time budget for it (real question + one similar per page)."""
    t = dict(id=id, title=title, src=src, learn=learn, check=dict(q=check[0], a=check[1]) if check else None, pri=pri, qs=pages(spec), mins=MINS[id])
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

# ---- 23/24 Q1 and Q4 as whole questions (their parts stay separate in the Exam papers tab)
PP1 = [("a", "Write a Boolean logic function relating the inputs X, Y, Z and the output F.", "10%", 3), ("b", "Draw the Karnaugh map and the truth table of the logic circuit.", "30%", 9),
       ("c", "Express the function as a sum of minterms and as a product of maxterms, shorthand format.", "20%", 6), ("d", "Simplify the function using the Karnaugh map and implement it with two-level NAND gates. NOT gates can be used if needed.", "40%", 12)]
real("pp-1w", "Exam 23/24 · Q1 · circuit → function → K-map → Σm, ΠM → two-level NAND · 100%",
     "<p>A digital logic circuit is shown in Fig. 1.</p>" + img("pp-q1", "Fig. 1") + parts_table(PP1) + "<p><i>One question of four: aim for 30 minutes. Do all four parts on paper before you reveal anything.</i></p>",
     part_steps(PP1, [site.pp1a, site.pp1b, site.pp1c, site.pp1d]),
     "(a) " + EX["pp-1a"]["a"] + "<br>(b) " + EX["pp-1b"]["a"] + "<br>(c) " + EX["pp-1c"]["a"] + "<br>(d) " + EX["pp-1d"]["a"])
PP4 = [("a", "Derive the transition table and show it on a Karnaugh map.", "40%", 12), ("b", "Obtain a flow table for the circuit.", "20%", 6),
       ("c", "Check whether there is a stability issue. If so, explain where the instability can occur.", "40%", 12)]
real("pp-4w", "Exam 23/24 · Q4 · asynchronous circuit: transition table, flow table, stability · 100%",
     "<p>An asynchronous sequential circuit has two external inputs A and B, one internal state y and one external output z, described by the logic diagram shown in Fig. 2:</p>" + img("pp-q4", "Fig. 2") + parts_table(PP4)
     + "<p><i>One question of four: aim for 30 minutes. Do all three parts on paper before you reveal anything.</i></p>",
     part_steps(PP4, [site.pp4a, site.pp4b, site.pp4c]), "(a) " + EX["pp-4a"]["a"] + "<br>(b) " + EX["pp-4b"]["a"] + "<br>(c) " + EX["pp-4c"]["a"])
QS["h2-3"]["ref"] = "Mealy detector, 1001, JK flip-flops (the slides' own example)"
QS["t7-1"]["ref"] = "Counter 0 to 4, check the unused states (slides 4–10)"
QS["rj-1"]["ref"] = "Johnson counter: its states and a 2-input AND gate for each (slides 6–9)"
QS["h1-1"]["ref"] = "A function on an 8-to-1 multiplexer (slide 8)"


def notes(*secs):
    """The notes box as small drop-downs, so only the piece that is needed gets opened."""
    return "".join(f'<details class="sub"><summary>{t}</summary><div class="body">{h}</div></details>' for t, h in secs)


L = lambda tid: OLD[tid]["learn"]
Q1_PAT = f"""<p><b>Question 1 is the same chain on every paper.</b> Only the starting point and the last drawing change.</p>
{table(["Paper", "Starts from", "Then asks"], [
    ["18/19", "a circuit, 4 inputs", "function → Σm, ΠM → simplify, AND-OR-NOT → NAND or NOR"],
    ["19/20", "an expression, 4 variables", "Σm, ΠM → K-map, two-level gates → static hazards"],
    ["23/24", "a circuit, 3 inputs", "function → truth table, K-map → Σm, ΠM → two-level NAND"]])}
<ol><li><b>Get F.</b> Circuit: write each gate's output on its wire, left to right. Expression: multiply out the brackets.</li>
<li><b>Rows.</b> Truth table, or mark each product term's cells. Σm = the rows with a 1. ΠM = the rows with a 0.</li>
<li><b>K-map.</b> Biggest groups of 1, 2, 4, 8 → the simplest F.</li>
<li><b>Draw what it asks.</b> AND-OR-NOT: one AND per term, one OR. NAND-NAND: same shape, every gate a NAND, a lone letter goes in inverted. NOR-NOR: group the 0s first.</li>
<li><b>Hazards</b> (if asked): neighbouring 1s in different groups → add the group that bridges them.</li></ol>"""
DEC_PAT = """<ol><li><b>Truth table</b> → Σm (rows with 1) and ΠM (rows with 0). No K-map.</li>
<li><b>Two 2-to-4 decoders make a 3-to-8.</b> y and z go to S<sub>1</sub>S<sub>0</sub> of both. x goes to the enables: x on the first (rows 0 to 3), x' on the second (rows 4 to 7).</li>
<li><b>Active low:</b> output i is 0 only on row i. That is maxterm M<sub>i</sub>.</li>
<li><b>One gate:</b> a NAND over the rows where F = 1, or an AND over the rows where F = 0. Pick the shorter list.</li>
<li><b>Draw it</b> and check one row.</li></ol>"""
CNT_PAT = "<p>A counter is the design question with <b>no input X</b>: the next state is just the next number in the loop. Same six lines: state diagram → state table → codes → J K from the excitation table → K-maps → logic diagram. “Two modes” means two loops in <b>one</b> state table. With all 8 codes used there are no don't cares. With spare codes, they are x, and you check where they lead at the end.</p>"
ROM_PAT = """<ol><li>8 × 4 ROM = 8 words of 4 bits: <b>3 address inputs</b>, <b>4 outputs</b>. Inside: a 3-to-8 decoder and 4 OR gates.</li>
<li>Write every function as Σm. For a ΠM, the minterms are all the <b>other</b> rows.</li>
<li>Truth table with one column per function. Each row, read across, is the word stored at that address.</li>
<li>Contents at address n = row n of the table.</li></ol>"""

block("Block 1 · Combinational")
deep("b1q1", "Question 1: the whole combinational question", "Every paper: 18/19 Q1 · 19/20 Q1 · 23/24 Q1", 3,
     notes(("The pattern: what Question 1 always asks", Q1_PAT), ("Reading a circuit: gates → function → truth table", L("c1")), ("Sum of minterms, product of maxterms", L("c2")),
           ("K-map simplification", L("c3")), ("Two-level NAND and NOR circuits", L("c4")), ("Static hazards (19/20 Q1(c))", L("y5"))),
     [("e18-1", ["x1-1", "x1-2", "x1-3"]), ("e19-1", ["x1e-1", "x1e-2", "x1e-3"]), ("pp-1w", ["xq-1", "xq-2", "xq-3"])])
deep("b1dec", "The decoder question", "Two papers: 18/19 Q2(a) · 19/20 Q2(a)", 2,
     notes(("The pattern: five lines", DEC_PAT), ("Decoders: what they are (Lecture 9)", L("c6"))),
     [("e18-2a", ["xd-1", "xd-2", "xd-3"]), ("e19-2a", ["xd-4", "xd-5", "xd-6"]), ("dh-1", ["dh-1~"]), ("d8-1", ["d8-1~"]), ("dm-1", ["dm-1~"])])

block("Block 2 · The big design question")
deep("b2det", "Design a sequence detector", "Two papers: 18/19 Q4 · 19/20 Q3 (both Moore)", 3,
     notes(("The pattern: six lines, every time", PATTERN), ("Flip-flop tables: JK, T and D", L("f3")), ("Excitation tables", L("f4")), ("State diagram of a sequence detector", L("s2")),
           ("From the state table to the circuit", L("s3")), ("The Moore version", L("s4"))),
     [("e18-4b", ["e18-4b~", "mo-1", "sw-3~"]), ("e19-3", ["e19-3~", "xm-1", "xm-1~"]), ("h2-3", ["sw-1", "sw-1~", "mo-3"]), ("e18-4a", [])])
deep("b2cnt", "Design a counter from its states", "One paper: 23/24 Q3", 3,
     notes(("The pattern", CNT_PAT), ("Designing a synchronous counter", L("k1")), ("Excitation tables", L("f4")), ("Flip-flop tables: JK, T and D", L("f3"))),
     [("pp-3", ["t7-3", "t7-3~", "t7-5"]), ("t7-1", ["t7-1~", "t7-5~", "t7-7"])])

block("Block 3 · Counters")
deep("b3rip", "Ripple count-down counter", "Every paper: 18/19 Q3(b) · 19/20 Q2(b) · 23/24 Q2(a)", 3, notes(("Ripple counters and frequency division", L("k2"))),
     [("pp-2a", ["t6-7~", "t6-7", "t6-5~"]), ("e18-3b", ["e18-3b~", "t6-1~", "t6-1"]), ("e19-2b", ["e19-2b~", "t6-5", "t6-3"])])
deep("b3joh", "Johnson counter + gates", "One paper: 18/19 Q3(a), which is the Lecture 20 slide 10 exercise", 1, notes(("Ring counter and Johnson counter", L("r5"))),
     [("e18-3a", ["e18-3a~", "xj-1", "xj-2"]), ("rj-1", ["rj-1~", "rj-3", "rj-3~"])])

block("Block 4 · Hazards and asynchronous")

# ---- quick drill: multiply out the brackets, then K-map (needed before every hazard question)
ZONE = {"A": "bottom 2 rows", "A'": "top 2 rows", "B": "middle 2 rows", "B'": "top + bottom rows",
        "C": "right 2 columns", "C'": "left 2 columns", "D": "middle 2 columns", "D'": "outer 2 columns"}


def expq(key, pieces):
    """pieces: [(piece, rule, multiplied out)]. Each piece is checked equal to its expansion."""
    names = ABCD
    expr = " + ".join(p for p, _, _ in pieces)
    expd = " + ".join(e for _, _, e in pieces)
    for p, _, e in pieces:
        assert minterms(p, names) == minterms(e, names), (key, p, e)
    ms = minterms(expr, names)
    terms = [t.strip() for t in expd.split("+")]
    rows = []
    for t in terms:
        ls = re.findall(r"[A-D]'?", t)
        cells = minterms(t, names)
        assert len(cells) == 2 ** (4 - len(ls)), (key, t)
        rows.append([M(t), " · ".join(f"{M(l)} {ZONE[l]}" for l in ls), ", ".join(map(str, cells)) + f" <small>({len(cells)} cell{'s' if len(cells) > 1 else ''})</small>"])
    s1 = [["<b>Multiply out each bracket.</b> Spot which pattern each piece is:" + table(["Piece", "Pattern", "Multiplied out"], [[M(p), r, M(e)] for p, r, e in pieces]) + DD("F = " + expd),
           "Only plain products (letters ANDed, no brackets) can go on a K-map."],
          ["<b>Each term → its cells.</b> The term sits where all its letters' zones overlap:" + table(["Term", "Zones", "Cells"], rows),
           "Count check: 4 letters → 1 cell, 3 → 2, 2 → 4. If the count is off, a zone is wrong."],
          ["Put a 1 in every cell listed (once each):" + DD("F = " + sigma(ms)), "Everything else is 0."]]
    s2, cov = p_simplify(ms, names, key)
    prompt = "<p>Multiply out the brackets, then simplify using a Karnaugh map:</p>" + DD("F = " + expr) + "<p><i>Aim for 5 minutes, on paper.</i></p>"
    return prompt, s1 + s2, M("F = " + cover_tex(cov, names))


AN = "letter × bracket: onto every term inside"
BB = "bracket × bracket: every pair"
DM = "primed bracket: De Morgan first"
PL = "already a product"
prac("sx-1", "Exam 23/24 · Q2(b) expression · multiply out and simplify", *expq("sx-1", [
    ("AB'(D' + CD)", AN, "AB'D' + AB'CD"), ("A'(B + CD)", AN, "A'B + A'CD"), ("A'CD'", PL, "A'CD'")]))
prac("sx-2", "Multiply out and simplify", *expq("sx-2", [
    ("A'C(B' + D)", AN, "A'B'C + A'CD"), ("AB(C' + D')", AN, "ABC' + ABD'"), ("B'C'D'", PL, "B'C'D'")]))
prac("sx-3", "Multiply out and simplify (one term cancels)", *expq("sx-3", [
    ("BD'(A + C')", AN, "ABD' + BC'D'"), ("B'(B + CD)", AN + " · B'B = 0, so that term goes", "B'CD"), ("AB'D", PL, "AB'D")]))
prac("sx-4", "Multiply out and simplify", *expq("sx-4", [
    ("C'(A + BD)", AN, "AC' + BC'D"), ("A'B(C + D')", AN, "A'BC + A'BD'"), ("ACD'", PL, "ACD'")]))
prac("sx-5", "Bracket × bracket", *expq("sx-5", [
    ("(A + B')(C + D)", BB, "AC + AD + B'C + B'D"), ("A'B'C'", PL, "A'B'C'")]))
prac("sx-6", "Bracket × bracket", *expq("sx-6", [
    ("(A' + C)(B + D')", BB, "A'B + A'D' + BC + CD'"), ("AB'C'", PL, "AB'C'")]))
prac("sx-7", "De Morgan on a primed bracket", *expq("sx-7", [
    ("(A + B)'C", DM + ": (A + B)' = A'B'", "A'B'C"), ("A(C' + BD)", AN, "AC' + ABD")]))
prac("sx-8", "De Morgan on a primed bracket", *expq("sx-8", [
    ("(BD)'A", DM + ": (BD)' = B' + D', then multiply out", "AB' + AD'"), ("A'(B + C)'", DM + ": (B + C)' = B'C'", "A'B'C'"), ("BCD", PL, "BCD")]))

EXP_NOTES = table(["Pattern", "Rule", "Example"], [
    ["letter × bracket", "the letters outside go onto <b>every</b> term inside", M("AB'(D' + CD) = AB'D' + AB'CD")],
    ["bracket × bracket", "every term in one × every term in the other", M("(A + B)(C + D) = AC + AD + BC + BD")],
    ["primed bracket", "De Morgan first: flip each letter, swap + and ·", M("(A + B)' = A'B'") + " · " + M("(AB)' = A' + B'")],
    ["clean up", "a letter and its NOT in one term → delete the term · a repeated letter → keep one", M("B'B = 0") + " · " + M("AA = A")]]) + \
    "<p><b>Then:</b> each term → cells (where its letters' zones overlap) → K-map → biggest groups.</p>" + \
    table(["Letter", "Zone", "Letter", "Zone"], [[M(a), ZONE[a], M(a + "'"), ZONE[a + "'"]] for a in "ABCD"]) + \
    "<p>Count check: 3 letters → 2 cells · 2 letters → 4 cells · 1 letter → 8 cells.</p>"
MINS["b4exp"] = 20
deep("b4exp", "Quick drill: multiply out brackets → K-map", "Needed for 23/24 Q2(b) and 19/20 Q1", 2, notes(("The 4 patterns", EXP_NOTES)),
     [("sx-1", ["sx-2", "sx-3", "sx-4"]), ("sx-5", ["sx-6", "sx-7", "sx-8"])],
     check=("Multiply out " + M("A'(B + C'D)") + ".", M("A'B + A'C'D")))
deep("b4haz", "Static hazards", "Every paper: 18/19 Q2(b) · 19/20 Q1(c) · 23/24 Q2(b)", 3, notes(("Static hazards", L("y5")), ("K-map simplification", L("c3"))),
     [("e18-2b", ["e18-2b~", "xh-1", "xh-1~"]), ("pp-2b", ["t8-4", "t8-4~", "t8-3"]), ("e19-1c", ["hz-s~", "t8-3~", "hz-0"])])
deep("b4asy", "Asynchronous circuit: transition table, flow table, stability", "Two papers: 23/24 Q4 · 18/19 Q5(a)", 2,
     notes(("One state variable: transition table, flow table, stability", L("y1")), ("Two state variables", L("y2"))),
     [("pp-4w", ["t9-1", "t9-5", "t9-7"]), ("e18-5a", ["e18-5a~", "xa-1", "xa-2"])])

block("Block 5 · Memory and transistors")
# ---- Block 5 notes, written to be read cold: one idea, one pattern, one model answer each
DEMO = lambda name: f'<div class="demo-slot" data-demo="{name}"></div>'
LEAD = lambda t: f'<p class="dlead">{t}</p>'
START_ROM = (
    LEAD("A ROM is a <b>truth table stored in a chip</b>. The inputs are the <b>address</b>: which row. The outputs are the <b>word</b>: what is stored in that row.")
    + DEMO("rom")
    + "<p><b>Pattern 1 · read the name.</b> “8 × 4” means <b>words × bits</b>.</p>"
    + table(["ROM", "Words", "Address inputs", "Outputs"], [
        ["<b>8 × 4</b> (the exam's)", "8", "3, because 2³ = 8", "4 → room for 4 functions"],
        ["32 × 8 (the slides')", "32", "5, because 2⁵ = 32", "8"],
        ["4 × 3 (the demo above)", "4", "2", "3"]])
    + "<p><b>Pattern 2 · the method is the same 4 moves every time.</b></p>"
    + "<ol><li><b>Lists of 1s.</b> Σm: those rows are 1. ΠM: those rows are 0, so the 1s are <b>all the other rows</b>.</li>"
      "<li><b>Table.</b> One row per address (0 to 7), one column per function. Fill in the 1s, one column at a time.</li>"
      "<li><b>Contents.</b> The word at address n = <b>row n read across</b> (A B C D).</li>"
      "<li><b>Draw.</b> A 3-to-8 decoder, one OR gate per function, and an × at every 1.</li></ol>"
    + "<p><b>See it once, small.</b> A 4 × 2 ROM with " + M("F = \\Sigma m(1, 2)") + " and " + M("G = \\Pi M(0)") + ":</p>"
    + table(["Address", "x y", "F", "G", "Word stored"], [
        ["0", "0 0", "0", "0", "00"], ["1", "0 1", "<b>1</b>", "<b>1</b>", "11"], ["2", "1 0", "<b>1</b>", "<b>1</b>", "11"], ["3", "1 1", "0", "<b>1</b>", "<b>01</b>"]])
    + "<p>G = ΠM(0) says row 0 is its only 0, so rows 1, 2 and 3 are 1. Contents at address 3 = <b>01</b>.</p>"
    + "<p><b>The sentence that gets the “explain” marks:</b> a ROM is a decoder, which makes every minterm, plus one OR gate per output. A connected cross point (×) stores a 1. No connection stores a 0.</p>")
START_MEM = (
    LEAD("Both store one bit per cell. <b>Static = it stays.</b> <b>Dynamic = it drains.</b>")
    + DEMO("dram")
    + img("mem-cells", "SRAM and DRAM cells")
    + table(["", "Static (SRAM)", "Dynamic (DRAM)"], [
        ["One bit is", "the state of a <b>latch</b>", "<b>charge on a capacitor</b>"],
        ["Cell", "6 transistors", "1 transistor + 1 capacitor"],
        ["Size", "bigger", "about ¼ of the area → higher density"],
        ["Refresh", "<b>not needed</b>", "<b>needed</b>: the charge leaks away"],
        ["Power off", "data lost", "data lost"]])
    + "<p><b>Model answer: learn these 4 sentences, then draw the two cells and the table.</b></p>"
    + "<ol><li>Static memory (SRAM) stores each bit in a <b>latch</b> made of <b>six transistors</b>. It holds the bit for as long as the power is on.</li>"
      "<li>Dynamic memory (DRAM) stores each bit as <b>charge on a capacitor</b>, with <b>one MOS transistor</b> as the switch.</li>"
      "<li>The transistor is not a perfect switch, so the charge <b>leaks away</b>. Every cell must be <b>refreshed</b> (topped up) again and again. Static memory needs no refresh.</li>"
      "<li>A DRAM cell takes about a <b>quarter of the area</b>, so DRAM gives higher density. Both are <b>volatile</b>: the data is lost when the power goes off.</li></ol>")
QUICK_MEM = (
    "<p>If the question grows extra small parts, each of these is a one-line answer from Lectures 21 and 22.</p>"
    + table(["If they ask", "Write"], [
        ["RAM against ROM", "RAM: read <b>and</b> write, volatile. ROM: read only, non-volatile, no data input."],
        ["Volatile?", "Loses its data when the power is off: SRAM and DRAM. Non-volatile: ROM, flash, magnetic disk."],
        ["Size of a memory", "words × bits. 1024 × 16 = 1024 words of 16 bits → <b>10 address lines</b> (2¹⁰ = 1024)."],
        ["What is inside a ROM", "k address inputs → a k-to-2ᵏ decoder → one OR gate per output. 32 × 8: a 5 × 32 decoder and 8 OR gates."],
        ["Types of ROM", "Mask: at the factory · PROM: once, by blowing fuses · EPROM: erased with ultraviolet light · EEPROM: erased electrically · Flash: like EEPROM, in-circuit."],
        ["PROM, PAL, PLA", "PROM: fixed AND (the decoder), programmable OR · PAL: programmable AND, fixed OR · PLA: both programmable."],
        ["Look-up table", "The ROM stores every answer, e.g. y = x² + 1: address = x, word = y in binary. No adder or multiplier."]]))
START_TG = (
    LEAD("A transmission gate is a <b>switch</b>. Closed: X is joined to Y. Open: it is not.")
    + img("tg", "transmission gate")
    + table(["N", "P", "The switch is"], [["1", "0", "<b>closed</b>: both transistors conduct"], ["0", "1", "<b>open</b>: both transistors are off"]])
    + "<p><b>Pattern:</b> N and P are always opposites. So one control signal and its inverse run the gate.</p>"
    + LEAD("XOR in one idea: <b>A chooses what reaches Y.</b> A = 0 → Y = B. A = 1 → Y = B'.")
    + DEMO("tgxor")
    + table(["A", "Closed gate", "Y", "So with B = 0, 1"], [["0", "TG1, which passes B", "B", "0, 1"], ["1", "TG2, which passes B'", "B'", "1, 0"]])
    + "<p>Read the last column: Y = 0, 1, 1, 0. That is the XOR truth table.</p>"
    + "<p><b>Draw it in 4 strokes:</b></p>"
    + "<ol><li>Two boxes, TG1 above TG2. Join both outputs: that is Y.</li>"
      "<li>TG1's input is B. TG2's input is B'.</li>"
      "<li>Controls: A and A', wired <b>opposite ways</b> on the two gates, so TG1 is closed when A = 0 and TG2 when A = 1.</li>"
      "<li>Two inverters make A' and B'.</li></ol>"
    + img("tg-xor", "XOR from two transmission gates")
    + "<p><b>Count:</b> 2 transmission gates × 2 transistors + 2 inverters × 2 transistors = <b>8 transistors</b>.</p>"
    + "<p><b>Model answer for “explain the concept”:</b> a transmission gate is an NMOS and a PMOS transistor in parallel between X and Y, with control inputs N and P. "
      "When N is high and P is low, both transistors conduct and there is a closed path between X and Y. When N is low and P is high, both are off and there is an open circuit. "
      "It is a switch, and it lets circuits such as XOR be built economically.</p>")

MINS["b5mem"] = 40
deep("b5mem", "Functions on a ROM, and static against dynamic memory", "19/20 Q4(a), (b) · 18/19 Q5(b)", 2,
     notes(("Start here · ROM from scratch (5 min)", START_ROM), ("Start here · static against dynamic (3 min)", START_MEM),
           ("Quick-fire facts, in case they add small parts", QUICK_MEM), ("Full notes: SRAM, DRAM, ROM and flash (Lecture 21)", L("m2"))),
     [("e19-4b", ["xr-1", "xr-2", "xr-3"]), ("e18-5b", ["rom-2", "rom-1"]), ("lut-1", ["lut-1~"])])
deep("b5tg", "Transmission gate and XOR", "One paper: 19/20 Q5(c)", 1,
     notes(("Start here · transmission gate and XOR (5 min)", START_TG), ("Full notes: NMOS, CMOS, transmission gate (Lecture 25)", L("m4"))),
     [("e19-5c", ["xt-1", "cm-1", "cm-2"])])

block("If time · the class hint")
deep("b6mux", "A function on a multiplexer", "Lecture 10 · hinted in class, but on none of the three papers", 0, notes(("Multiplexers", L("c5"))),
     [("h1-1", ["h1-1~", "h1-6", "h1-2"])])

for it in MAINS:  # the similar questions are on the page now, so the old one-at-a-time variant goes
    it.pop("sim", None)

# ===================================================================== the two older papers, in the Exam papers tab
from final_papers import RC  # noqa: E402  (the rules box for a five-question paper)

real("e19-5ab", "Exam 19/20 · Q5(a), (b) · noise margin, fan-out · 60%",
     "<p>(a) Define the concept of Noise Margin in digital circuits. (30%)<br>(b) Define the concept of Fan-Out in digital circuits and give an example to show how it is calculated. (30%)</p>",
     [["<b>Not in this year's slides.</b> Lecture 25 (Physical Transistor Logic) covers MOS transistors, the NMOS and CMOS inverter, CMOS NAND and NOR, and the transmission gate. It has nothing on noise margin or fan-out, so this part is left out.",
       "This paper was set in a different year. Everything on this site is kept to what the 2026/27 slides cover."]],
     "Skip: not covered in this year's course.")
use(PAPERS)


def paper(title, pid, qs):
    part(title)
    for n, (what, ids) in enumerate(qs, 1):
        t = topic(f"{pid}-q{n}", f"Question {n}", what, learn=RC if n == 1 else "")
        t["label"] = "Rules"
        t["qs"] += [E[i] for i in ids]


paper("Semester 1 18/19 · the real paper (5 questions)", "e18", [
    ("Combinational logic · 20% · 24 minutes", ["e18-1"]),
    ("Decoders and hazards · 20% · 24 minutes", ["e18-2a", "e18-2b"]),
    ("Johnson counter and ripple counter · 20% · 24 minutes", ["e18-3a", "e18-3b"]),
    ("Moore and Mealy, sequence detector · 20% · 24 minutes", ["e18-4a", "e18-4b"]),
    ("Asynchronous circuit and memory · 20% · 24 minutes", ["e18-5a", "e18-5b"])])
paper("Autumn 19/20 · the real paper (5 questions)", "e19", [
    ("Combinational logic and hazards · 20% · 24 minutes", ["e19-1"]),
    ("Decoders and ripple counter · 20% · 24 minutes", ["e19-2a", "e19-2b"]),
    ("Moore machine, two sequences · 20% · 24 minutes", ["e19-3"]),
    ("Memory and ROM · 20% · 24 minutes", ["e19-4a", "e19-4b"]),
    ("Transistor logic · 20% · 24 minutes", ["e19-5ab", "e19-5c"])])
_ORDER = ["Semester 1 18/19", "Autumn 19/20", "Autumn 23/24", "4-question mock A", "4-question mock B", "5-question mock 1", "5-question mock 2"]
PAPERS.sort(key=lambda p: next(i for i, k in enumerate(_ORDER) if p["title"].startswith(k)))
for p_ in PAPERS:
    if p_["title"].startswith("5-question mock"):
        p_["title"] = p_["title"].replace("the hinted shape", "class-hint shape (multiplexers)")
