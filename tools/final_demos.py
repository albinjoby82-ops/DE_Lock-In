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
