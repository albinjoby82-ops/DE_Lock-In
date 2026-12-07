/* Albin's "notes as we go". One entry per topic; each item is a line of HTML (KaTeX: $...$ or $$...$$). */
window.MYNOTES = [
  {topic: 'NAND-NAND (group the 1s)', items: [
    'K-map: group the <b>1s</b> → F as a sum of products $$F = AB + CD$$',
    'Every AND → NAND, the OR → NAND $$F = \\big((AB)\'\\cdot(CD)\'\\big)\'$$',
    'Lone letter (e.g. $E$) → feed in $E\'$ to the last NAND'
  ]},
  {topic: 'Lone-letter rule (NAND-NAND and NOR-NOR)', items: [
    '<b>The gates all stay NAND (or NOR).</b> The only thing you invert is a term that is <b>just one letter</b>.',
    'Terms with 2+ letters get a first gate, which adds a flip, and the last gate flips it back.',
    'A lone letter has <b>no first gate</b>, so add the flip yourself: feed in $E\'$, not $E$.',
    'Example: $F = AB + E$ $$\\big((AB)\'\\cdot E\'\\big)\' = AB + E \\quad\\checkmark$$',
    'Feed in $E$ by mistake → you get $AB + E\'$ ✗'
  ]},
  {topic: 'NOR-NOR (group the 0s)', items: [
    'K-map: group the <b>0s</b> → gives $F\'$ $$F\' = A\'B\' + AC\'$$',
    'De Morgan (flip every letter, swap + and ·) → product of sums $$F = (A+B)(A\'+C)$$',
    'Every OR → NOR, the AND → NOR $$F = \\big((A+B)\' + (A\'+C)\'\\big)\'$$',
    'Lone letter → feed in its inverse to the last NOR'
  ]},
  {topic: 'Mux: implement F (read the pairs)', items: [
    '<mark>$x, y$ → selects. $z$ is left over. Read F in pairs.</mark> Example $F = \\Sigma m(1,2,6,7)$:'
    + '<table class="tt small"><thead><tr><th>xy</th><th>Input</th><th>z = 0</th><th>z = 1</th><th>Connect</th></tr></thead><tbody>'
    + '<tr><td>00</td><td>$I_0$</td><td>$m_0 = 0$</td><td>$m_1 = 1$</td><td><b>z</b></td></tr>'
    + '<tr><td>01</td><td>$I_1$</td><td>$m_2 = 1$</td><td>$m_3 = 0$</td><td><b>z\'</b></td></tr>'
    + '<tr><td>10</td><td>$I_2$</td><td>$m_4 = 0$</td><td>$m_5 = 0$</td><td><b>0</b></td></tr>'
    + '<tr><td>11</td><td>$I_3$</td><td>$m_6 = 1$</td><td>$m_7 = 1$</td><td><b>1</b></td></tr></tbody></table>'
    + '<table class="tt small" style="margin-top:10px"><thead><tr><th>F pair</th><th>Connect</th></tr></thead><tbody>'
    + '<tr><td>0, 0</td><td><b>0</b></td></tr><tr><td>1, 1</td><td><b>1</b></td></tr>'
    + '<tr><td>0, 1</td><td><b>z</b></td></tr><tr><td>1, 0</td><td><b>z\'</b></td></tr></tbody></table>',
    '<mark class="red"><b>Mux table rows go in normal binary order: 00, 01, 10, 11.</b> Not Gray code like a K-map (00, 01, 11, 10).</mark> The row number is the input number: $xy = 10$ → $I_2$, $xy = 11$ → $I_3$.'
  ]},
  {topic: 'Decoders: a function on 2-to-4 decoders', items: [
    '<b>Decoder:</b> the input number picks <b>one lit line</b>. <b>Active low:</b> lit = 0, the rest = 1. <b>EN</b> (active low): on when EN = 0, off → all outputs 1.',
    '<mark class="red"><b>Which gate collects the F = 1 rows</b></mark>'
    + '<table class="tt small"><thead><tr><th>Decoder</th><th>A lit line is</th><th>Collect the F = 1 rows with</th></tr></thead><tbody>'
    + '<tr><td>active high</td><td><b>1</b></td><td><b>OR</b></td></tr>'
    + '<tr><td>active low</td><td><b>0</b></td><td><b>NAND</b></td></tr></tbody></table>'
    + 'Work it out: lit = 0, F must be 1 when <b>any</b> chosen line is 0 → NAND (only 0 when every input is 1). Also valid: AND over the F = 0 rows. Pick the shorter list.',
    '$\\Sigma m$ = the rows where F = <b>1</b> · $\\Pi M$ = the rows where F = <b>0</b> · every row is in exactly one list.',
    '<b>Two 2-to-4 decoders = 3-to-8:</b> y, z → S₁S₀ of <b>both</b> · decoder 1: EN = x → rows 0 to 3 · decoder 2: EN = x\' (NOT gate) → rows 4 to 7 · <mark>decoder 2 output + 4 = row</mark>.',
    '<mark><b>Method:</b> 1. rows where F = 1 (Σm) · 2. which decoder and output for each row · 3. one NAND over those outputs · 4. draw it, trace one row.</mark>',
    'Example 18/19 Q2(a): $F = x\'y + xyz = \\Sigma m(2, 3, 7)$ → NAND of decoder 1 outputs 2, 3 and decoder 2 output 3.'
  ]},
  {topic: 'Decoders: active high against active low', items: [
    '<div style="display:flex;flex-wrap:wrap;gap:14px">'
    + '<div style="flex:1;min-width:260px"><b>Active high → OR</b><img src="fig/dh-1-dec.svg" alt="Active-high decoders with OR gate" style="width:100%;height:auto;display:block;margin:4px 0">'
    + '$$F = m_2 + m_3 + m_7 \\quad \\text{(SOP)}$$</div>'
    + '<div style="flex:1;min-width:260px"><b>Active low → NAND</b><img src="fig/e18-q2a-dec.svg" alt="Active-low decoders with NAND gate" style="width:100%;height:auto;display:block;margin:4px 0">'
    + '$$F = (M_2 M_3 M_7)\' = \\Pi M(0, 1, 4, 5, 6)$$</div></div>',
    '<table class="tt small"><thead><tr><th></th><th>Active high</th><th>Active low</th></tr></thead><tbody>'
    + '<tr><td>Gate</td><td><b>OR</b></td><td><b>NAND</b></td></tr>'
    + '<tr><td>Circles</td><td>none</td><td>outputs and EN</td></tr>'
    + '<tr><td>NOT on x</td><td><b>top</b> decoder</td><td><b>bottom</b> decoder</td></tr></tbody></table>',
    '<mark class="red">Both: the gate takes the <b>F = 1</b> rows.</mark>'
  ]},
  {topic: 'SR latch', items: [
    '<mark>Two NOR gates. Each gate\'s output is wired back into the other gate.</mark>',
    '$$Q = (R + Q\')\' \\qquad Q\' = (S + Q)\'$$',
    '<b>S</b> = set (make Q = 1)',
    '<b>R</b> = reset (make Q = 0)',
    '$Q\'$ = the opposite of Q',
    '<mark>NAND latch: same idea, but the inputs are flipped (active low). A <b>0</b> does the action.</mark>',
    'NAND table ($S\'R\'$): 11 hold · 01 set · 10 reset · <b>00 not allowed</b>',
    'Example: Q = 1, $S\'R\'$ = 10, 11, 01, 11, 10, 11 → Q = 0, 0, 1, 1, 0, 0'
  ]},
  {topic: 'D latch against flip-flop', items: [
    '<mark><b>Q latch:</b> if D changes while CLK is high, that change happens on Q latch too.</mark>',
    '<mark><b>Q flip-flop:</b> shows whatever D is when CLK drops from high to low, then holds it until the next drop.</mark>',
    '<img src="fig/lf-3-a.svg" alt="CLK, D, Q latch and Q flip-flop waveforms" style="width:100%;height:auto;display:block;margin:6px 0">'
  ]},
  {topic: 'D, JK and T flip-flops', items: [
    '<table class="tt small red"><thead><tr><th>Flip-flop</th><th>What it does at the edge</th><th>Characteristic equation</th></tr></thead><tbody>'
    + '<tr><td>D</td><td>copies D</td><td>$Q^+ = D$</td></tr>'
    + '<tr><td>JK</td><td>00 hold · 01 reset · 10 set · 11 <b>toggle</b></td><td>$Q^+ = JQ\' + K\'Q$</td></tr>'
    + '<tr><td>T</td><td>T = 1 toggle · T = 0 hold</td><td>$Q^+ = T \\oplus Q$</td></tr></tbody></table>',
    '<mark class="red"><b>Toggle</b> = Q flips to the opposite value at the edge: 0 → 1, 1 → 0.</mark>',
    '<mark>These are the <b>same</b> equation: XOR both sides with Q and D and T swap places.</mark> $$D = T \\oplus Q \\quad\\Longleftrightarrow\\quad T = D \\oplus Q$$',
    'Write it as <b>input of the flip-flop you have = …</b> Have D → $D = T \\oplus Q$. Have T → $T = D \\oplus Q$.'
  ]},
  {topic: 'Self-correcting (self-starting) counter', items: [
    '<mark><b>Self-correcting</b> = if the counter lands in an unused state, it finds its own way back into the normal count.</mark>',
    'Why: at power-on (or after noise) the flip-flops can start in <b>any</b> state, even one you never designed for.',
    '<table class="tt small"><thead><tr><th>Unused state goes…</th><th>Verdict</th></tr></thead><tbody>'
    + '<tr><td>110 → 010 (back in the count)</td><td>✓ self-correcting</td></tr>'
    + '<tr><td>110 → 111 → 000 (2 clocks, still gets back)</td><td>✓ self-correcting</td></tr>'
    + '<tr><td>110 → 111 → 110 → … (loops forever)</td><td>✗ lock-up</td></tr></tbody></table>',
    '<b>How to check:</b> 1. list the unused states · 2. put each into your J and K equations · 3. JK rule: 00 hold · 01 reset · 10 set · 11 toggle · 4. every unused state reaches a real count state → <b>self-correcting</b>',
    'Example (0 → 4 counter, $J_A = BC,\\ K_A = 1,\\ J_B = K_B = C,\\ J_C = A\',\\ K_C = 1$): 101 → 010, 110 → 010, 111 → 000 ✓'
  ]},
  {topic: 'Ripple counter (count down / count up)', items: [
    '<mark class="red"><b>D flip-flops, count DOWN</b> (18/19 Q3(b), 23/24 Q2(a))</mark>'
    + '<img src="fig/pp-q2a-circuit.svg" alt="3-bit ripple count-down counter, D flip-flops" style="width:100%;height:auto;display:block;margin:6px 0">'
    + '<b style="color:#c0392b">Red:</b> each Q\' goes back to its own D, so it toggles · <b style="color:#0b5cad">Blue:</b> each Q clocks the next flip-flop → counts down.',
    '<mark><b>D flip-flops, count UP</b></mark>'
    + '<img src="fig/t6-1-circuit.svg" alt="3-bit ripple count-up counter, D flip-flops" style="width:100%;height:auto;display:block;margin:6px 0">'
    + 'One change: the next clock comes from <b>Q\'</b> instead of Q.',
    '<mark class="red"><b>Waveforms: count up against count down. Spot the difference.</b></mark> (23/24 Q2(a) asked for the count-down one.)'
    + '<div style="display:flex;flex-wrap:wrap;gap:12px;margin:8px 0">'
    + '<div style="flex:1;min-width:300px"><img src="fig/note-ripple-cmp-up.svg" alt="Count up waveforms: each line flips when the one above falls" style="width:100%;height:auto;display:block"></div>'
    + '<div style="flex:1;min-width:300px"><img src="fig/note-ripple-cmp-down.svg" alt="Count down waveforms: each line flips when the one above rises" style="width:100%;height:auto;display:block"></div></div>'
    + '<table class="tt small"><thead><tr><th></th><th>Count up</th><th>Count down</th></tr></thead><tbody>'
    + '<tr><td>Each line flips when the one above</td><td><b>falls</b></td><td><b>rises</b></td></tr>'
    + '<tr><td>Next clock is wired from</td><td>Q\'</td><td>Q</td></tr>'
    + '<tr><td>First clock edge from 000</td><td>only $Q_0$ flips → 001</td><td>all three flip → 111</td></tr></tbody></table>'
    + '<b>Same in both:</b> $Q_0$ flips on every rising clock edge. <b>2-second test:</b> look where $Q_1$ changes. Lined up with $Q_0$ going <b>down</b> → count up. Lined up with $Q_0$ going <b>up</b> → count down.',
    '<b>JK flip-flops, count down</b> (19/20 Q2(b))'
    + '<img src="fig/e19-q2b-circuit.svg" alt="3-bit ripple count-down counter, JK flip-flops" style="width:100%;height:auto;display:block;margin:6px 0">',
    'Waveforms: $Q_0$ flips every clock edge, $Q_1$ every 2, $Q_2$ every 4 → frequency halves each stage: $f/2,\\ f/4,\\ f/8$.',
    '<div style="border:2px solid #c0392b;border-radius:8px;background:#fff6f5;padding:10px 14px;margin:6px 0">'
    + '<b>Do I draw the waveform? Draw only what the words of the question ask for.</b>'
    + '<table class="tt small"><thead><tr><th>Paper</th><th>The question says</th><th>Waveform?</th></tr></thead><tbody>'
    + '<tr><td>19/20 Q2(b), JK</td><td>draw the logic diagram, briefly explain how the counter works</td><td><b>No</b></td></tr>'
    + '<tr><td>18/19 Q3(b), D</td><td>draw the logic diagram</td><td><b>No</b></td></tr>'
    + '<tr><td>23/24 Q2(a), D</td><td>logic diagram, <b>draw the output waveforms</b>, frequency divider</td><td><b>Yes</b></td></tr></tbody></table>'
    + '<b>“Briefly explain how the counter works”, 3 lines:</b>'
    + '<ol style="margin:4px 0 0;padding-left:1.3em"><li>Each flip-flop <b>toggles</b> on its clock edge, because J = K = 1.</li>'
    + '<li>$Q_0$ is clocked by the input pulses. Each later flip-flop is clocked by the <b>Q before it</b>, so it flips when that Q goes from 0 to 1.</li>'
    + '<li>So it counts 111, 110, 101 … 000 and repeats, with each change <b>rippling</b> from one stage to the next.</li></ol>'
    + 'D flip-flops: same 3 lines, but line 1 is “because D = Q\'”.'
    + '</div>',
    '<mark class="red"><b>"Explain how it can be used as a frequency divider"</b></mark>'
    + '<ol style="margin:4px 0 0;padding-left:1.3em"><li>Each flip-flop toggles once per clock edge it receives, so its output does <b>one full cycle for every two input cycles</b>.</li>'
    + '<li>So each stage <b>halves</b> the frequency of the signal clocking it: $Q_0 = f/2,\\ Q_1 = f/4,\\ Q_2 = f/8$.</li>'
    + '<li>To divide the clock by $2^n$, take the output of stage $n$.</li></ol>'
    + '$$f_{Q_{n-1}} = \\frac{f_{\\text{CLK}}}{2^{n}}$$'
    + 'Example: 1 kHz clock → 500 Hz at $Q_0$, 250 Hz at $Q_1$, 125 Hz at $Q_2$.'
  ]},
  {topic: 'Johnson counter + gates', items: [
    '<mark><b>Johnson counter</b> = D flip-flops in a row, each Q → the next D, and the <b>last Q\' → the first D</b>.</mark>'
    + '<img src="fig/note-johnson-3.svg" alt="3-bit Johnson counter: three D flip-flops A, B, C, one shared clock, C prime fed back to the D of A" style="width:100%;height:auto;display:block;margin:6px 0">'
    + 'One <b>shared CLK</b> to every flip-flop (it is synchronous, not a ripple counter).',
    '<mark class="red"><b>Pattern rule:</b> shift right, and the new left bit = NOT the old right bit.</mark> Fills with 1s from the left, then empties.'
    + '<table class="tt small red rbox"><thead><tr><th>3 flip-flops (ABC)</th><th>4 flip-flops (ABCD)</th></tr></thead><tbody>'
    + '<tr><td>000</td><td>0000</td></tr>'
    + '<tr><td>100</td><td>1000</td></tr>'
    + '<tr><td>110</td><td>1100</td></tr>'
    + '<tr><td>111</td><td>1110</td></tr>'
    + '<tr><td>011</td><td>1111</td></tr>'
    + '<tr><td>001</td><td>0111</td></tr>'
    + '<tr><td>↻ 000</td><td>0011</td></tr>'
    + '<tr><td></td><td>0001</td></tr>'
    + '<tr><td></td><td>↻ 0000</td></tr>'
    + '<tr><td><b>6 states</b></td><td><b>8 states</b></td></tr></tbody></table>',
    '$k$ flip-flops → $2k$ states. The rest are unused → <b>x</b> (don\'t care): $$\\text{unused} = 2^k - 2k$$ 3-bit: 8 − 6 = 2 unused (<b>010</b> and <b>101</b>).',
    '<b>"+ gates" method, 5 steps:</b> 1. write the ABC column (the Johnson pattern, from memory, never from the question) · 2. next to each row write the count you want, in binary → the Y column · 3. unused ABC codes → x · 4. K-map each Y, putting each 1 at its <b>ABC cell</b> · 5. draw the gates.',
    'Example: mod-6, 3-bit Johnson. Up = 1 to 6, down = 6 to 1.'
    + '<table class="tt small"><thead><tr><th>ABC</th><th>Up count</th><th>$Y_2Y_1Y_0$</th><th>Down count</th><th>$Y_2Y_1Y_0$</th></tr></thead><tbody>'
    + '<tr><td>000</td><td>1</td><td>001</td><td>6</td><td>110</td></tr>'
    + '<tr><td>100</td><td>2</td><td>010</td><td>5</td><td>101</td></tr>'
    + '<tr><td>110</td><td>3</td><td>011</td><td>4</td><td>100</td></tr>'
    + '<tr><td>111</td><td>4</td><td>100</td><td>3</td><td>011</td></tr>'
    + '<tr><td>011</td><td>5</td><td>101</td><td>2</td><td>010</td></tr>'
    + '<tr><td>001</td><td>6</td><td>110</td><td>1</td><td>001</td></tr>'
    + '<tr><td>010, 101</td><td colspan="4">unused → x</td></tr></tbody></table>',
    'Up (1 to 6): $$Y_2 = C \\qquad Y_1 = AC\' + B\'C \\qquad Y_0 = A\'C\' + BC\' + A\'B$$',
    'Down (6 to 1): $$Y_2 = C\' \\qquad Y_1 = BC + A\'C\' \\qquad Y_0 = AB\' + AC + B\'C$$',
    '<mark><b>Down shortcut:</b> if each up and down pair adds to 7 (1 ↔ 6, 2 ↔ 5 …), the down Y bits are the up bits flipped.</mark> So on each K-map, <b>swap the 1s and 0s and keep the x\'s</b>, then group again.',
    '<mark class="red"><b>Mistakes I made:</b></mark> only the <b>unused</b> codes are x (011 is a real state, count 2, not an x) · I copied the up maps for a down question, so check one row of your table against each map.'
  ]},
  {topic: 'Static hazards (hazard-free SOP and POS)', items: [
    '<b>Static-1 hazard:</b> the output should stay at <b>1</b>, but it dips to 0 for a moment. <b>Static-0 hazard:</b> the output should stay at <b>0</b>, but it pulses to 1 for a moment.',
    '<mark class="red"><b>Cause (memorise):</b> the same input reaches the output by two paths with different delays (for example one goes through an inverter). When that input changes, one product term turns off slightly before another turns on, and the output glitches for a moment.</mark>',
    '<mark><b>Method for every one of these questions: draw the K-map, then find the answer on it.</b></mark>',
    '<mark class="red"><b>Which hazard to look for:</b> two-level <b>AND-OR</b> (SOP) can only have <b>static-1</b> → check the <b>1s</b> only. Two-level <b>OR-AND</b> (POS) can only have <b>static-0</b> → check the <b>0s</b> only.</mark> Trigger words: "sum of products" / "AND-OR" → static-1 · "product of sums" / "OR-AND" → static-0.',
    '<b>Fill the K-map from the expression</b> (AB down the side, CD across, both 00, 01, 11, 10). A term = the cells where <b>all its letters overlap</b>:'
    + '<table class="tt small"><thead><tr><th>Letter</th><th>Zone</th><th>Letter</th><th>Zone</th></tr></thead><tbody>'
    + '<tr><td>A</td><td>bottom 2 rows</td><td>A\'</td><td>top 2 rows</td></tr>'
    + '<tr><td>B</td><td>middle 2 rows</td><td>B\'</td><td>top + bottom rows</td></tr>'
    + '<tr><td>C</td><td>right 2 columns</td><td>C\'</td><td>left 2 columns</td></tr>'
    + '<tr><td>D</td><td>middle 2 columns</td><td>D\'</td><td>outer 2 columns</td></tr></tbody></table>'
    + '$$\\text{cells} = 2^{\\,4 - \\text{letters}}$$ 3 letters → 2 cells · 2 letters → 4 cells.',
    '<b>Hazard-free, 3 steps:</b> 1. group as normal → minimal answer · 2. find <b>neighbouring cells in different groups</b> (edges wrap round) · 3. add a <b>bridge</b> group over each such pair, as big as possible.',
    '<mark class="red"><b>How POS is different from SOP</b></mark> Same function, 18/19 Q2(b). Bridge = the green group.'
    + '<div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0">'
    + '<div style="flex:1;min-width:240px"><b>SOP: group the 1s</b><img src="fig/e18-q2b-safe.svg" alt="SOP K-map: groups of 1s" style="width:100%;height:auto;display:block;margin:4px 0">$$F = A\'D + AC\' + C\'D$$</div>'
    + '<div style="flex:1;min-width:240px"><b>POS: group the 0s</b><img src="fig/e18-q2b0-safe.svg" alt="POS K-map: groups of 0s" style="width:100%;height:auto;display:block;margin:4px 0">$$F = (A + D)(A\' + C\')(C\' + D)$$</div>'
    + '</div>',
    'Example (18/19 Q2(b)): $$F = AC\'D\' + ABC\' + C\'D + A\'CD = \\Sigma m(1, 3, 5, 7, 8, 9, 12, 13)$$'
    + '<table class="tt small"><thead><tr><th></th><th>Minimal</th><th>Hazard pairs</th><th>Bridge</th></tr></thead><tbody>'
    + '<tr><td>SOP</td><td>$A\'D + AC\'$</td><td>1–9, 5–13</td><td>$C\'D$</td></tr>'
    + '<tr><td>POS</td><td>$(A + D)(A\' + C\')$</td><td>2–10, 6–14</td><td>$(C\' + D)$</td></tr></tbody></table>'
    + '$$F = A\'D + AC\' + C\'D \\qquad F = (A + D)(A\' + C\')(C\' + D)$$',
    '<b>Exam "why" line:</b> the bridge term is redundant in Boolean algebra, but it stays at 1 (or 0) during the change, so it holds the output steady.'
  ]},
  {topic: 'Multiply out brackets (before any K-map)', items: [
    '<mark><b>Only plain products go on a K-map.</b> Multiply every bracket out first, then each term → its cells.</mark>',
    '<table class="tt small"><thead><tr><th>Pattern</th><th>Rule</th><th>Example</th></tr></thead><tbody>'
    + '<tr><td>letter × bracket</td><td>the letters outside go onto <b>every</b> term inside</td><td>$AB\'(D\' + CD) = AB\'D\' + AB\'CD$</td></tr>'
    + '<tr><td>bracket × bracket</td><td>every term × every term</td><td>$(A + B)(C + D) = AC + AD + BC + BD$</td></tr>'
    + '<tr><td>primed bracket</td><td>De Morgan first: flip each letter, swap + and ·</td><td>$(A + B)\' = A\'B\'$ · $(AB)\' = A\' + B\'$</td></tr>'
    + '<tr><td>clean up</td><td>letter and its NOT in one term → delete the term</td><td>$B\'B = 0$ · $AA = A$</td></tr>'
    + '</tbody></table>',
    'Count check: 4 letters → 1 cell · 3 → 2 · 2 → 4 · 1 → 8. Letter zones are in the Static hazards notes.'
  ]},
  {topic: 'Asynchronous circuits (transition table, flow table, stability)', items: [
    '<b>No clock.</b> The memory is a <b>feedback wire</b>: a gate output wired back into its own input.',
    '<mark class="red"><b>One wire, two names:</b> leaving the gate it is <b>Y</b> = next state · coming back in it is <b>y</b> = present state.</mark> $$\\text{stable} \\iff Y = y$$',
    '<b>z</b> = the <b>output</b>: the wire that leaves the circuit, from its own gate. It does not feed back and does not change the memory. Read it off the figure.',
    '<img src="fig/pp-q4.svg" alt="23/24 Fig. 2: Y = AB + Ay prime, z = A + Y" style="width:100%;height:auto;display:block;margin:6px 0">'
    + '$$Y = AB + Ay\' \\qquad z = A + Y$$',
    '<mark><b>(a) Transition table</b></mark> 1. read Y off the circuit · 2. map: rows = y, columns = inputs in K-map order 00, 01, 11, 10 · 3. fill each cell with Y · 4. <b>circle</b> every cell where Y = its row\'s y.'
    + '<table class="tt small"><thead><tr><th>y \\ AB</th><th>00</th><th>01</th><th>11</th><th>10</th></tr></thead><tbody>'
    + '<tr><td><b>0</b></td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">0</span></td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">0</span></td><td>1</td><td>1</td></tr>'
    + '<tr><td><b>1</b></td><td>0</td><td>0</td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">1</span></td><td>0</td></tr>'
    + '</tbody></table>',
    '<mark><b>(b) Flow table</b></mark> = the same table + letters + z. 1. name the rows: <b>a = 0, b = 1</b> (you pick, write it down; two variables: a = 00, b = 01, c = 11, d = 10) · 2. every number → the letter of the row it points to, circles stay · 3. each cell = <b>next state , z</b>.'
    + '<table class="tt small"><thead><tr><th>state \\ AB</th><th>00</th><th>01</th><th>11</th><th>10</th></tr></thead><tbody>'
    + '<tr><td><b>a</b></td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">a</span>, 0</td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">a</span>, 0</td><td>b, 1</td><td>b, 1</td></tr>'
    + '<tr><td><b>b</b></td><td>a, 0</td><td>a, 0</td><td><span style="display:inline-block;border:2px solid #2c4bb5;border-radius:50%;padding:0 6px">b</span>, 1</td><td>a, 1</td></tr>'
    + '</tbody></table>',
    '<mark><b>(c) Stability</b></mark> Inputs held fixed → the circuit only moves <b>up and down one column</b>. Follow it until it lands on a circle.'
    + '$$\\text{column with a circle} \\Rightarrow \\text{settles} \\qquad \\text{column with no circle} \\Rightarrow \\text{oscillates}$$',
    '<mark class="red"><b>Exam answer:</b> "Yes, there is a stability issue. When AB = 10 there is no stable state: the circuit keeps switching between a and b (y oscillates 0, 1, 0, 1 …) for as long as AB stays at 10."</mark> The marks are for naming the input combination.',
    '<b>Fundamental mode:</b> inputs change one at a time, and only after the circuit has settled.'
  ]},
  {topic: "ROM: functions on a ROM", items: [
    "<mark class=\"red\"><b>A ROM is a truth table stored in a chip.</b> Address = which row. Word = what is stored in that row.</mark>",
    "<b>Read the name: words × bits.</b><table class=\"tt small\"><thead><tr><th>ROM</th><th>Words</th><th>Address inputs</th><th>Outputs</th></tr></thead><tbody><tr><td>8 × 4</td><td>8</td><td>3 (2³ = 8)</td><td>4 functions</td></tr><tr><td>32 × 8</td><td>32</td><td>5 (2⁵ = 32)</td><td>8</td></tr></tbody></table>",
    "<mark><b>Method, 4 moves:</b> 1. every function → its list of 1 rows (Σm: those rows · ΠM: <b>all the other rows</b>) · 2. table: one row per address, one column per function · 3. contents at address n = <b>row n read across</b> · 4. draw: decoder + one OR gate per function + an × at every 1.</mark>",
    "Example 19/20 Q4(b): $A = \\Sigma m(0,2,4,6)$ · $B = \\Pi M(0,1,4) = \\Sigma m(2,3,5,6,7)$ · $C = \\Pi M(1,5) = \\Sigma m(0,2,3,4,6,7)$ · $D = \\Sigma m(0,4,6,7)$<table class=\"tt small\"><thead><tr><th>Address</th><th>x y z</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody><tr><td>0</td><td>000</td><td>1</td><td>0</td><td>1</td><td>1</td></tr><tr><td>1</td><td>001</td><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><td><b>2</b></td><td>010</td><td><b>1</b></td><td><b>1</b></td><td><b>1</b></td><td><b>0</b></td></tr><tr><td>3</td><td>011</td><td>0</td><td>1</td><td>1</td><td>0</td></tr><tr><td><b>4</b></td><td>100</td><td><b>1</b></td><td><b>0</b></td><td><b>1</b></td><td><b>1</b></td></tr><tr><td>5</td><td>101</td><td>0</td><td>1</td><td>0</td><td>0</td></tr><tr><td>6</td><td>110</td><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><td>7</td><td>111</td><td>0</td><td>1</td><td>1</td><td>1</td></tr></tbody></table>Address 2 holds <b>1110</b> · address 4 holds <b>1011</b>.",
    "<b>“Explain” sentence:</b> a ROM is a decoder (makes every minterm) plus one OR gate per output. A connected cross point (×) stores a 1, no connection stores a 0.",
    "<b>Look-up table twist</b> (e.g. $y = x^2 + 1$): address = x, word = y in binary. x has 3 bits → 2³ = 8 words · the biggest y is 50 (x = 7) → 6 bits → an <b>8 × 6 ROM</b>."
  ]},
  {topic: "Static against dynamic memory", items: [
    "<mark class=\"red\"><b>Static = it stays. Dynamic = it drains.</b></mark>",
    "<img src=\"fig/mem-cells.svg\" alt=\"SRAM cell: a latch. DRAM cell: a switch and a capacitor\" style=\"width:100%;height:auto;display:block;margin:6px 0\"><table class=\"tt small\"><thead><tr><th></th><th>Static (SRAM)</th><th>Dynamic (DRAM)</th></tr></thead><tbody><tr><td>One bit is</td><td>the state of a <b>latch</b></td><td><b>charge on a capacitor</b></td></tr><tr><td>Cell</td><td>6 transistors</td><td>1 transistor + 1 capacitor</td></tr><tr><td>Size</td><td>bigger</td><td>about ¼ of the area → higher density</td></tr><tr><td>Refresh</td><td><b>not needed</b></td><td><b>needed</b>: the charge leaks</td></tr><tr><td>Power off</td><td>data lost</td><td>data lost</td></tr></tbody></table>",
    "<mark><b>Model answer, 4 sentences:</b></mark> 1. Static memory (SRAM) stores each bit in a <b>latch</b> made of <b>six transistors</b>, and holds it for as long as the power is on. 2. Dynamic memory (DRAM) stores each bit as <b>charge on a capacitor</b>, with <b>one MOS transistor</b> as the switch. 3. The charge <b>leaks away</b>, so every cell must be <b>refreshed</b> again and again. Static memory needs no refresh. 4. A DRAM cell takes about a <b>quarter of the area</b>, so DRAM gives higher density. Both are <b>volatile</b>. Then draw the two cells and the table.",
    "<b>Quick-fire:</b> RAM = read and write, volatile · ROM = read only, non-volatile, no data input · 1024 × 16 memory = 1024 words of 16 bits → 10 address lines · ROM types: mask (factory), PROM (once, blow fuses), EPROM (erase with UV light), EEPROM (erase electrically), flash (like EEPROM, in-circuit) · PROM: fixed AND, programmable OR · PAL: programmable AND, fixed OR · PLA: both programmable."
  ]},
  {topic: "Transmission gate and XOR", items: [
    "<mark class=\"red\"><b>A transmission gate is a switch:</b> an NMOS and a PMOS in parallel between X and Y.</mark><table class=\"tt small\"><thead><tr><th>N</th><th>P</th><th>The switch is</th></tr></thead><tbody><tr><td>1</td><td>0</td><td><b>closed</b>: both transistors conduct</td></tr><tr><td>0</td><td>1</td><td><b>open</b>: both transistors are off</td></tr></tbody></table>N and P are always opposites, so the gate is run by one control signal and its inverse.",
    "<img src=\"fig/tg.svg\" alt=\"transmission gate: circuit and symbol\" style=\"width:100%;height:auto;display:block;margin:6px 0\">",
    "<mark><b>XOR in one idea: A chooses what reaches Y.</b> A = 0 → TG1 closed → Y = B · A = 1 → TG2 closed → Y = B'.</mark> So Y = 0, 1, 1, 0 = XOR.",
    "<img src=\"fig/tg-xor.svg\" alt=\"XOR from two transmission gates and two inverters\" style=\"width:100%;height:auto;display:block;margin:6px 0\">",
    "<b>Draw it:</b> 1. TG1 above TG2, outputs joined = Y · 2. inputs B and B' · 3. controls A and A', wired opposite ways on the two gates · 4. two inverters make A' and B'.",
    "<b>Count:</b> 2 gates × 2 + 2 inverters × 2 = <b>8 transistors</b>.",
    "<b>“Explain the concept”:</b> when N is high and P is low, both transistors conduct and there is a closed path between X and Y. When N is low and P is high, both are off and there is an open circuit. It is a switch that lets circuits like XOR be built economically."
  ]}
];
