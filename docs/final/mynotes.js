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
    '<mark>1. Draw the truth table: F = 1 on the $\\Sigma m$ rows, 0 everywhere else.</mark>',
    '2. First $n-1$ variables go on the selects ($x, y$). The last one ($z$) is left over.',
    '<mark>3. Read each pair sideways: F when $z=0$, then F when $z=1$.</mark> Rows 0–1 → $I_0$, 2–3 → $I_1$, 4–5 → $I_2$, 6–7 → $I_3$',
    '<mark>4. Both 0 → <b>0</b> · both 1 → <b>1</b> · copies $z$ (0 then 1) → <b>$z$</b> · opposite of $z$ (1 then 0) → <b>$z\'$</b></mark>',
    'Example: $F = \\Sigma m(1,2,6,7)$ $$I_0 = z,\\quad I_1 = z\',\\quad I_2 = 0,\\quad I_3 = 1$$',
    'The notes\' table writes $m_4$ for "F on row 4": same pairs, just side by side.'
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
  ]}
];
