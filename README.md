# DE Lock-In

Digital Electronics (EEEN20050), learnt by **doing**, not reading. Mid-term = Lectures 1–10 (Topics 1–12). Final = Lectures 11–25 (Topics 13–21).

**▶ Final exam site: https://albinjoby82-ops.github.io/DE_Lock-In/final/** Built from the three real papers (18/19, 19/20, 23/24) and this year's slides. **Study path:** five blocks, two question types each, 26 pages. Every page is a full exam question (the real one first) with three similar full questions under it, and the notes in a closed box of drop-downs. **Exam papers:** the three real papers worked in full, then the mocks. Andy the AND gate sits under the contents: XP for every question ticked, a sprint timer, and a box to park stray thoughts. Material that is on none of the three papers (latches, analysis, registers, races, PLDs …) is no longer on the site, but its source is still in `tools/`. Rebuild with `python3 tools/build_final.py`.

**▶ Final exam: [notes 13–21](TOPICS.md#final-exam-lectures-1125) · [practice papers](final-exam-practice.md)**

**▶ [Open the quiz site](https://albinjoby82-ops.github.io/DE_Lock-In/)** · [Topic tracker](TOPICS.md) · [Cheat sheet](cheat-sheet.md) · [Book questions + mock mid-term](https://albinjoby82-ops.github.io/DE_Lock-In/#book-questions) · [My questions](my-questions.md)

## How to use it

1. **Read a topic's notes.** Each idea is: one short **rule** → a **diagram** → an **Apply** question. Answer on paper before opening the answer.
2. **Do that topic's quiz.** Click to fill K-maps and truth tables, type expressions, trace circuits. It checks your working (Boolean answers are tested on every row, and must be minimal) and shows why. Done the slide version? Press **New numbers** for a fresh one with the full working.
3. **Mixed drill.** Random questions across topics, like the real exam.
4. **Book questions.** The Mano & Ciletti (4th ed.) end-of-chapter problems, each with a full worked solution, grouped into **skills**. Each skill has 1–4 **core** questions; the rest is optional extra practice. Short on time? Do the topic's **Core path** (110 questions across all topics instead of 375). Groups live in `tools/book_groups.py`.
5. **Mock mid-term.** Random book questions against the clock.
6. Got confused? Add it to [my-questions.md](my-questions.md).

## Notation (same as the slides)

`x'` = NOT x · `xy` = x AND y · `x + y` = x OR y · `x ⊕ y` = XOR · `Σm(…)` sum of minterms · `ΠM(…)` product of maxterms

## Repo map

```
notes/NN-topic.md   the 21 topics (rule → diagram → apply question)
final-exam-practice.md   two mock finals (1 mux + 4 sequential) and a short-question bank
docs/svg/seq/       sequential-logic diagrams for topics 13–21 (built by tools/build_svg_seq.py)
docs/final/         the final-exam site: index.html (page), buddy.js (Andy, the lock-in buddy), data.js + demos.js + fig/ (built, do not edit by hand)
tools/final_types.py   the three real papers: every 18/19 and 19/20 part worked, the exam path (blocks → question types → pages with similar questions), the two older papers for the Exam papers tab
tools/final_exam.py    builders for the exam question types: two-sequence Moore detector, Johnson counter + gates, static-0 hazards, two-variable asynchronous circuit, 2-to-4 active-low decoders, ROM, and their figures
tools/final_trim.py    the plan page, and the list of everything that is not on the exam path
tools/final_path_a.py, final_path_b.py   the study path content, in slide order · final_papers.py the 23/24 paper and mocks
tools/final_path_c.py   whole exam-style questions (2.7 combinational, 4.5 clocked) and the "More practice" questions added to every topic
tools/final_q.py, final_more.py, final_design.py, final_engine.py   question builders: every table, K-map and equation is computed and asserted
tools/final_draw.py   circuit drawings for the answers: AND-OR gates, multiplexer and decoder blocks, flip-flops with gates on their inputs
tools/demos/*.js + final_demos.py   the interactive "Try it" demos at the top of the notes (joined into docs/final/demos.js by the build); final_demos.py says which demo goes in which topic
docs/               the quiz site (GitHub Pages): data/NN.js = each topic's questions, gen.js = New numbers versions
docs/svg/           every drawn diagram (built by tools/build_svg.py)
docs/book/NN.js     book questions + worked solutions per topic (built by tools/build_book.py + book_ch1/3/4.py)
docs/book.html      book question lists (?t=06) and the timed mock mid-term (?mock=06,07&n=12&min=50)
docs/svg/book/      book circuits, K-maps and timing diagrams (built by tools/build_book.py)
img/                the few lecture slide crops still used
tools/check.py      re-checks every quiz answer, K-map minimality, every link, and re-works thousands of New numbers answers
```
