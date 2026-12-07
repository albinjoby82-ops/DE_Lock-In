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
  {topic: 'Decoders: active high against active low (same F)', items: [
    'Same function both times: $F = \\Sigma m(2, 3, 7)$ (18/19 Q2(a)). Only the decoder type changes.',
    '<div style="display:flex;flex-wrap:wrap;gap:14px">'
    + '<div style="flex:1;min-width:260px"><b>Active high: SOP, OR gate</b><img src="fig/dh-1-dec.svg" alt="Active-high decoders: NOT on the top x, no bubbles, OR of m2, m3, m7" style="width:100%;height:auto;display:block;margin:4px 0">'
    + 'Outputs are minterms: $m_i = 1$ only on row i.'
    + '$$F = m_2 + m_3 + m_7$$$$F = x\'yz\' + x\'yz + xyz$$</div>'
    + '<div style="flex:1;min-width:260px"><b>Active low: maxterms, NAND gate</b><img src="fig/e18-q2a-dec.svg" alt="Active-low decoders: NOT on the bottom x, bubbles, NAND of M2, M3, M7" style="width:100%;height:auto;display:block;margin:4px 0">'
    + 'Outputs are maxterms: $M_i = m_i\' = 0$ only on row i.'
    + '$$F = (M_2 \\cdot M_3 \\cdot M_7)\' = m_2 + m_3 + m_7$$$$F = \\Pi M(0, 1, 4, 5, 6)$$</div></div>',
    '<mark><b>The difference: everything flips together</b></mark>'
    + '<table class="tt small"><thead><tr><th></th><th>Active high</th><th>Active low</th></tr></thead><tbody>'
    + '<tr><td>Gate</td><td><b>OR</b></td><td><b>NAND</b></td></tr>'
    + '<tr><td>Circles (bubbles)</td><td>none</td><td>on every output and on EN</td></tr>'
    + '<tr><td>EN is on when</td><td>EN = 1</td><td>EN = 0</td></tr>'
    + '<tr><td>Top decoder (rows 0 to 3) EN</td><td><b>x\'</b> (NOT gate here)</td><td><b>x</b></td></tr>'
    + '<tr><td>Bottom decoder (rows 4 to 7) EN</td><td><b>x</b></td><td><b>x\'</b> (NOT gate here)</td></tr>'
    + '<tr><td>Output wires</td><td>$m_i$: 1 on row i</td><td>$M_i$: 0 on row i</td></tr>'
    + '<tr><td>F written as</td><td>SOP: $\\Sigma m$ of the 1 rows</td><td>NAND of $M_i$ for the 1 rows $= \\Pi M$ of the 0 rows</td></tr></tbody></table>',
    '<mark>Why NAND: a NAND is an OR with bubbles on its inputs. Those bubbles cancel the bubbles on the decoder outputs, so it is the OR circuit again.</mark>',
    '<mark class="red">Either way, the gate takes the outputs for the rows where <b>F = 1</b> (2, 3, 7). Only the gate and the NOT position change.</mark>',
    'Also valid on active low: an <b>AND</b> of the 0 rows $M_0 M_1 M_4 M_5 M_6$ gives F directly (the POS), but that is 5 inputs against 3.'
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
    '<mark><b>CLK goes into the first flip-flop only</b> (the $Q_0$ one, the LSB).</mark> Every later clock comes from the flip-flop <b>before</b> it.',
    '<mark class="red"><b>Down or up is just ONE wire:</b> which output feeds the next clock.</mark>'
    + '<table class="tt small"><thead><tr><th>Rising-edge flip-flops</th><th>Next clock from</th></tr></thead><tbody>'
    + '<tr><td><b>Count down</b> (7, 6, 5 … 0)</td><td><b>Q</b></td></tr>'
    + '<tr><td>Count up (0, 1, 2 … 7)</td><td><b>Q\'</b></td></tr></tbody></table>'
    + 'Falling-edge (bubble on the clock) → it swaps: Q = up, Q\' = down.',
    'Every flip-flop is wired to <b>toggle</b>. That is the only wiring on the inputs:'
    + '<table class="tt small"><thead><tr><th>Type</th><th>Toggle wiring</th></tr></thead><tbody>'
    + '<tr><td>JK</td><td>J = K = 1</td></tr><tr><td>T</td><td>T = 1</td></tr><tr><td>D</td><td>D = Q\' (its own Q\' back to D)</td></tr></tbody></table>',
    '<b>Design it, 5 steps:</b> 1. n boxes in a row ($Q_0$ on the left) · 2. toggle wiring on each · 3. CLK into the first only · 4. Q (down) or Q\' (up) into the next clock · 5. label $Q_0, Q_1, Q_2$. No state table, no K-map.',
    '<img src="fig/e19-q2b-circuit.svg" alt="3-bit ripple count-down counter, JK flip-flops" style="width:100%;height:auto;display:block;margin:6px 0">',
    'Waveforms: $Q_0$ flips every clock edge, $Q_1$ every 2, $Q_2$ every 4 → frequency halves each stage: $f/2,\\ f/4,\\ f/8$.',
    '<b>"Explain how it works", 3 lines:</b> each flip-flop toggles (J = K = 1) · $Q_0$ is clocked by the pulses, each later stage by the previous Q, so it flips when that Q goes 0 → 1 (a borrow) · counts 7 → 0 and the change ripples down the chain.',
    '<mark><b>Waveforms, count up</b> (Q\' to the next clock), from 000:</mark> $Q_0$ flips on every edge · $Q_1$ flips when $Q_0$ <b>falls</b> · $Q_2$ flips when $Q_1$ <b>falls</b>. (Count down: each line flips when the one above it <b>rises</b>.)'
    + '<img src="fig/note-ripple-up-wave.svg" alt="CLK, Q0, Q1, Q2 waveforms counting up from 000" style="width:100%;height:auto;display:block;margin:6px 0">',
    '<mark class="red"><b>"Explain how it can be used as a frequency divider"</b></mark>'
    + '<ol style="margin:4px 0 0;padding-left:1.3em"><li>Each flip-flop toggles once per clock edge it receives, so its output does <b>one full cycle for every two input cycles</b>.</li>'
    + '<li>So each stage <b>halves</b> the frequency of the signal clocking it: $Q_0 = f/2,\\ Q_1 = f/4,\\ Q_2 = f/8$.</li>'
    + '<li>To divide the clock by $2^n$, take the output of stage $n$.</li></ol>'
    + '$$f_{Q_{n-1}} = \\frac{f_{\\text{CLK}}}{2^{n}}$$'
    + 'Example: 1 kHz clock → 500 Hz at $Q_0$, 250 Hz at $Q_1$, 125 Hz at $Q_2$.'
  ]},
  {topic: 'Johnson counter + gates', items: [
    '<mark><b>Johnson counter</b> = D flip-flops in a row, each Q → the next D, and the <b>last Q\' → the first D</b>.</mark>',
    '<mark class="red"><b>Pattern rule:</b> shift right, and the new left bit = NOT the old right bit.</mark> Fills with 1s from the left, then empties.'
    + '<table class="tt small"><thead><tr><th>Flip-flops</th><th>Sequence (ABC…)</th><th>States</th></tr></thead><tbody>'
    + '<tr><td>3</td><td>000, 100, 110, 111, 011, 001</td><td>6</td></tr>'
    + '<tr><td>4</td><td>0000, 1000, 1100, 1110, 1111, 0111, 0011, 0001</td><td>8</td></tr></tbody></table>',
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
  ]}
];
