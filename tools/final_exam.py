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


def fig_johnson(name, names, eqs, title="Johnson counter with output gates"):
    """The ring drawn as on the slides (last Q' back to the first D), with one AND-OR circuit per output underneath.
    eqs=None draws the ring alone."""
    k = len(names)
    T = [(o, sop_terms(e)) for o, e in (eqs or {}).items()]
    D = [net_dims(t) for _, t in T]
    W = max([110 + k * 150 + 40] + [24 + d[0] + 90 for d in D])
    top = 214
    H = (top + sum(d[1] + d[2] for d in D) + 20 * len(D) + 34) if T else top + 6
    s = Svg(W, H, title)
    fs = []
    for i in range(k):
        x = 110 + i * 150
        f = S.ff(s, x, 50, "D", qn=(i == k - 1))
        fs.append(f)
        s.text(x + 42, 42, names[i], size=15, weight="bold")
        if i:
            s.line([fs[i - 1]["Q"], f["D"]])
    ck = 176
    s.line([(40, ck), (fs[-1]["C"][0] - 8, ck)])
    s.text(34, ck + 5, "CLK", size=13, anchor="end")
    for f in fs:
        x = f["C"][0] - 8
        s.line([(x, ck), (x, f["C"][1]), f["C"]])
        s.dot(x, ck)
    q = fs[-1]["Qn"]
    xr = 110 + (k - 1) * 150 + 84 + 46
    s.line([fs[-1]["Q"], (xr - 14, fs[-1]["Q"][1])])
    s.line([q, (xr, q[1]), (xr, 14), (70, 14), (70, fs[0]["D"][1]), fs[0]["D"]], "#c4262e")
    s.text(xr - 6, q[1] + 20, names[-1] + "'", size=14, weight="bold", color="#c4262e", anchor="end")
    s.text(W / 2, 204, f"last Q' (inverted) back to the first D · {k} flip-flops give {2 * k} states", size=12, color=MUTED)
    if not T:
        s.save(os.path.join(FIG, name + ".svg"))
        return name
    y = top + 8
    xg = 24 + max(d[0] for d in D)
    for (o, t), d in zip(T, D):
        y += d[1]
        net(s, xg, y, t)
        s.line([(xg, y), (xg + 30, y)])
        s.text(xg + 36, y + 5, uni(o), size=16, anchor="start", weight="bold")
        y += d[2] + 20
    s.text(W / 2, H - 8, "same name = same wire: each gate input is joined to that flip-flop output", size=12, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


# ------------------------------------------------------------ Johnson counter + gates → a binary count (18/19 Q3(a), Lecture 20 slide 10)
def p_johnson(k, names, key, codes=None, outn="Y"):
    """k-bit Johnson counter whose 2k states must show the numbers in `codes` (default 0, 1, 2 …)."""
    J = johnson(k)
    n = len(J)
    codes = codes or list(range(n))
    nb = max(codes).bit_length()
    used = [int(s, 2) for s in J]
    dc = [m for m in range(1 << k) if m not in used]
    eqs, maps = {}, []
    for b in reversed(range(nb)):
        on = [int(s, 2) for s, c in zip(J, codes) if (c >> b) & 1]
        cov = mincover(k, on, dc)
        eqs[f"{outn}{b}"] = cover_tex(cov, names)
        maps.append((uni(f"{outn}{b}") + " = " + uni(eqs[f"{outn}{b}"]), on, dc, cov))
    val = lambda s: sum(ev(eqs[f"{outn}{b}"], {names[i]: int(s[i]) for i in range(k)}) << b for b in range(nb))
    for s, c in zip(J, codes):  # the gates really turn every Johnson state into its number
        assert val(s) == c, (s, c)
    fig_kmaps(key + "-km", names, maps, per_row=3, cell=46)
    fig_johnson(key + "-ckt", names, eqs)
    oh = " ".join(f"{outn}<sub>{b}</sub>" for b in reversed(range(nb)))
    rows = [[f"t<sub>{i}</sub>", " ".join(s), c, " ".join(bits(c, nb))] for i, (s, c) in enumerate(zip(J, codes))]
    mid = n // 2
    steps = [
        [f"<b>The Johnson counter.</b> {k} D flip-flops in a ring: each Q feeds the next D, and the <b>inverted</b> output of the last one ({names[-1]}') feeds the first D. From {'0' * k} it fills with 1s, then with 0s:"
         + " → ".join(J) + f" → {J[0]}.", f"k flip-flops give 2k states: {k} flip-flops → {n} states. That is why a {k}-bit Johnson counter is a modulo-{n} counter."],
        [f"<b>What each state must show.</b> Write the wanted output beside each Johnson state:" + table(["Clock", " ".join(names), "Count", oh], rows),
         "The Johnson counter already does the counting. The external gates only translate its code into the code the question asks for."],
        ["<b>Don't cares.</b> The codes " + ", ".join(bits(m, k) for m in dc) + " never occur in the Johnson sequence, so they are <b>x</b> in every K-map.",
         f"{1 << k} possible codes, only {n} are used."],
        [f"<b>K-map each output</b> with {', '.join(names)} as the variables:" + img(key + "-km", "K-maps") + "".join(DD(f"{o} = {e}") for o, e in eqs.items()),
         "Put a 1 in the cell of each Johnson state where that output bit is 1. Use the x's to make the groups bigger."],
        [f"<b>Check one state.</b> {J[mid]} is count {codes[mid]}: the equations give {oh} = {' '.join(bits(val(J[mid]), nb))}. ✓", "Thirty seconds, and it catches a wrong group."],
        ["<b>Circuit diagram.</b> The ring of D flip-flops on one clock, and one small AND-OR circuit for each output:" + img(key + "-ckt", "circuit diagram"),
         "Label the gate inputs with the flip-flop names instead of drawing long wires. A dashed letter such as A' is that flip-flop's Q' output, so no NOT gates are needed."],
    ]
    return steps, eqs, " · ".join(M(f"{o} = {e}") for o, e in eqs.items())


# ------------------------------------------------------------ static-0 hazard, starting from the K-map (18/19 Q2(b)(ii))
def p_hazard_pos(ms, names, key, out="F"):
    """Minimal product of sums from the 0s of the map, then the extra sum term that removes the static-0 hazard."""
    n = len(names)
    zs = [m for m in range(1 << n) if m not in ms]
    cmin, chf = mincover(n, zs), mincover(n, zs, (), True)
    kmin = {(g[0], g[1]) for g in cmin}
    bridges = [g for g in chf if (g[0], g[1]) not in kmin]
    assert all((g[0], g[1]) in {(h[0], h[1]) for h in chf} for g in cmin)
    st = lambda g: "(" + " + ".join(flip(l) for l in lits(g, names)) + ")"
    gaps = [(m, m ^ (1 << b), names[n - 1 - b]) for m in zs for b in range(n) if (m ^ (1 << b)) in zs and m < (m ^ (1 << b)) and not any(m in g[2] and (m ^ (1 << b)) in g[2] for g in cmin)]
    fig_kmap(key + "-min", names, ms, (), [(g[0], g[1], g[2], st(g)) for g in cmin], title="Groups of 0s")
    pos = "".join(st(g) for g in cmin)
    full = "".join(st(g) for g in list(cmin) + bridges)
    assert minterms(pos, names) == ms and minterms(full, names) == ms
    steps = [
        ["Product of sums comes from the <b>0s</b>. Circle the 0s in the biggest groups. Each group gives one bracket: keep the letters that stay the same and <b>flip</b> each one (0 → plain, 1 → dashed):" + img(key + "-min", "groups of 0s") + DD(out + " = " + pos),
         "A bracket is 0 on its whole group. Grouping 0s gives F', and inverting F' with De Morgan flips every letter and turns each product into a sum."],
    ]
    if gaps:
        fig_kmap(key + "-safe", names, ms, (), [(g[0], g[1], g[2], st(g)) for g in list(cmin) + bridges], title="With the bridging group")
        steps += [
            ["Look for <b>neighbouring 0s that are in different groups</b>:" + ul(f"cells {a} and {b} (only {M(v)} changes)" for a, b, v in gaps),
             "Moving between them, one bracket goes to 1 before the other drops to 0. For a moment every bracket is 1, so the output pulses to 1. That pulse is the static-0 hazard."],
            ["Add a group of 0s that covers each such pair:" + img(key + "-safe", "hazard free") + "".join(f"<p>bridge: {M(st(b))}</p>" for b in bridges),
             "The extra bracket stays 0 across the move and holds the output down. Same cure as static-1, on the 0s instead of the 1s."],
        ]
    else:
        steps.append(["Every pair of neighbouring 0s already shares a group. No static-0 hazard.", "No jump between groups means no hazard. Nothing to add."])
    steps.append(["Answer:" + DD(out + " = " + full), "It is no longer the minimal product of sums. The extra bracket changes nothing in Boolean algebra, but it stops the glitch in real hardware."])
    return steps, full, pos


# ------------------------------------------------------------ asynchronous circuit, two state variables, one input (18/19 Q5(a))
A2ROWS = [0, 1, 3, 2]


def fig_async2(name, tab, title="Transition table"):
    """(a) map for Y1, (b) map for Y2, (c) the transition table with the stable states circled."""
    cw, ch, gap, ox0, oy = 58, 42, 74, 78, 74
    W = ox0 + 3 * (2 * cw) + 2 * (gap + 20) + 30
    s = Svg(W, oy + 4 * ch + 56, title)
    blue = COL["blue"]
    for k, cap in enumerate(["(a) Map for Y₁", "(b) Map for Y₂", "(c) Transition table Y₁Y₂"]):
        ox = ox0 + k * (2 * cw + gap + 20)
        s.line([(ox - 40, oy - 36), (ox, oy)], MUTED, 1.5)
        s.text(ox - 34, oy - 4, "y₁y₂", size=13, weight="bold")
        s.text(ox - 6, oy - 26, "x", size=13, weight="bold")
        for c in (0, 1):
            s.text(ox + c * cw + cw / 2, oy - 10, str(c), size=14, color=MUTED)
        for r, y in enumerate(A2ROWS):
            s.text(ox - 20, oy + r * ch + ch / 2 + 5, bits(y, 2), size=14, color=MUTED)
            for c in (0, 1):
                x0, y0 = ox + c * cw, oy + r * ch
                s.rect(x0, y0, cw, ch, stroke="#8c959f", width=1.5)
                v = tab[(y, c)]
                txt = [str(v >> 1), str(v & 1), bits(v, 2)][k]
                stable = k == 2 and v == y
                if stable:
                    s.add(f'<ellipse cx="{x0 + cw / 2}" cy="{y0 + ch / 2}" rx="20" ry="15" fill="{blue[1]}" stroke="{blue[0]}" stroke-width="2.5"/>')
                s.text(x0 + cw / 2, y0 + ch / 2 + 6, txt, size=18, weight="bold" if (stable or (k < 2 and txt == "1")) else "normal", color=blue[0] if stable else (INK if txt != "0" else MUTED))
        s.rect(ox, oy, 2 * cw, 4 * ch, width=2)
        s.text(ox + cw, oy + 4 * ch + 24, cap, size=13, color=MUTED)
    s.text(W / 2, oy + 4 * ch + 46, "rows = present state y₁y₂ in the order 00, 01, 11, 10 · circle = stable (Y₁Y₂ = y₁y₂)", size=12, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def p_async2z(Y1, Y2, z, key):
    """Transition table (shown as K-maps) and flow table. Returns the steps for part (i), part (ii) and a one-line reading."""
    tab = async2(Y1, Y2)
    fig_async2(key + "-tt", tab)
    L = {0: "a", 1: "b", 3: "c", 2: "d"}
    env = lambda y, x: {"x": x, "y1": y >> 1, "y2": y & 1}
    zt = {(y, x): ev(z, env(y, x)) for y in range(4) for x in (0, 1)} if z else None
    e1, e2 = ev(Y1, env(1, 0)), ev(Y2, env(1, 0))
    assert (e1 << 1) | e2 == tab[(1, 0)]
    rows = []
    for y in A2ROWS:
        r = [f"<b>{L[y]}</b>"]
        for x in (0, 1):
            c = L[tab[(y, x)]]
            if tab[(y, x)] == y:
                c = f'<span class="stable">{c}</span>'
            r.append(c + (f" , {zt[(y, x)]}" if z else ""))
        rows.append(r)
    stable = [(y, x) for x in (0, 1) for y in A2ROWS if tab[(y, x)] == y]
    s1 = [
        ["Two feedback loops → two state variables. The wires coming back in are the <b>present state</b> y<sub>1</sub>y<sub>2</sub>. The gate outputs are the <b>next state</b> Y<sub>1</sub>Y<sub>2</sub>:" + DD("Y1 = " + Y1) + DD("Y2 = " + Y2),
         "Small y = secondary variable (present state). Capital Y = excitation variable (next state). The circuit is stable when they are equal."],
        ["Plot each Y on its own map. Rows are y<sub>1</sub>y<sub>2</sub> in K-map order <b>00, 01, 11, 10</b>. Columns are x = 0 and x = 1. Maps (a) and (b):" + img(key + "-tt", "maps and transition table"),
         f"Put the row's y<sub>1</sub>, y<sub>2</sub> and the column's x into the equation. Example, row 01, x = 0: Y<sub>1</sub> = {e1}, Y<sub>2</sub> = {e2}."],
        ["Combine the two maps into one: each cell now holds the pair Y<sub>1</sub>Y<sub>2</sub>. That is the <b>transition table</b>, map (c). <b>Circle</b> every cell whose entry equals its own row label: " + ", ".join(f"{bits(y, 2)} under x = {x}" for y, x in stable) + ".",
         "Circled = stable: the next state is the present state, so nothing changes. The table is already in K-map order, so this is the K-map the question asks for."],
    ]
    s2 = [
        ["Give each state a letter: a = 00, b = 01, c = 11, d = 10. Rewrite the transition table with letters" + (f", and add the output {M('z = ' + z)} to every cell" if z else "") + ":"
         + table(["Present state", "x = 0", "x = 1"], rows, "tt flow"),
         "A flow table is the transition table with letters instead of binary codes. Circled letter = stable." + (" z is worked out from the column's x and the <b>row's</b> present state." if z else "")],
    ]
    read = []
    for x in (0, 1):
        ends = {}
        for y in A2ROWS:
            path, ok = settle(tab, y, x)
            ends[y] = L[path[-1]] if ok else None
        st_ = sorted({v for v in ends.values() if v})
        bad = [L[y] for y in A2ROWS if ends[y] is None]
        read.append(f"x = {x}: " + ("settles in " + " or ".join(st_) if st_ else "") + (((", but " if st_ else "") + " and ".join(bad) + " keep sending the circuit to each other, so it never settles from there") if bad else ""))
    s2.append(["Not asked, but read your table: " + ". ".join(read) + ".", "For a fixed x the circuit moves up and down one column until it lands on a circle. A column path with no circle means it oscillates."])
    return s1, s2, tab


# ------------------------------------------------------------ figures for the combinational and memory questions
def _bub(s, x, y, r=4.5):
    s.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="2"/>')


def fig_e18q1(name):
    """18/19 Q1, Fig. 1, redrawn with the same wiring as the paper: shared input wires with dots."""
    s = Svg(660, 330, "Fig. 1")
    yA, yB, yD, yC = 36, 62, 88, 140
    for nm, y in (("A", yA), ("B", yB), ("D", yD), ("C", yC)):
        s.text(34, y + 5, nm, size=16, weight="bold")
    # A through an inverter, then on to the OR gate; the same wire drops to the middle AND
    n1 = Gate(s, "NOT", 110, yA - 12, 1, h=24)
    s.line([(46, yA), n1.ins[0]])
    g1 = Gate(s, "OR", 250, 30, 3, h=64)
    s.line([n1.out, (200, yA), (200, g1.ins[0][1]), g1.ins[0]])
    s.dot(200, yA)
    s.line([(46, yB), (g1.ins[1][0], yB)])
    s.line([(46, yD), (230, yD), (230, g1.ins[2][1]), g1.ins[2]])
    g2 = Gate(s, "AND", 370, 86, 2, h=64)   # (A' + B + D) C
    s.line([g1.out, (336, g1.out[1]), (336, g2.ins[0][1]), g2.ins[0]])
    s.line([(46, yC), (350, yC), (350, g2.ins[1][1]), g2.ins[1]])
    g3 = Gate(s, "AND", 370, 172, 3, h=66)  # A' B C
    s.line([(200, yA), (200, g3.ins[0][1]), g3.ins[0]])
    xb, xc = 90, 150
    s.dot(xb, yB)
    s.line([(xb, yB), (xb, g3.ins[1][1]), g3.ins[1]])
    s.dot(xc, yC)
    s.line([(xc, yC), (xc, g3.ins[2][1]), g3.ins[2]])
    g4 = Gate(s, "AND", 370, 254, 2, h=60)  # B C'
    s.dot(xb, g3.ins[1][1])
    s.line([(xb, g3.ins[1][1]), (xb, g4.ins[0][1]), g4.ins[0]])
    n2 = Gate(s, "NOT", 190, g4.ins[1][1] - 12, 1, h=24)
    s.dot(xc, g3.ins[2][1])
    s.line([(xc, g3.ins[2][1]), (xc, g4.ins[1][1]), n2.ins[0]])
    s.line([n2.out, g4.ins[1]])
    g5 = Gate(s, "OR", 520, 172, 3, h=66)
    s.line([g2.out, (470, g2.out[1]), (470, g5.ins[0][1]), g5.ins[0]])
    s.line([g3.out, g5.ins[1]])
    s.line([g4.out, (470, g4.out[1]), (470, g5.ins[2][1]), g5.ins[2]])
    s.line([g5.out, (g5.out[0] + 40, g5.out[1])])
    s.text(g5.out[0] + 48, g5.out[1] + 5, "F", size=16, anchor="start", weight="bold")
    s.text(330, 322, "Fig. 1", size=13, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def fig_dec24(name, names, rows, gate, out="F", high=False):
    """Two 2-to-4 active-low decoders with active-low enables make a 3-to-8 decoder; one gate collects the outputs.
    rows: the decoder outputs used. gate: "NAND" (the rows where F = 1) or "AND" (the rows where F = 0)."""
    x, y, z = names
    bw, bh, bx = 150, 150, 170
    H = 2 * bh + 70 + 30
    gh = max(50, 22 * len(rows) + 10)
    xg = bx + bw + 150
    s = Svg(xg + 56 + 90, H, "Two 2-to-4 active-" + ("high" if high else "low") + " decoders")
    tag = "m" if high else "M"
    pins = {}
    for d in (0, 1):
        by = 24 + d * (bh + 40)
        s.rect(bx, by, bw, bh, fill="#f6f8fa", rx=6)
        s.text(bx + bw / 2, by + 20, "2-to-4 decoder", size=13, weight="bold")
        s.text(bx + bw / 2, by + bh - 8, f"rows {4 * d} to {4 * d + 3}", size=12, color=MUTED)
        for k, (pn, sig) in enumerate((("S₁", y), ("S₀", z))):
            py = by + 46 + k * 28
            s.line([(bx - 34, py), (bx, py)])
            s.text(bx + 7, py + 5, pn, size=13, anchor="start")
            s.text(bx - 40, py + 5, sig, size=15, anchor="end", weight="bold")
        py = by + 46 + 2 * 28 + 6
        if not high:
            _bub(s, bx - 4.5, py)
        s.line([(bx - 34, py), (bx - (0 if high else 9), py)])
        s.text(bx + 7, py + 5, "EN", size=13, anchor="start")
        if d == (1 if high else 0):
            s.text(bx - 40, py + 5, x, size=15, anchor="end", weight="bold")
        else:
            g = Gate(s, "NOT", bx - 34 - 43, py - 11, 1, h=22)
            s.line([(g.x - 22, py), g.ins[0]])
            s.text(g.x - 28, py + 5, x, size=15, anchor="end", weight="bold")
        for k in range(4):
            py = by + 40 + k * 26
            r = 4 * d + k
            if not high:
                _bub(s, bx + bw + 4.5, py)
            s.line([(bx + bw + (0 if high else 9), py), (bx + bw + 40, py)])
            s.text(bx + bw - 7, py + 5, str(k), size=13, anchor="end")
            s.text(bx + bw + 46, py + 5, uni(f"{tag}{r}"), size=14, anchor="start", weight="bold" if r in rows else "normal", color=INK if r in rows else MUTED)
            pins[r] = (bx + bw + 40, py)
    gy = H / 2 - gh / 2 - 12
    g = Gate(s, gate, xg, gy, len(rows), h=gh)
    for p, r in zip(g.ins, rows):
        s.line([(p[0] - 26, p[1]), p])
        s.text(p[0] - 32, p[1] + 5, uni(f"{tag}{r}"), size=15, anchor="end", weight="bold")
    s.line([g.out, (g.out[0] + 28, g.out[1])])
    s.text(g.out[0] + 34, g.out[1] + 5, out, size=16, anchor="start", weight="bold")
    s.text((xg + 146) / 2, H - 8, "no bubbles = active high · output m i is 1 only on row i · same name = same wire" if high
           else "bubble = active low · output M i is 0 only on row i · same name = same wire", size=12, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def fig_rom(name, names, outs, title=None):
    """ROM as on the slides: a decoder, one word line per address, one OR gate per output, × where a 1 is stored."""
    n = len(names)
    N = 1 << n
    cols = list(outs)
    bx, by, bw, rh, cw = 70, 24, 120, 30, 62
    bh = N * rh + 20
    x0 = bx + bw + 60
    W = x0 + len(cols) * cw + 40
    H = by + bh + 142
    s = Svg(W, H, title or f"{N} × {len(cols)} ROM")
    s.rect(bx, by, bw, bh, fill="#f6f8fa", rx=6)
    s.text(bx + bw / 2, by + bh / 2 - 4, f"{n}-to-{N}", size=14, weight="bold")
    s.text(bx + bw / 2, by + bh / 2 + 14, "decoder", size=14, weight="bold")
    for i, nm in enumerate(names):
        py = by + bh * (i + 1) / (n + 1)
        s.line([(bx - 26, py), (bx, py)])
        s.text(bx - 32, py + 5, nm, size=15, anchor="end", weight="bold")
    xs = [x0 + c * cw + cw / 2 for c in range(len(cols))]
    yb = by + bh + 26
    for r in range(N):
        py = by + 10 + r * rh + rh / 2
        s.line([(bx + bw, py), (xs[-1] + 26, py)], "#8c959f", 1.5)
        s.text(bx + bw - 7, py + 5, str(r), size=13, anchor="end")
        for c, k in enumerate(cols):
            if r in outs[k]:
                x = xs[c]
                s.line([(x - 6, py - 6), (x + 6, py + 6)], COL["red"][0], 2.5)
                s.line([(x - 6, py + 6), (x + 6, py - 6)], COL["red"][0], 2.5)
    for c, k in enumerate(cols):
        x = xs[c]
        s.line([(x, by + 14), (x, yb)], "#8c959f", 1.5)
        s.add(f'<path d="M{x-17},{yb} Q{x},{yb+12} {x+17},{yb} Q{x+17},{yb+30} {x},{yb+46} Q{x-17},{yb+30} {x-17},{yb} Z" fill="#fff" stroke="{INK}" stroke-width="2"/>')
        s.line([(x, yb + 46), (x, yb + 62)])
        s.text(x, yb + 80, k, size=16, weight="bold")
    s.text(W / 2, H - 6, "× = connected (a stored 1) · each output is the OR of the word lines marked ×", size=12, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def fig_memcells(name):
    """One SRAM cell and one DRAM cell, as the slides model them."""
    s = Svg(640, 230, "Static and dynamic memory cells")
    # SRAM: a latch
    s.text(150, 24, "Static RAM cell", size=15, weight="bold")
    s.rect(90, 70, 120, 70, fill="#f6f8fa", rx=6)
    s.text(150, 100, "latch", size=15, weight="bold")
    s.text(150, 120, "6 transistors", size=13, color=MUTED)
    s.line([(40, 105), (90, 105)]); s.text(34, 110, "Input", size=13, anchor="end")
    s.line([(210, 105), (262, 105)]); s.text(268, 110, "Output", size=13, anchor="start")
    s.line([(150, 44), (150, 70)]); s.text(150, 40, "Select", size=13)
    s.text(150, 172, "bit = the state of the latch", size=13, color=MUTED)
    s.text(150, 192, "stays as long as the power is on", size=13, color=MUTED)
    # DRAM: a switch and a capacitor
    ox = 400
    s.text(ox + 90, 24, "Dynamic RAM cell", size=15, weight="bold")
    s.line([(ox, 105), (ox + 50, 105)]); s.text(ox - 6, 110, "Input", size=13, anchor="end")
    s.dot(ox + 50, 105); s.dot(ox + 96, 105)
    s.line([(ox + 50, 105), (ox + 92, 86)])  # the switch (MOS transistor), drawn open
    s.line([(ox + 72, 44), (ox + 72, 90)], MUTED, 1.5, dash="4 3"); s.text(ox + 72, 40, "Select", size=13)
    s.line([(ox + 96, 105), (ox + 190, 105)]); s.text(ox + 196, 110, "Output", size=13, anchor="start")
    s.dot(ox + 140, 105)
    s.line([(ox + 140, 105), (ox + 140, 132)])
    s.line([(ox + 124, 132), (ox + 156, 132)], width=2.5); s.line([(ox + 124, 142), (ox + 156, 142)], width=2.5)
    s.line([(ox + 140, 142), (ox + 140, 160)])
    for k, w in enumerate((16, 10, 4)):
        s.line([(ox + 140 - w, 160 + 5 * k), (ox + 140 + w, 160 + 5 * k)])
    s.text(ox + 166, 141, "C", size=14, anchor="start", weight="bold")
    s.text(ox + 90, 196, "bit = charge on the capacitor", size=13, color=MUTED)
    s.text(ox + 90, 216, "it leaks away, so it must be refreshed", size=13, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def _tg(s, x, y, label, pctl, nctl, w=64, h=50):
    """Transmission-gate box: P control on top (bubble), N control underneath. Returns (in, out) points."""
    s.rect(x, y, w, h, fill="#f6f8fa", rx=5)
    s.text(x + w / 2, y + h / 2 + 5, label, size=14, weight="bold")
    _bub(s, x + w / 2, y - 4.5)
    s.line([(x + w / 2, y - 9), (x + w / 2, y - 26)])
    s.text(x + w / 2, y - 31, pctl, size=15, weight="bold")
    s.line([(x + w / 2, y + h), (x + w / 2, y + h + 18)])
    s.text(x + w / 2, y + h + 34, nctl, size=15, weight="bold")
    return (x, y + h / 2), (x + w, y + h / 2)


def fig_tg(name):
    """(a) the two transistors in parallel, (b) the symbol."""
    s = Svg(640, 244, "Transmission gate")
    # (a) NMOS on top (control N), PMOS underneath (control P, bubble)
    xl, xr, yt, ybm, ym = 90, 250, 80, 140, 110
    s.line([(40, ym), (xl, ym)]); s.text(34, ym + 5, "X", size=16, anchor="end", weight="bold")
    s.line([(xr, ym), (300, ym)]); s.text(306, ym + 5, "Y", size=16, anchor="start", weight="bold")
    s.dot(xl, ym); s.dot(xr, ym)
    for yy in (yt, ybm):
        s.line([(xl, ym), (xl, yy), (140, yy)]); s.line([(200, yy), (xr, yy), (xr, ym)])
        s.line([(140, yy), (200, yy)], width=3)
    s.line([(140, yt - 9), (200, yt - 9)], width=2.5); s.line([(170, yt - 9), (170, yt - 36)]); s.text(170, yt - 42, "N", size=16, weight="bold")
    s.line([(140, ybm + 9), (200, ybm + 9)], width=2.5); _bub(s, 170, ybm + 13.5); s.line([(170, ybm + 18), (170, ybm + 44)]); s.text(170, ybm + 62, "P", size=16, weight="bold")
    s.text(214, yt - 12, "NMOS", size=12, anchor="start", color=MUTED); s.text(214, ybm + 24, "PMOS", size=12, anchor="start", color=MUTED)
    s.text(170, 236, "(a) NMOS and PMOS in parallel", size=13, color=MUTED)
    # (b) symbol
    a, b = _tg(s, 450, 85, "TG", "P", "N")
    s.line([(400, a[1]), a]); s.text(394, a[1] + 5, "X", size=16, anchor="end", weight="bold")
    s.line([b, (564, b[1])]); s.text(570, b[1] + 5, "Y", size=16, anchor="start", weight="bold")
    s.text(482, 236, "(b) symbol · bubble = the PMOS control", size=13, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


def fig_tgxor(name, top="B", bottom="B'", out="Y", title="XOR from two transmission gates and two inverters"):
    """TG1 is closed when A = 0 and passes `top`. TG2 is closed when A = 1 and passes `bottom`."""
    s = Svg(600, 330, title)
    # the two inverters
    g = Gate(s, "NOT", 70, 26, 1, h=24); s.line([(44, 38), g.ins[0]]); s.text(38, 43, "A", size=16, anchor="end", weight="bold")
    s.line([g.out, (g.out[0] + 22, 38)]); s.text(g.out[0] + 28, 43, "A'", size=16, anchor="start", weight="bold")
    g = Gate(s, "NOT", 70, 66, 1, h=24); s.line([(44, 78), g.ins[0]]); s.text(38, 83, "B", size=16, anchor="end", weight="bold")
    s.line([g.out, (g.out[0] + 22, 78)]); s.text(g.out[0] + 28, 83, "B'", size=16, anchor="start", weight="bold")
    s.text(96, 118, "two inverters", size=12, color=MUTED)
    a1, b1 = _tg(s, 330, 70, "TG1", "A", "A'")
    a2, b2 = _tg(s, 330, 210, "TG2", "A'", "A")
    s.line([(270, a1[1]), a1]); s.text(264, a1[1] + 5, top, size=16, anchor="end", weight="bold")
    s.line([(270, a2[1]), a2]); s.text(264, a2[1] + 5, bottom, size=16, anchor="end", weight="bold")
    xo = 470
    s.line([b1, (xo, b1[1]), (xo, b2[1]), b2]); ymid = (b1[1] + b2[1]) / 2
    s.dot(xo, ymid); s.line([(xo, ymid), (xo + 50, ymid)]); s.text(xo + 56, ymid + 5, out, size=16, anchor="start", weight="bold")
    s.text(300, 322, "bubble = PMOS control · a gate is closed when its bubble input is 0 · same name = same wire", size=12, color=MUTED)
    s.save(os.path.join(FIG, name + ".svg"))
    return name


# ------------------------------------------------------------ a function on two 2-to-4 active-low decoders (18/19 Q2(a), 19/20 Q2(a))
def p_dec24(names, expr, key, out="F", gate=None, high=False):
    x, y, z = names
    ms = minterms(expr, names)
    zs = [m for m in range(8) if m not in ms]
    if high:
        return p_dec24h(names, expr, key, out)
    gate = gate or ("NAND" if len(ms) < len(zs) else "AND")
    use = ms if gate == "NAND" else zs
    for m in range(8):  # simulate the two decoders and the gate on every row
        en = [(m >> 2) == 0, (m >> 2) == 1]  # active-low enables: x and x'
        M = [0 if (en[i >> 2] and (m & 3) == (i & 3)) else 1 for i in range(8)]
        f = (1 - min(M[r] for r in use)) if gate == "NAND" else min(M[r] for r in use)
        assert f == int(m in ms), (expr, m)
    fig_dec24(key + "-dec", names, use, gate, out)
    rows = [list(bits(m, 3)) + [f"<b>{int(m in ms)}</b>"] for m in range(8)]
    lst = lambda v: ", ".join(map(str, v))
    Ml = lambda v: " \\cdot ".join(f"M_{{{r}}}" for r in v)
    m1 = ms[0]
    if gate == "NAND":
        collect = [f"Collect the outputs. F is 1 on rows {lst(ms)}:" + "$$" + out + " = " + " + ".join(f"m_{{{r}}}" for r in ms) + " = \\big(" + Ml(ms) + "\\big)'$$"
                   + f"So one <b>NAND gate</b> fed by decoder outputs {lst(ms)}.",
                   f"De Morgan: an OR of minterms is a NAND of the inverted minterms, and the inverted minterms are exactly what an active-low decoder gives you. The slides' way also works: an AND gate over the rows where F = 0 ({lst(zs)}), but that needs {len(zs)} inputs instead of {len(ms)}."]
    else:
        collect = [f"Collect the outputs. F is 0 on rows {lst(zs)}:" + "$$" + out + " = " + pi(zs) + " = " + Ml(zs) + "$$"
                   + f"So one <b>AND gate</b> fed by decoder outputs {lst(zs)}.",
                   f"Slide 12: an active-low decoder gives maxterms, and a product of maxterms needs an AND gate. A NAND gate over the rows where F = 1 ({lst(ms)}) works too, by De Morgan."]
    steps = [
        [f"<b>Truth table</b> ({x}, {y}, {z} → 8 rows):" + table(list(names) + [out], rows) + "$$" + out + f"({x}, {y}, {z}) = " + sigma(ms) + " = " + pi(zs) + "$$",
         "A decoder question never needs a K-map. It needs the list of row numbers."],
        [f"<b>Make a 3-to-8 decoder from two 2-to-4 decoders.</b> A 2-to-4 decoder has only two inputs, and F has three variables. Put <b>{y} and {z}</b> on S<sub>1</sub>S<sub>0</sub> of <b>both</b> decoders. Use <b>{x}</b> on the enable inputs to switch on one decoder at a time:"
         + ul([f"decoder 1: EN = {x}. The enable is active low, so it is on when {x} = 0 → rows 0 to 3", f"decoder 2: EN = {x}' (one NOT gate). It is on when {x} = 1 → rows 4 to 7"]),
         "Lecture 9, slide 9: when the top variable is 0 the first decoder makes outputs 0 to 3, when it is 1 the second makes outputs 4 to 7. A disabled active-low decoder has all its outputs at 1."],
        ["<b>Active low</b> means the selected output goes to <b>0</b> and every other output stays at 1. So output i is 0 only on row i. That is <b>maxterm M<sub>i</sub></b>, the inverse of minterm m<sub>i</sub>.",
         "Slides 10 and 11: active-high decoders generate minterms, active-low decoders generate maxterms."],
        collect,
        ["<b>Logic diagram:</b>" + img(key + "-dec", "two 2-to-4 decoders") + f"<p>External gates: one NOT (for the second enable) and one {gate}.</p>",
         "Label the gate inputs with the decoder output names instead of drawing long wires."],
        [f"<b>Check one row.</b> {x}{y}{z} = {bits(m1, 3)} (row {m1}): decoder {1 + (m1 >> 2)} is enabled and its output {m1 & 3} goes to 0, so M<sub>{m1}</sub> = 0. "
         + (f"A 0 into the NAND gate gives {out} = 1 ✓." if gate == "NAND" else f"M<sub>{m1}</sub> is not connected to the AND gate, and all the connected outputs are 1, so {out} = 1 ✓."),
         "One row with F = 1 is enough to catch a swapped enable or the wrong gate."],
    ]
    return steps, f"{gate} of decoder outputs {lst(use)} · {y}, {z} on the selects of both decoders · EN = {x} and {x}'"


def p_dec24h(names, expr, key, out="F"):
    """Two 2-to-4 ACTIVE-HIGH decoders (active-high enables) and one OR gate over the rows where F = 1."""
    x, y, z = names
    ms = minterms(expr, names)
    for m in range(8):  # simulate: decoder 1 on when x = 0 (EN = x'), decoder 2 on when x = 1 (EN = x)
        en = [(m >> 2) == 0, (m >> 2) == 1]
        mm = [1 if (en[i >> 2] and (m & 3) == (i & 3)) else 0 for i in range(8)]
        assert max(mm[r] for r in ms) == int(m in ms), (expr, m)
    fig_dec24(key + "-dec", names, ms, "OR", out, high=True)
    lst = lambda v: ", ".join(map(str, v))
    rows = [list(bits(m, 3)) + [f"<b>{int(m in ms)}</b>"] for m in range(8)]
    m1 = ms[-1]
    steps = [
        [f"<b>Rows where {out} = 1</b> ({x}, {y}, {z} → 8 rows):" + table(list(names) + [out], rows) + "$$" + out + f"({x}, {y}, {z}) = " + sigma(ms) + "$$",
         "Same first step as the active-low question: you only need the row numbers."],
        [f"<b>Two 2-to-4 decoders make a 3-to-8.</b> <b>{y} and {z}</b> on S<sub>1</sub>S<sub>0</sub> of <b>both</b>. {x} picks the decoder through the enables, which are now <b>active high</b> (on when EN = 1):"
         + ul([f"decoder 1: EN = {x}' (one NOT gate). On when {x} = 0 → rows 0 to 3", f"decoder 2: EN = {x}. On when {x} = 1 → rows 4 to 7"]),
         "The NOT gate moves to the first decoder, because an active-high enable needs a 1 to switch on."],
        ["<b>Active high</b>: the selected output goes to <b>1</b>, every other output stays at 0. So output i is <b>minterm m<sub>i</sub></b>.",
         "Lecture 9: active-high decoders generate minterms."],
        [f"<b>One OR gate</b> fed by decoder outputs {lst(ms)}:" + "$$" + out + " = " + " + ".join(f"m_{{{r}}}" for r in ms) + "$$",
         f"{out} must be 1 when any of those lines is 1. That is exactly an OR gate."],
        ["<b>Logic diagram:</b>" + img(key + "-dec", "two 2-to-4 active-high decoders") + "<p>External gates: one NOT (for the first enable) and one OR.</p>",
         "No bubbles anywhere: that is how you can tell an active-high decoder on the diagram."],
        [f"<b>Check one row.</b> {x}{y}{z} = {bits(m1, 3)} (row {m1}): decoder {1 + (m1 >> 2)} is on and its output {m1 & 3} goes to 1. A 1 into the OR gate gives {out} = 1 ✓.",
         "One row with F = 1 catches a swapped enable."],
    ]
    return steps, f"OR of decoder outputs {lst(ms)} · {y}, {z} on the selects of both decoders · EN = {x}' and {x}"


# ------------------------------------------------------------ functions on a ROM (19/20 Q4(b), Lecture 22 slides 3 to 5)
def p_rom(names, funcs, key, ask):
    """funcs: [(name, "S" or "P", row list)]. ask: the addresses whose contents the question wants."""
    n = len(names)
    N = 1 << n
    outs = {}
    conv = []
    for nm, kind, lst_ in funcs:
        outs[nm] = sorted(lst_) if kind == "S" else [m for m in range(N) if m not in lst_]
        if kind == "P":
            conv.append("$" + nm + " = " + pi(sorted(lst_)) + " = " + sigma(outs[nm]) + "$")
    word = lambda m: "".join(str(int(m in outs[k])) for k in outs)
    fig_rom(key + "-rom", names, outs)
    rows = [[m, " ".join(bits(m, n))] + [f"<b>{c}</b>" if c == "1" else c for c in word(m)] for m in range(N)]
    v = ", ".join(names)
    steps = [
        [f"<b>What a {N} × {len(outs)} ROM is.</b> {N} words of {len(outs)} bits: <b>{n} address inputs</b> and <b>{len(outs)} data outputs</b>. Inside: a {n}-to-{N} decoder (one word line per address) and {len(outs)} OR gates (one per output). "
         f"Put {v} on the address inputs. Each function is one output column.", "A ROM is a truth table in hardware: the address is the input combination, the stored word is the outputs for that row."],
        ["<b>Write every function as a list of minterms.</b> " + ("A product of maxterms lists the rows that are 0, so its minterms are all the other rows:" + ul(conv) if conv else "They are already sums of minterms."),
         "The decoder makes minterms, so the ROM needs the rows where each output is 1."],
        ["<b>ROM truth table = the memory contents.</b> One row per address. Put a 1 under each function that has that row in its list:" + table(["Address", " ".join(names)] + list(outs), rows),
         "Fill one column at a time. Each row, read across, is the word stored at that address."],
        ["<b>Program it.</b> Each 1 in the table is a connection between that word line and that output's OR gate:" + img(key + "-rom", "ROM connections"),
         "Lecture 21: a connected cross point (fuse left intact) stores a 1, a blown fuse stores a 0."],
        ["<b>Contents asked for.</b> " + " · ".join(f"address {a} ({bits(a, n)}): <b>{word(a)}</b>" for a in ask) + f" (in the order {''.join(outs)}).", "Read the row of the table for that address."],
    ]
    return steps, outs, " · ".join(f"address {a}: {word(a)}" for a in ask)
