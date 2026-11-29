"""Interactive demos at the top of each topic's notes ("Try it" boxes).

The demos themselves are JavaScript in tools/demos/*.js (joined into docs/final/demos.js by
build_final.py). This file only says which demo goes in which topic, with one plain sentence
before it. Import it after the study path has been built.
"""
import html, json
from final_site import PATH


def slot(name, **cfg):
    c = f' data-cfg="{html.escape(json.dumps(cfg))}"' if cfg else ""
    return f'<div class="demo-slot" data-demo="{name}"{c}></div>'


def lead(text):
    return f'<p class="dlead">{text}</p>'


def first(id, *parts, then="Now the notes."):
    """Put the parts (lead sentences and demo slots) at the top of topic `id`'s notes."""
    t = next(t for p in PATH for t in p["topics"] if t["id"] == id)
    t["learn"] = "".join(parts) + f'<p class="dnext">{then}</p>' + t["learn"]


# ------------------------------------------------------------------ 2 · combinational
first("c5",
      lead("A multiplexer is a <b>switch</b>. The select lines make a number. That number picks <b>one input</b> and copies it to Y."),
      slot("mux4"),
      lead("To <b>implement</b> a function you choose what goes on each input. Read the truth table <b>two rows at a time</b>."),
      slot("muxF"))
first("c6",
      lead("A decoder turns a binary number into <b>one lit line</b>. Every other line stays 0."),
      slot("decoder"))

# ------------------------------------------------------------------ 3 · latches and flip-flops
first("f1",
      lead("A latch is a circuit that <b>remembers one bit</b>. It is two NOR gates, each one feeding the other."),
      slot("srlatch"))
first("f2",
      lead("A latch is open the <b>whole time</b> the clock is 1. A flip-flop looks at D only at the <b>clock edge</b>."),
      slot("dlatchff"))
first("f3",
      lead("A flip-flop holds one bit, Q. It changes <b>only when the clock edge arrives</b>. The inputs decide what happens at that edge."),
      slot("ffplay"))
first("f4",
      lead("Design questions run backwards. You know the change in Q you <b>want</b>. You need the inputs that cause it."),
      slot("excite"))

# ------------------------------------------------------------------ 4 · clocked circuits
first("s1",
      lead("Analysis means <b>playing the circuit by hand</b>. For each state and input: work out the equations, then clock."),
      slot("analyse", m="an2"))
first("s2",
      lead("A sequence detector walks from state to state as the bits arrive. Each state <b>remembers how much of the pattern it has so far</b>."),
      slot("fsm", m="mealy1001"))
first("s3",
      lead("Step 3 is where the marks are: turn each <b>state-table row</b> into flip-flop inputs."),
      slot("excrow", m="det"))
first("s4",
      lead("Moore: the output belongs to the <b>state</b>, not the arrow. So it needs one more state that means “found it”."),
      slot("fsm", m="moore1001"))
first("s5",
      lead("The diagram, the table and the equations are <b>the same machine</b>. Watch all three move together."),
      slot("analyse", m="ones3"))

# ------------------------------------------------------------------ 5 · counters
first("k1",
      lead("A synchronous counter is a state table with <b>no input</b>: the next state is just the next number. First turn each row into J and K."),
      slot("excrow", m="cnt"),
      lead("Here is the finished circuit. Every J and K is worked out from the state <b>now</b>, then all three flip-flops clock together."),
      slot("counter"))
first("k2",
      lead("A ripple counter is a <b>chain of toggling flip-flops</b>. Only the first one gets the clock. Each one clocks the next."),
      slot("ripple"))
first("k3",
      lead("A BCD counter counts <b>0 to 9</b>, then starts again. It is a ripple counter with two flip-flops held back."),
      slot("bcd"))

# ------------------------------------------------------------------ 6 · registers
first("r1",
      lead("A register is a row of flip-flops that stores <b>one word</b>. Load decides when new data gets in."),
      slot("regload"))
first("r2",
      lead("Chain the flip-flops and <b>every clock edge moves every bit one place</b>."),
      slot("shiftreg"))
first("r3",
      lead("A serial adder does <b>long addition</b>: one column per clock, right-hand column first, with one flip-flop to hold the carry."),
      slot("serialadd"))
first("r4",
      lead("One register, four jobs. Two select lines choose what <b>every</b> flip-flop loads on the next edge."),
      slot("universal"))
first("r5",
      lead("Join a shift register into a circle and it becomes a counter. Feed back E for a <b>ring</b>, or E' for a <b>Johnson</b> counter."),
      slot("ringjohnson"))

# ------------------------------------------------------------------ 7 · asynchronous logic
first("y1",
      lead("No clock here. The circuit keeps moving <b>by itself</b> until what comes out of the loop (Y) equals what goes back in (y)."),
      slot("asyncwalk", m="osc"))
first("y2",
      lead("Two feedback loops → two state bits → <b>four rows</b>. You read the table the same way."),
      slot("asyncwalk", m="two"))
first("y3",
      lead("A flow table is a transition table with <b>letters instead of bits</b>. Give the letters bits and it becomes a K-map."),
      slot("asyncwalk", m="flow"))
first("y4",
      lead("A race: the table asks for <b>two</b> state bits to change, but one of them always gets there first."),
      slot("race"))
first("y5",
      lead("A hazard is a <b>short wrong blip</b> on an output. It happens because one path through the gates is slower than another."),
      slot("hazard"))

# ------------------------------------------------------------------ 8 · memory, programmable logic, transistors
first("m1",
      lead("Memory is a grid of stored bits. The address picks <b>one row</b>: one word."),
      slot("ram"))
first("m2",
      lead("A ROM is a decoder plus OR gates. Where a word line is <b>linked</b> to an output, that bit is a 1."),
      slot("rom"))
first("m3",
      lead("PROM, PAL and PLA are the same picture. The only difference is <b>which array you may program</b>."),
      slot("pla"))
first("m4",
      lead("A transistor is a switch. NMOS closes on a <b>1</b>. PMOS closes on a <b>0</b>. A CMOS gate uses both."),
      slot("cmos"))
