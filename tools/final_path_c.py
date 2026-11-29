"""Study path additions (Nov 2026): 2.7, whole exam-style combinational questions
(a circuit drawing, then parts (a) to (d)); 4.5, whole clocked design questions in the
paper's wording; and extra practice on every topic.

Runs after final_path_a and final_path_b: at(topic) reopens an existing topic,
topic(..., after=id) slots a new topic in. Every answer is computed by the builders."""
from final_site import *
from final_design import *
import final_path_a as A
import final_path_b as B

use(PATH)
BCD = range(10, 16)
# what the paper asks you to show in a design question, and the mark shown beside it
XSHOW = "<p>Show the design procedure, the state diagram, the state table, the logic functions and the logic diagram. Use the minimum number of flip-flops and external gates.</p>"
XSHOW_C = "<p>Show the design procedure, the state table, the logic functions and the logic diagram. Use the minimum number of external gates. Then check what happens if the circuit starts in a state that is not in the cycle.</p>"
MK = lambda pc, mins: f'<p class="mk">{pc}</p><p><i>Aim for {mins} minutes, on paper, before you reveal anything.</i></p>'
KINDS = table(["The question says", "It is a", "Method"], [
    ['“cycles through the states … and back to …, and then repeats”', "counter: a state machine with no input", "5.1"],
    ['“two modes of operation depending on its initial state”', "two loops in <b>one</b> state table, still no input", "5.1"],
    ['“ripple counter”, “frequency divider”', "chain of toggling flip-flops, no state table", "5.2"],
    ['“Z = 1 when the last values of X were …”', "sequence detector", "4.2 to 4.4"],
    ['“when X = 1 it cycles through …, when X = 0 it …”', "state machine with a control input", "state table with an X column, then the same steps"]])
ASKS = table(["It asks for", "You write"], [
    ["design procedure", "the six step names below, down the margin, in order"],
    ["state table", "present state, (input), next state, then the flip-flop inputs"],
    ["logic functions", "one K-map per flip-flop input → one equation each"],
    ["logic diagram", "the flip-flops, with each equation drawn as gates on its input"],
    ["minimum number of flip-flops", "n flip-flops hold up to 2ⁿ states. Use the smallest n that fits"],
    ["minimum number of external gates", "biggest K-map groups, use every x, and share a gate when two inputs have the same equation"]])

# ===================================================================== 2.7 · the whole exam question (shape of 23/24 Q1)
# A circuit drawing, then parts (a) to (d) with the paper's marks. Parts (a) to (c) never change;
# the last part ends on NAND (the real paper), NOR, a multiplexer or a decoder.
XQ_END = {
    "NAND": "Simplify the function using the Karnaugh map and implement it with two-level <u>NAND</u> gates. NOT gates can be used if needed.",
    "NOR": "Simplify the function using the Karnaugh map and implement it with two-level <u>NOR</u> gates. NOT gates can be used if needed.",
    "MUX": "Simplify the function using the Karnaugh map. Then implement it with one <u>4-to-1 multiplexer</u>. A NOT gate can be used if needed.",
    "DEC": "Simplify the function using the Karnaugh map. Then implement it with one <u>3-to-8 decoder</u> and one OR gate.",
}
XQ_TIME = {"a": ("10%", 3), "b": ("30%", 9), "c": ("20%", 6), "d": ("40%", 12)}


def _gates(tree):
    """Every gate except the plain input inverters and the output gate, inputs first."""
    out = []

    def walk(n):
        if isinstance(n, str):
            return
        for c in n[1:]:
            walk(c)
        if (n[0] == "NOT" and isinstance(n[1], str)) or n is tree:
            return
        out.append(n)

    walk(tree)
    return out


def _part(k, steps):
    pc, mins = XQ_TIME[k]
    steps = [list(x) for x in steps]
    steps[0][0] = f'<div class="parth">Part ({k}) · {pc} · about {mins} minutes</div>' + steps[0][0]
    return steps


def examq(key, tree, end, names=XYZ):
    """One whole question in the shape of 23/24 Q1. Returns (prompt, steps, answer)."""
    n = len(names)
    draw_tree(key, tree, "F", title="Fig. 1")
    v = ", ".join(names)
    parts = [("a", f"Write a Boolean logic function relating the inputs {v} and the output F."),
             ("b", "Draw the Karnaugh map and the truth table of the logic circuit."),
             ("c", "Express the function as a sum of minterms and as a product of maxterms, shorthand format."),
             ("d", XQ_END[end])]
    prompt = ("<p>A digital logic circuit is shown in Fig. 1.</p>" + img(key, "Fig. 1") + '<table class="exq">'
              + "".join(f"<tr><td>({k})</td><td>{t}</td><td>{XQ_TIME[k][0]}</td></tr>" for k, t in parts)
              + "</table><p><i>A quarter of the paper, so aim for 30 minutes. Do all four parts on paper before you reveal anything.</i></p>")
    # (a) the function, gate by gate
    sa = p_function(tree)
    # (b) truth table with one column per gate, then the K-map
    sb, ms = p_truth(tree, names, key)
    gs = _gates(tree)
    rows = []
    for m in range(1 << n):
        env = {names[i]: (m >> (n - 1 - i)) & 1 for i in range(n)}
        rows.append(list(bits(m, n)) + [str(T_ev(g, env)) for g in gs] + [f"<b>{T_ev(tree, env)}</b>"])
    feed = " and ".join(M(T_tex(c)) for c in tree[1:])
    sb[1] = ["Give <b>every gate from part (a) its own column</b>, then finish with F:" + table(list(names) + [M(T_tex(g)) for g in gs] + [M("F")], rows),
             f"One column = one gate, so you only ever use one gate rule at a time. The F column is the last gate ({tree[0]}) applied to {feed}."]
    zs = [m for m in range(1 << n) if m not in ms]
    lst = lambda xs: ", ".join(map(str, xs))
    # (c) straight off the table
    sc = [[f"Read the F column of the truth table: F = 1 on rows {lst(ms)}. F = 0 on rows {lst(zs)}.", "Part (c) is read straight off the table. There is no new working."]] + p_minmax(ms, names)
    # (d) K-map groups, then the circuit that was asked for
    sd, cov = p_simplify(ms, names, key)
    sop = cover_tex(cov, names)
    if end == "NAND":
        sd += p_nand(cov, names, key)
        last = M("F = " + sop) + ", drawn as NAND-NAND"
    elif end == "NOR":
        d1, pos = p_nor(ms, names, key)
        sd += d1
        last = M("F = " + sop + " = " + pos) + ", drawn as NOR-NOR"
    elif end == "MUX":
        d1, data = p_mux(names, ms, key)
        sd += [["Now the multiplexer. It is wired from the <b>truth table</b> in part (b), not from the simplified function.",
                "The K-map answer is still asked for, so write it down. The multiplexer just copies the rows of the table."]] + d1
        last = M("F = " + sop) + f"; multiplexer data inputs I<sub>0</sub> to I<sub>3</sub> = {data}"
    else:
        sd += [["Now the decoder. It is wired from the <b>list of minterms</b> in part (c):" + "$$F(" + v + ") = " + sigma(ms) + "$$",
                "The K-map answer is still asked for, so write it down. A decoder makes every minterm for you, so it only needs the list."]] + p_decoder(names, {"F": ms}, key)[2:]
        last = M("F = " + sop) + f"; F = OR of decoder outputs {lst(ms)}"
    assert sorted(minterms(sop, names)) == ms, key  # the K-map answer gives back the truth table
    steps = _part("a", sa) + _part("b", sb) + _part("c", sc) + _part("d", sd)
    ans = (f"(a) {M('F = ' + T_tex(tree))}<br>(b) F = 1 on rows {lst(ms)}<br>(c) ${sigma(ms)} = {pi(zs)}$<br>(d) {last}")
    return prompt, steps, ans


topic("c7", "The whole exam question: circuit → function → K-map → gates", "Lectures 4 to 10 put together · same shape as 23/24 Q1", pri=3, after="c6",
      learn=f"""<p>The exam's combinational question gives you a <b>circuit drawing</b>, then asks <b>four things in a row</b>. Each answer feeds the next one.</p>
{table(["Part", "Marks", "What you write", "Taught in"], [
    ["(a)", "10%", "the Boolean function, read gate by gate", "2.1"],
    ["(b)", "30%", "truth table (one column per gate), then the K-map", "2.1, 2.3"],
    ["(c)", "20%", "Σm = the rows with a 1 · ΠM = the rows with a 0", "2.2"],
    ["(d)", "40%", "K-map groups → simplest F → the drawing it asks for", "2.3, 2.4"]])}
<p><b>On paper, in this order:</b></p>
<ol><li>Write each gate's output beside it on the figure. The last one is F. <b>→ (a)</b></li>
<li>Truth table with one column per gate. <b>→ (b)</b></li>
<li>List the rows with a 1, then the rows with a 0. <b>→ (c)</b></li>
<li>Copy the 1s into the K-map, circle the groups, write F. <b>→ (b) and (d)</b></li>
<li>Draw one NAND per group, then one last NAND. A lone letter goes in inverted. <b>→ (d)</b></li></ol>
<p><b>Time:</b> the question is a quarter of a 120-minute paper, so about <b>30 minutes</b>: 3 + 9 + 6 + 12.</p>
<p><b>Only the last part changes.</b> The 23/24 paper asked for NAND gates. It could ask for NOR gates (group the 0s, 2.4), a multiplexer (2.5, the hint from class) or a decoder (2.6). Parts (a) to (c) are done the same way every time.</p>
<p><b>Check before you draw:</b> pick one row with F = 1 and one row with F = 0, and try them in your simplified F. If one is wrong, the slip is in the K-map.</p>""",
      check=("Your K-map gives $F = Y + XZ'$ and part (d) asks for two-level NAND gates. What goes into the last NAND gate?",
             "Two things: $(XZ')'$ from a first-level NAND, and $Y'$. The lone letter Y has no first gate, so it goes in <b>inverted</b>, through a NOT gate."))
N_ = lambda x: ("NOT", x)
q("xq-1", "Full question: NAND gates",
  *examq("xq-1", ("OR", ("AND", N_("X"), "Z"), ("NAND", ("OR", "X", N_("Y")), N_("Z"))), "NAND"),
  sim=examq("xq-1s", ("AND", ("OR", "Y", N_("Z")), ("NAND", ("AND", "Y", "Z"), "X")), "NAND"))
q("xq-2", "Full question: a circuit with XOR",
  *examq("xq-2", ("OR", ("NOR", N_("Y"), N_("Z")), ("AND", ("XOR", "X", "Z"), "Y")), "NAND"),
  sim=examq("xq-2s", ("OR", ("AND", N_("Y"), N_("Z")), ("NOR", ("XOR", "X", "Y"), "Z")), "NAND"))
q("xq-3", "Full question: NOR gates",
  *examq("xq-3", ("OR", ("NOR", "X", N_("Z")), ("AND", ("OR", N_("X"), N_("Z")), "Y")), "NOR"),
  sim=examq("xq-3s", ("NAND", ("NAND", "X", "Z"), ("OR", ("NOR", "X", N_("Z")), "Y")), "NOR"))
q("xq-4", "Full question: on a multiplexer",
  *examq("xq-4", ("AND", ("OR", "X", "Z"), ("OR", ("NOR", N_("X"), "Z"), "Y")), "MUX"),
  sim=examq("xq-4s", ("NOR", ("AND", "X", N_("Z")), ("AND", ("OR", "X", "Z"), N_("Y"))), "MUX"))
q("xq-5", "Full question: on a decoder",
  *examq("xq-5", ("NOR", ("AND", "X", N_("Z")), ("NOR", ("NAND", "X", "Z"), "Y")), "DEC"),
  sim=examq("xq-5s", ("AND", ("OR", "X", N_("Y")), ("OR", ("NAND", N_("X"), N_("Y")), "Z")), "DEC"))

# ===================================================================== extra practice · combinational
at("c1")
q("t1-5", "More practice: read a circuit", *A.circ("t1-5", ("AND", ("OR", "A", ("NOT", "B")), ("NAND", "B", "C"))), sim=A.circ("t1-6", ("OR", ("NOR", "A", "C"), ("AND", "B", ("NOT", "C")))))
at("c2")
q("t2-4", "More practice: shorthand forms", *A.mm("AB + B'C'", ABC), sim=A.mm("(A' + C)(B + C')", ABC))
at("c3")
q("t3-7", "More practice: four variables", *A.km(ABCD, [0, 1, 2, 5, 8, 9, 10], "t3-7"), sim=A.km(ABCD, [2, 3, 6, 7, 8, 9, 12, 13], "t3-8"))
q("t3-9", "More practice: a BCD function", *A.km(ABCD, [1, 3, 5, 7, 9], "t3-9", list(BCD), "A BCD digit: the codes 10 to 15 never occur."), sim=A.km(ABCD, [0, 3, 6, 9], "t3-10", list(BCD), "A BCD digit: the codes 10 to 15 never occur."))
at("c4")
q("t4-7", "More practice: NAND, four variables", *A.nand(ABCD, [5, 7, 8, 9, 10, 11, 13, 15], "t4-7"), sim=A.nand(ABC, [0, 1, 2, 6], "t4-8"))
q("t4-9", "More practice: NOR, four variables", *A.nor(ABCD, [0, 1, 2, 3, 4, 6, 12, 14], "t4-9"), sim=A.nor(ABC, [1, 2, 3, 7], "t4-10"))
at("c5")
q("h1-5", "More practice: a 4-to-1 mux", *A.mux(ABC, [0, 3, 5, 6], "h1-5"), sim=A.mux(ABC, [2, 3, 4, 7], "h1-5s"))
q("h1-6", "More practice: an 8-to-1 mux", *A.mux(ABCD, [0, 2, 3, 6, 8, 9, 13, 15], "h1-6"), sim=A.mux(ABCD, [1, 2, 5, 7, 10, 11, 12], "h1-6s"))


def dec2(key, outs):
    pr = "<p>Implement these functions with one 3-to-8 decoder and OR gates:</p>" + "".join("$$" + k + "(A, B, C) = " + sigma(v) + "$$" for k, v in outs.items())
    st = [["The functions are already lists of minterms, so there is nothing to simplify.", "A decoder makes every minterm for you. That is why decoder questions skip the K-map."]] + p_decoder(ABC, outs, key)[2:]
    return (pr, st, " · ".join(f"{k} = OR of outputs {', '.join(map(str, v))}" for k, v in outs.items()))


at("c6")
q("dec-3", "More practice: two functions, one decoder", *dec2("dec-3", {"F1": [0, 3, 5], "F2": [1, 3, 6, 7]}), sim=dec2("dec-3s", {"F1": [1, 2, 4], "F2": [0, 4, 5, 7]}))

# ===================================================================== extra practice · latches and flip-flops
at("f1")
q("lat-3", "More practice: trace a NOR latch", *A.lat([(1, 0), (0, 0), (0, 1), (0, 0), (1, 0), (0, 0)], 0), sim=A.lat([(0, 1), (1, 1), (1, 0), (1, 1), (1, 1), (0, 1)], 1, True))


def _settle(s_, r_, q0, nand_=False):
    """Run the two cross-coupled gates one at a time until nothing changes. Returns the rows and the final Q, Q'."""
    q, qn, rows = q0, 1 - q0, []
    for _ in range(6):
        if nand_:
            nq = 1 - (s_ & qn)
            nqn = 1 - (r_ & nq)
        else:
            nq = 1 - (r_ | qn)
            nqn = 1 - (s_ | nq)
        rows.append((q, qn, nq, nqn))
        if (nq, nqn) == (q, qn):
            break
        q, qn = nq, nqn
    return rows, q, qn


def latch_eq(s_, r_, q0):
    rows, q, qn = _settle(s_, r_, q0)
    st = [["Write the two gate equations. Each NOR gate gets one input and the other gate's output:" + DD("Q = (R + Q')' \\qquad Q' = (S + Q)'"),
           "A NOR output is 1 only when <b>both</b> its inputs are 0."],
          [f"Start from Q = {q0}, Q' = {1 - q0} and put in S = {s_}, R = {r_}. Work the top gate, then the bottom gate with the new Q, and repeat until nothing changes:" +
           table(["Pass", "Q before", "Q' before", "Q = (R + Q')'", "Q' = (S + Q)'"],
                 [[i + 1, a, b, f"({r_} + {b})' = <b>{c}</b>", f"({s_} + {c})' = <b>{e}</b>"] for i, (a, b, c, e) in enumerate(rows)]),
           "When a pass gives the same Q and Q' you put in, the latch has settled."],
          [f"It settles at <b>Q = {q}, Q' = {qn}</b>." + (" S = 1 forced Q to 1: <b>set</b>." if s_ else " R = 1 forced Q to 0: <b>reset</b>." if r_ else " Nothing was pushing, so Q kept its old value: <b>hold</b>."),
           "Q and Q' come out as opposites, as they should. With S = R = 1 they would both be 0."]]
    return (f"<p>A NOR SR latch has Q = {q0}. The inputs change to S = {s_}, R = {r_}. Use the gate equations to show what Q settles to.</p>", st, f"Q = {q}, Q' = {qn}")


at("f1")
q("lat-4", "Exam form: draw the latch and give its table",
  "<p>Draw the logic diagram of an SR latch built from two NOR gates. Give its function table and explain which row is not allowed.</p>",
  [["Draw two NOR gates. Feed <b>Q back into the bottom gate</b> and <b>Q' back into the top gate</b>. R goes into the gate that makes Q, S into the gate that makes Q':" + img(seq("sr-latch-nor"), "NOR SR latch", True),
    "The cross-coupling is what makes it remember: each gate holds the other one in place."],
   ["Function table:" + table(["S R", "Q next", "Action"], [["0 0", "Q", "hold (no change)"], ["1 0", "1", "set"], ["0 1", "0", "reset"], ["1 1", "Q = Q' = 0", "not allowed"]]),
    "Learn it as: S sets, R resets, 0 0 holds."],
   ["<b>S = R = 1 is not allowed:</b> both NOR gates have a 1 in, so Q = Q' = 0. Q and Q' are no longer opposites. If S and R then drop to 0 together, the result cannot be predicted.",
    "Write both halves: the outputs are wrong while 11 is held, and the next state is unknown afterwards."]],
  "Two cross-coupled NOR gates · 00 hold · 10 set · 01 reset · 11 not allowed",
  sim=("<p>Draw an SR latch built from two <b>NAND</b> gates (the S'R' latch). Give its function table and say which input is not allowed.</p>",
       [["Same shape as the NOR latch: two gates, each output fed back into the other gate, but the gates are <b>NAND</b>. The inputs are called S' and R' because they work when they are <b>0</b> (active low).",
         "A NAND output is forced to 1 by any 0 input, so a 0 is what pushes the latch."],
        ["Function table:" + table(["S' R'", "Q next", "Action"], [["1 1", "Q", "hold"], ["0 1", "1", "set"], ["1 0", "0", "reset"], ["0 0", "Q = Q' = 1", "not allowed"]]),
         "It is the NOR table with every input flipped."],
        ["<b>S' = R' = 0 is not allowed:</b> both outputs go to 1, so Q and Q' are no longer opposites.", "The banned row is now 00 instead of 11."]],
       "Two cross-coupled NAND gates · 11 hold · 01 set · 10 reset · 00 not allowed"))
q("lat-5", "Exam form: prove it with the gate equations", *latch_eq(1, 0, 0), sim=latch_eq(0, 1, 1))
q("lat-6", "Exam form: trace a NAND latch", *A.lat([(1, 1), (0, 1), (1, 1), (1, 0), (1, 1), (0, 1)], 0, True), sim=A.lat([(1, 0), (1, 1), (0, 1), (1, 1), (1, 0), (1, 1)], 1, True))
for s_, r_, q0 in [(1, 0, 0), (1, 0, 1), (0, 1, 0), (0, 1, 1), (0, 0, 0), (0, 0, 1)]:  # gate equations agree with the table
    _, qq, qqn = _settle(s_, r_, q0)
    assert (qq, qqn) == ({(1, 0): (1, 0), (0, 1): (0, 1)}.get((s_, r_), (q0, 1 - q0)))
for s_, r_, q0 in [(0, 1, 0), (0, 1, 1), (1, 0, 0), (1, 0, 1), (1, 1, 0), (1, 1, 1)]:  # NAND: 0 on S' sets
    _, qq, qqn = _settle(s_, r_, q0, True)
    assert (qq, qqn) == ({(0, 1): (1, 0), (1, 0): (0, 1)}.get((s_, r_), (q0, 1 - q0)))

at("f2")
q("lf-3", "More practice: latch against flip-flop", *A.lff("111110000110011111000111", "lf-3"), sim=A.lff("000110000111100000111001", "lf-4"))
at("f3")
q("t5-3", "More practice: a JK flip-flop that starts at 1", *A.tr("JK", [(0, 0), (1, 1), (1, 1), (0, 1), (1, 0), (0, 0), (0, 1), (1, 1)], 1), sim=A.tr("T", [0, 1, 1, 0, 1, 1, 1, 0], 1))
at("f4")
q("exc-2", "More practice: inputs for a wanted sequence", *A.exq([1, 1, 0, 1, 0, 0]), sim=A.exq([0, 0, 1, 1, 1, 0]))

# ===================================================================== extra practice · clocked circuits


def an(kind, ffs, z, key):
    st, _ = p_analysis(kind, ffs, z, key, zname="y")
    if kind == "JK":
        eqs = "".join(DD(f"J{n} = {e[0]} \\qquad K{n} = {e[1]}") for n, e in ffs)
    else:
        eqs = "".join(DD(f"{kind}{n} = {e}") for n, e in ffs)
    return (f"<p>A sequential circuit has two {kind} flip-flops A and B, one input x and one output y:</p>{eqs}{DD('y = ' + z)}<p>Derive the state table and draw the state diagram.</p>", st, "State table in step 3, diagram in step 4.")


at("s1")
q("an-4", "More practice: analyse a D flip-flop circuit", *an("D", [("A", "A'x + Bx'"), ("B", "Ax + B'x'")], "ABx", "an-4"), sim=an("JK", [("A", ("Bx", "x'")), ("B", ("x", "A + x'"))], "AB", "an-5"))
at("s2")
q("sd-5", "More practice: detect 0101", *A.sd(["0101"], "sd-5"), sim=A.sd(["011"], "sd-6"))
at("s3")
q("h2-4", "More practice: 011 with JK flip-flops", *A.det("011", "JK", "h2-4", sample="0011011"), sim=A.det("100", "JK", "h2-5", sample="1001100"))
q("d-2", "More practice: 010 with D flip-flops", *A.det("010", "D", "d-2", sample="0101001"), sim=A.det("001", "D", "d-3", sample="0010001"))
at("s4")
q("mo-3", "More practice: Moore 010 with JK flip-flops", *A.det("010", "JK", "mo-3", moore=True, sample="0101001"), sim=A.det("100", "D", "mo-4", moore=True, sample="1001100"))

# ===================================================================== 4.5 · the whole exam question, clocked circuits (wording of 23/24 Q2(a) and Q3)
topic("s5", "The whole exam question: design a clocked circuit", "Lectures 13 to 18 put together · same wording as 23/24 Q3", pri=3, after="s4",
      learn=f"""<p>The exam's design questions are short and technical: <b>“Use JK flip-flops and external gates to design a … state machine that …”</b>. One of them is a whole question (100%, about 30 minutes).</p>
<p><b>First, name the machine.</b> The wording tells you which method to use:</p>
{KINDS}
<p><b>Then give everything it asks for:</b></p>
{ASKS}
<p><b>Every design answer has the same six lines.</b> Write them down the margin before you start:</p>
<ol><li>State diagram</li><li>State table</li><li>State codes → how many flip-flops</li><li>Flip-flop inputs, from the excitation table</li><li>K-maps → equations</li><li><b>Logic diagram:</b> the flip-flops, with each equation drawn as gates on its input</li></ol>
{ET}
<p><b>Mealy or Moore?</b> Mealy: the output depends on the state <b>and</b> X, so it is written on the arrow. Moore: the output depends only on the state, so it is written inside the circle.</p>
<p><b>Drawing step 6:</b> one AND gate per product term, one OR gate if there are two or more terms. Label each gate input with its signal name (Q<sub>1</sub>, Q<sub>0</sub>', X) instead of drawing long wires. The slides do the same.</p>""",
      check=("A question says “… cycles through <b>six</b> states … Use the minimum number of flip-flops.” How many flip-flops, and what happens to the spare states?",
             "<b>Three.</b> Two flip-flops hold only 4 states, three hold 8. The 2 spare states are never reached, so they are an <b>x</b> in every K-map."))
s1_, _, a1_ = p_detector(["111"], "D", "sw-1", sample="0111101")
s1s, _, a1s = p_detector(["000"], "JK", "sw-1s", sample="1000010")
q("sw-1", "Full question: sequence detector, D flip-flops",
  "<p>Use D flip-flops and external gates to design a synchronous <b>Mealy</b> sequence detector with one input X and one output Z. Z = 1 when the last three values of X were <b>1, 1, 1</b>. Overlapping sequences count.</p>" + XSHOW + MK("100%", 30),
  [["Name the machine: a sequence detector for the pattern <b>1 1 1</b>, overlap allowed. Mealy, so the output goes on the arrows as X / Z.", "Once you see it is a sequence detector, the method is fixed (4.2, 4.3)."]] + s1_, a1_,
  sim=("<p>Use JK flip-flops and external gates to design a synchronous <b>Mealy</b> sequence detector with one input X and one output Z. Z = 1 when the last three values of X were <b>0, 0, 0</b>. Overlapping sequences count.</p>" + XSHOW + MK("100%", 30),
       [["Name the machine: a sequence detector for the pattern <b>0 0 0</b>, overlap allowed. Mealy.", "Same machine as 1 1 1 with 0 and 1 swapped."]] + s1s, a1s))
UD = {(s, x): ((s + 1) % 4 if x else (s - 1) % 4) for s in range(4) for x in (0, 1)}
EN = {(s, x): ((s + 1) % 4 if x else s) for s in range(4) for x in (0, 1)}
s2_, _, a2_ = p_fsm("sw-2", "T", 2, UD, "Four states, one for each value of the two flip-flops. From every state, X = 1 goes to the next state in the first cycle and X = 0 goes to the next state in the second cycle:", "1110")
s2s, _, a2s = p_fsm("sw-2s", "JK", 2, EN, "Four states, one for each value of the two flip-flops. X = 1 goes to the next state in the cycle. X = 0 is an arrow back to the same state (hold):", "1101")
q("sw-2", "Full question: a control input X",
  "<p>Use T flip-flops and external gates to design a 2-bit synchronous binary state machine with one control input X.<br><b>X = 1:</b> it cycles through the states 00 → 01 → 10 → 11 and back to 00.<br><b>X = 0:</b> it cycles through the states 00 → 11 → 10 → 01 and back to 00.</p>" + XSHOW + MK("100%", 30), s2_, a2_,
  sim=("<p>Use JK flip-flops and external gates to design a 2-bit synchronous binary state machine with one control input X.<br><b>X = 1:</b> it cycles through the states 00 → 01 → 10 → 11 and back to 00.<br><b>X = 0:</b> it stays in its present state.</p>" + XSHOW + MK("100%", 30), s2s, a2s))
s3_, _, a3_ = p_detector(["011"], "JK", "sw-3", moore=True, sample="0110011")
s3s, _, a3s = p_detector(["111"], "T", "sw-3s", moore=True, sample="0111101")
q("sw-3", "Full question: Moore sequence detector",
  "<p>Use JK flip-flops and external gates to design a synchronous <b>Moore</b> sequence detector with one input X and one output Y. Y = 1 for one clock period after the values <b>0, 1, 1</b> have arrived on X in that order.</p>" + XSHOW + MK("100%", 30),
  [["Name the machine: a sequence detector for the pattern <b>0 1 1</b>. Moore means the output belongs to a state, so there must be a state that means “011 has just arrived”.", "A Moore detector for an n-bit pattern needs n + 1 states."]] + s3_, a3_,
  sim=("<p>Use T flip-flops and external gates to design a synchronous <b>Moore</b> sequence detector with one input X and one output Y. Y = 1 whenever the last three values of X were <b>1, 1, 1</b>.</p>" + XSHOW + MK("100%", 30),
       [["Name the machine: pattern <b>1 1 1</b>, Moore. Four states (nothing, 1, 11, 111) and the output is 1 only in the last one.", "From the state “111” another 1 keeps you there, so Y stays 1."]] + s3s, a3s))

# ===================================================================== extra practice · counters
ONE = "<p>Use JK flip-flops and external gates to design a 3-bit synchronous binary state machine. It cycles through the states {} and back to {}, and then repeats the cycle while the clock is running.</p>" + XSHOW_C + MK("100%", 30)
loop = lambda c: ONE.format(" → ".join(bits(x, 3) for x in c), bits(c[0], 3))
at("k1")
q("t7-5", "Full question: one cycle, spare states", *B.ctr([[1, 2, 4]], "t7-5", loop([1, 2, 4])), sim=B.ctr([[2, 3, 5, 7]], "t7-6", loop([2, 3, 5, 7])))
q("t7-7", "More practice: 3-bit down counter", *B.ctr([[7, 6, 5, 4, 3, 2, 1, 0]], "t7-7", "<p>Design a 3-bit synchronous <b>down</b> counter (111 → 110 → … → 000 → back to 111) with JK flip-flops. Show the state table, logic functions and logic diagram.</p>"),
  sim=B.ctr([[0, 1, 3, 2, 6, 7, 5, 4]], "t7-8", "<p>Design a synchronous 3-bit <b>Gray code</b> counter (000 → 001 → 011 → 010 → 110 → 111 → 101 → 100 → back to 000) with JK flip-flops.</p>"))


def ripq(n, kind, down, f0, want, key):
    """23/24 Q2(a) wording: an n-bit ripple counter, its waveforms, and its use as a frequency divider."""
    k = round(math.log2(f0[0] / want[0]))
    assert 1 <= k <= n and f0[0] / 2 ** k == want[0]
    num = ["", "", "two", "three", "four"][n]
    u = lambda v: f"{v[0]:g} {v[1]}"
    pr = (f"<p>Design a {num}-bit binary ripple count-<b>{'down' if down else 'up'}</b> counter using {kind} flip-flops. Show the logic diagram, draw the output waveforms, and briefly explain how the circuit can be used as a frequency divider."
          f" The clock is {u(f0)}: which output gives {u(want)}?</p>" + MK("60%", 18))
    st = p_ripple(n, kind, down, key, f0=(f0[0], f0[1])) + [[f"{u(want)} = {u(f0)} ÷ {2 ** k} = clock ÷ 2<sup>{k}</sup>, so it is the output of stage {k}: <b>Q<sub>{k-1}</sub></b>.",
                                                              "Each stage halves the frequency. Counting up or down makes no difference to the frequencies."]]
    tog = {"D": "D = Q' on each flip-flop", "T": "T = 1 on each flip-flop", "JK": "J = K = 1 on each flip-flop"}[kind]
    return (pr, st, f"{tog}, each later stage clocked from the previous {'Q' if down else chr(81) + chr(39)} (rising edge). {u(want)} is at Q<sub>{k-1}</sub>")


at("k2")
q("t6-5", "More practice: 4-bit ripple counter, JK flip-flops", "<p>Design a 4-bit binary ripple <b>count-up</b> counter using JK flip-flops. Show the logic diagram and the output waveforms.</p>", p_ripple(4, "JK", False, "t6-5"), "J = K = 1 on each, clock each stage from the previous Q' (rising edge)",
  sim=("<p>Design a 3-bit binary ripple <b>count-down</b> counter using JK flip-flops. Show the logic diagram and the output waveforms.</p>", p_ripple(3, "JK", True, "t6-6"), "J = K = 1 on each, clock each stage from the previous Q (rising edge)"))
q("t6-7", "Full question: ripple counter as a frequency divider", *ripq(3, "T", False, (32, "kHz"), (4, "kHz"), "t6-7"), sim=ripq(2, "D", True, (1000, "kHz"), (250, "kHz"), "t6-8"))
at("k3")


def bcdq(ns):
    return ("<p>A BCD ripple counter starts at 0000. What does it show after " + ", ".join(map(str, ns[:-1])) + f" and {ns[-1]} count pulses?</p>",
            [["A BCD counter has 10 states (0 to 9) and then wraps, so only the remainder after dividing by 10 matters.", "Every 10 pulses bring it back to 0000."]]
            + [[f"{n} pulses: {n} = {n // 10} × 10 + {n % 10} → it shows {n % 10} = <b>{bits(n % 10, 4)}</b>.", ""] for n in ns],
            " · ".join(bits(n % 10, 4) for n in ns))


q("bcd-3", "More practice: where is the counter?", *bcdq([7, 13, 25]), sim=bcdq([9, 18, 34]))

# ===================================================================== extra practice · registers
at("r1")
q("reg-2", "More practice: Load control", *B.loadq("1100", [(1, "0101"), (0, "1111"), (1, "1000"), (0, "0011")]), sim=B.loadq("0000", [(0, "1010"), (1, "0110"), (1, "1001"), (0, "0001")]))
at("r2")
q("sh-3", "More practice: shift five bits in", *B.shq("1010", "11001"), sim=B.shq("0111", "0010"))
q("sh-4", "More practice: detect 0110 with a shift register", *B.shdet("0110"), sim=B.shdet("1011"))
at("r3")
q("st-2", "More practice: serial transfer", *B.xfer("1101", "0000"), sim=B.xfer("0101", "1110"))
q("sa-2", "More practice: serial addition", *B.sadd("0011", "0111"), sim=B.sadd("1001", "0101"))
at("r4")
q("us-2", "More practice: universal shift register", *B.usr("1001", [("01", "1"), ("01", "0"), ("10", "1"), ("11", "0011"), ("00", "")]), sim=B.usr("0000", [("11", "1100"), ("10", "1"), ("10", "1"), ("01", "0"), ("00", "")]))


def ringq(k, need):
    seq, r = [], "1" + "0" * (k - 1)
    while r not in seq:
        seq.append(r)
        r = r[-1] + r[:-1]
    assert len(seq) == k
    nb = math.ceil(math.log2(need))
    jf = math.ceil(need / 2)
    return (f"<p>(a) A {k}-bit ring counter starts at {seq[0]}. Give its sequence of states. (b) A system needs <b>{need}</b> timing signals, one after the other. How many flip-flops does that take with a ring counter, with a Johnson counter, and with a binary counter plus a decoder?</p>",
            [["(a) A ring counter is a shift register with its last output fed back to its first input. The single 1 goes round: " + " → ".join(seq) + f" → {seq[0]}.", f"{k} flip-flops give {k} states. Each output is 1 for one clock period in turn."],
             [f"(b) Ring counter: one flip-flop per timing signal → <b>{need}</b> flip-flops, no gates.", "Each flip-flop output is already a timing signal."],
             [f"Johnson counter: k flip-flops give 2k states → <b>{jf}</b> flip-flops, plus {need} two-input AND gates to decode the states.", "Feeding back the inverted output doubles the number of states."],
             [f"Binary counter + decoder: 2<sup>{nb}</sup> = {1 << nb} ≥ {need} → <b>{nb}</b> flip-flops, plus a {nb}-to-{1 << nb} decoder.", "Fewest flip-flops, but the decoder is the biggest piece of logic."]],
            f"Ring {need} · Johnson {jf} · binary counter {nb} + decoder")


at("r5")
q("rj-3", "More practice: ring, Johnson or counter + decoder", *ringq(4, 8), sim=ringq(5, 16))

# ===================================================================== extra practice · asynchronous logic


def asy(key, Y, z, tree):
    assert T_ms(tree, ["A", "B", "y"]) == minterms(Y, ["A", "B", "y"]), key  # the drawing and the equation are the same function
    return B.asy(key, Y, z, tree)


N = lambda x: ("NOT", x)
at("y1")
q("t9-5", "More practice: is it stable?", *asy("t9-5", "A'y + AB'", "A + y'", ("OR", ("AND", N("A"), "y"), ("AND", "A", N("B")))), sim=asy("t9-6", "(A + y')B", None, ("AND", ("OR", "A", N("y")), "B")))
q("t9-7", "More practice: two unstable columns", *asy("t9-7", "AB' + A'y'", None, ("OR", ("AND", "A", N("B")), ("AND", N("A"), N("y")))), sim=asy("t9-8", "(A ^ B)y + AB", "y", ("OR", ("AND", ("XOR", "A", "B"), "y"), ("AND", "A", "B"))))
at("y2")
q("as2-2", "More practice: two feedback loops", *B.as2("xy2' + x'y1", "x + y1y2", [(2, 1), (1, 0)]), sim=B.as2("x + y1y2", "xy1' + x'y2", [(1, 1), (2, 0)]))
at("y3")
F3 = p_flow2circ([[(0, 0), (1, 0), (1, 0), (0, 0)], [(0, 0), (1, 1), (1, 1), (1, 1)]], "fl-3")
F4 = p_flow2circ([[(0, 0), (0, 0), (1, 0), (1, 0)], [(1, 1), (0, 0), (1, 1), (1, 1)]], "fl-4")
q("fl-3", "More practice: flow table to circuit", "<p>Derive the logic circuit for this flow table (two states a and b, inputs x<sub>1</sub>x<sub>2</sub>, output z).</p>" + F3[0], F3[1], F3[2],
  sim=("<p>Derive the logic circuit for this flow table.</p>" + F4[0], F4[1], F4[2]))
at("y4")
q("ra-3", "More practice: is this race critical?", *B.race({0: 3, 1: 3, 3: 2, 2: 2}), sim=B.race({0: 3, 1: 1, 3: 2, 2: 2}))
at("y5")
q("t8-7", "More practice: three variables", *B.hz("AB' + BC", ABC, "t8-7"), sim=B.hz("A'C' + AB", ABC, "t8-8"))
q("t8-9", "More practice: four variables, two bridges", *B.hz("B'D' + A'BD + ACD", ABCD, "t8-9"), sim=B.hz("A'B'C' + BD + ACD'", ABCD, "t8-10"))

# ===================================================================== extra practice · memory, PLDs, transistors
at("m1")
q("mem-3", "More practice: address and data lines", *B.memq(4096, "4K", 8), sim=B.memq(1 << 20, "1M", 16))
at("m2")
q("rom-3", "More practice: inside a ROM", *B.romq(4, 8), sim=B.romq(10, 8))
at("m3")
q("pl-3", "More practice: a ROM as a look-up table", *B.lut(lambda x: 2 * x + 3, "y = 2x + 3", 5), sim=B.lut(lambda x: x * x, "y = x²", 6))
at("m4")
q("cm-3", "More practice: which transistors are on?", *B.cmos("NOR", 0, 1), sim=B.cmos("NAND", 0, 0))
