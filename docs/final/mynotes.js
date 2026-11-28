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
  ]}
];
