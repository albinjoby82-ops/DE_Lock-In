"""Builders for the question types on the three real papers (18/19, 19/20, 23/24)
that the study path did not have yet. Every table, map and equation is computed
and checked here, not typed in.

p_moore2      Moore detector for two sequences with a two-bit output (19/20 Q3)
"""
import math, random
from final_more import *
from final_lib import S, FIG

LET6 = "ABCDEFGH"


# ------------------------------------------------------------ Moore detector, two sequences, one circuit
def moore_table(pats):
    """State = the longest ending of the input that is a start of a pattern (a whole pattern counts).
    Returns states (strings, shortest first) and T {(state, x): next state}."""
    assert len({len(p) for p in pats}) == 1
    cand = {p[:k] for p in pats for k in range(len(p) + 1)}
    states = sorted(cand, key=lambda s: (len(s), s))
    T = {}
    for i, s in enumerate(states):
        for x in "01":
            t = s + x
            while t not in cand:
                t = t[1:]
            T[(i, int(x))] = states.index(t)
    return states, T


def _min_states(n, T, out):
    """Number of states after merging equivalent ones (partition refinement)."""
    cls = {i: out[i] for i in range(n)}
    while True:
        sig = {i: (cls[i], cls[T[(i, 0)]], cls[T[(i, 1)]]) for i in range(n)}
        if len(set(sig.values())) == len(set(cls.values())):
            return len(set(cls.values()))
        cls = sig


def p_moore2(pats, outs, kind, key, sample, order=None, znames=("Z1", "Z0"), tidy=None):
    """outs: {pattern: output bits as a string}. Everything else outputs 00.
    order: the order the states are drawn round the circle (indices), to keep the arrows short."""
    states, T0 = moore_table(pats)
    ns, nz = len(states), len(znames)
    L = LET6[:ns]
    nb = math.ceil(math.log2(ns))
    idle = "0" * nz
    out = [outs.get(s, idle) for s in states]
    assert _min_states(ns, T0, out) == ns, "states can be merged"
    random.seed(7)
    for _ in range(300):  # the table against the definition
        h, st = "", 0
        for _ in range(25):
            x = random.choice("01")
            h += x
            st = T0[(st, int(x))]
            assert out[st] == next((outs[p] for p in pats if h.endswith(p)), idle), (h, states[st])
    # ---- state diagram
    disp = order or list(range(ns))
    pos = {i: k for k, i in enumerate(disp)}
    edges = {}
    for (i, x), j in sorted(T0.items()):
        e = (pos[i], pos[j])
        edges[e] = (edges[e] + ", " + str(x)) if e in edges else str(x)
    fig_fsm(key + "-fsm", [L[i] for i in disp], edges, subs=["out " + out[i] for i in disp])
    # ---- flip-flop inputs
    R = fsm_design(nb, {(i, x): (j, None) for (i, x), j in T0.items()}, kind)
    qn = [f"Q{b}" for b in reversed(range(nb))]
    unused = list(range(ns, 1 << nb))
    Z = {}
    for bi, zn in enumerate(znames):
        on = [i for i in range(ns) if out[i][bi] == "1"]
        cov = mincover(nb, on, unused)
        Z[zn] = (on, cov, cover_tex(cov, qn))
    zeq = {zn: v[2] for zn, v in Z.items()}

    def zout(k):
        env = {f"Q{b}": (k >> b) & 1 for b in range(nb)}
        return "".join(str(ev(zeq[zn], env)) for zn in znames)

    for _ in range(300):  # the finished equations against the definition
        h, st = "", 0
        for _ in range(25):
            x = random.choice("01")
            h += x
            st = R["step"](st, int(x))[0]
            assert zout(st) == next((outs[p] for p in pats if h.endswith(p)), idle), (kind, h)
    # ---- tables
    mean = lambda s: "nothing useful yet" if not s else ("the last bits are <b>" + " ".join(s) + "</b>")
    rows_l = [[f"<b>{L[i]}</b>", L[T0[(i, 0)]], L[T0[(i, 1)]], out[i]] for i in range(ns)]
    qh = " ".join(f"Q<sub>{b}</sub>" for b in reversed(range(nb)))
    ffh = {"JK": [f"J<sub>{b}</sub> K<sub>{b}</sub>" for b in reversed(range(nb))], "T": [" ".join(f"T<sub>{b}</sub>" for b in reversed(range(nb)))]}[kind]
    trows = []
    for (k, x, nk, z, cells) in R["rows"]:
        c = cells if kind == "JK" else [" ".join(cells)]
        trows.append([f"{L[k]} = " + " ".join(bits(k, nb)), x, " ".join(bits(nk, nb))] + c)
    # ---- K-maps
    maps = [(uni(k) + " = " + uni(R["eqs"][k]), R["fn"][k][0], R["fn"][k][1], R["cov"][k]) for k in R["fn"]]
    figs = ""
    per = 2
    for i in range(0, len(maps), per):
        fig_kmaps(f"{key}-km{i // per}", R["names"], maps[i:i + per], per_row=per, cell=46)
        figs += img(f"{key}-km{i // per}", "K-maps")
    fig_kmaps(key + "-kmz", qn, [(uni(zn) + " = " + uni(v[2]), v[0], unused, v[1]) for zn, v in Z.items()], per_row=2, cell=46)
    # ---- check run
    st, track, outsq = 0, [L[0]], []
    for ch in sample:
        st = R["step"](st, int(ch))[0]
        track.append(L[st])
        outsq.append(zout(st))
    pn = {"JK": ("J", "K"), "T": ("T",)}[kind]
    fig_seq(key + "-ckt", kind, [(f"Q{b}", {p: R["eqs"][f"{p}{b}"] for p in pn}) for b in reversed(range(nb))],
            extra=[(zn, zeq[zn]) for zn in znames], note="same name = same wire · X' = X through a NOT gate")
    full = [L[i] for i, s in enumerate(states) if s in pats]
    steps = [
        ["<b>State diagram.</b> Each state remembers <b>how much of either pattern has arrived so far</b>:"
         + ul(f"{L[i]} = {mean(s)}" + (f" → <b>output {out[i]}</b>" if s in pats else "") for i, s in enumerate(states)),
         f"Moore: the output is written inside the circle, so each finished pattern needs its own state ({' and '.join(full)}). Both patterns share the early states. That is what “one circuit block” means."],
        ["Draw the arrows. First follow each pattern from A. Then every other arrow goes to the state for the <b>longest ending of the input that is still the start of a pattern</b>:" + img(key + "-fsm", "state diagram"),
         "Overlap: after a finished pattern, its last bits may already start the next one. So " + " and ".join(full) + " do not go back to A unless nothing useful is left."],
        ["<b>State table.</b> One row per state: where it goes for X = 0 and X = 1, and its output:" + table(["State", "X = 0", "X = 1", "Output " + "".join(f"{z[0]}<sub>{z[1:]}</sub>" for z in znames)], rows_l),
         "Every state needs both arrows. In a Moore table the output has its own column because it depends on the state only."],
        [f"<b>Binary representation.</b> {ns} states → <b>{nb} flip-flops</b> ({M('2^%d = %d' % (nb - 1, 1 << (nb - 1)))} is too few, {M('2^%d = %d' % (nb, 1 << nb))} is enough). Codes in order: " + ", ".join(f"{L[i]} = {bits(i, nb)}" for i in range(ns))
         + ". Unused: " + ", ".join(bits(u, nb) for u in unused) + " → <b>don't cares</b> in every K-map.",
         "Minimum flip-flops = the smallest n with 2ⁿ ≥ number of states."],
        ["<b>Flip-flop inputs.</b> Rewrite the table in binary, then fill in the "
         + {"JK": "J K columns from the excitation table (0→0: 0x · 0→1: 1x · 1→0: x1 · 1→1: x0):", "T": "T columns: T = 1 exactly where that bit changes:"}[kind]
         + table([qh, "X", "next"] + ffh, trows),
         {"JK": "Present bit 0 → J = next bit, K = x. Present bit 1 → K = opposite of next bit, J = x.", "T": "Compare each present bit with its next bit. Different → 1."}[kind]],
        [f"<b>Logic simplification.</b> One K-map per flip-flop input (variables {', '.join(M(n) for n in R['names'])}). The unused codes and the x's are free:" + figs
         + "".join(DD(f"{k} = {v}") for k, v in R["eqs"].items()),
         "Rows of each map are Q<sub>2</sub>Q<sub>1</sub>, columns are Q<sub>0</sub>X. Circle the biggest groups and use every x that helps."],
        [f"<b>Outputs.</b> They depend on the state only, so their K-maps have just {', '.join(M(n) for n in qn)}:" + img(key + "-kmz", "output K-maps") + "".join(DD(f"{zn} = {zeq[zn]}") for zn in znames),
         "Put a 1 in the cell of each state whose output bit is 1. The unused codes are x here too."],
        [f"<b>Check.</b> Run X = {' '.join(sample)} from A: " + " → ".join(track) + ". Output after each bit: " + " ".join(outsq) + ".",
         "A Moore output appears on the clock edge that takes in the last bit of the pattern. The site ran 300 random inputs through these equations."],
        [f"<b>Logic diagram.</b> {nb} {kind} flip-flops on one clock. Each equation becomes gates on its input: one AND gate per product term, one OR gate if there are two or more terms:" + img(key + "-ckt", "logic diagram"),
         "Label each gate input with its signal name instead of drawing long wires. A single letter is a wire, not a gate."],
    ]
    if tidy:  # single-gate forms: each must be the same function as the K-map answer
        allq = {**R["eqs"], **zeq}
        for k, e in tidy[0].items():
            for m in range(1 << (nb + 1)):
                env = {f"Q{b}": (m >> (b + 1)) & 1 for b in range(nb)}
                env["X"] = m & 1
                assert ev(e, env) == ev(allq[k], env), (k, e)
        steps.insert(7, [tidy[1], tidy[2]])
        steps[-1][1] += " The drawing shows the K-map equations. On paper, swap in the one-gate forms from the fewest-gates step."
    ans = " · ".join(M(f"{k} = {v}") for k, v in list(R["eqs"].items()) + list(zeq.items()))
    return steps, R, zeq, ans
