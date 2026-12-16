// SAT Math lesson: Percentages (docs/SAT_MATH_PLAN.md). Interactive blocks (js/content/blocks.js), then a final check
// of 5 new questions from the Percentages generator (js/gen/percent.js, js/content/sat/check.js).
// Written by StudyFox. The question types follow the SAT; no question is taken from a real test.
const R = String.raw;
const ch = (text, why) => ({ text, why });

export const SAT_PERCENT = {
  id: 'percent',
  title: 'Percentages',
  mins: 20,
  satCheck: 'psda.percent',
  calculator: true, // a Desmos button, as on the real SAT
  body: R`
<ul>
  <li><b>Percent means "out of 100".</b> $35\%$ is $0.35$. "Of" means multiply: $35\%$ of $80$ is $0.35 \times 80 = 28$.</li>
  <li><b>One equation does it all:</b> part $=$ percent $\times$ whole. Two are given; find the third.</li>
  <li><b>Changes multiply.</b> Up $20\%$: $\times 1.2$. Down $20\%$: $\times 0.8$. Up $300\%$: $\times 4$.</li>
  <li><b>Percent change</b> $= \frac{\text{new} - \text{old}}{\text{old}} \times 100$. Always divide by where it started.</li>
  <li><b>Working backward:</b> divide by the multiplier. Never add the percent back.</li>
  <li><b>Changes in a row</b> multiply, one after another. Up $20\%$ then down $20\%$ is $\times 0.96$, not back to the start.</li>
</ul>`,
  blocks: [
    { type: 'break', title: 'What a percent is' },
    { type: 'video', src: 'assets/sat/percent', caption: 'Watch: up 20%, then down 20%' },
    { type: 'text', html: R`<p><b>Percent</b> means "out of 100". So $35\%$ is $\frac{35}{100}$, which is $0.35$.</p>
<p>On the SAT, the word <b>"of"</b> almost always means <b>multiply</b>:</p>
<p class="lb-eq">$\displaystyle 35\% \text{ of } 80 = 0.35 \times 80 = 28$</p>
<p>To turn a percent into a decimal, move the decimal point two places left: $35\% \to 0.35$, $7\% \to 0.07$, $150\% \to 1.5$.</p>` },
    { type: 'reveal', prompt: 'Which is bigger: 8% of 50, or 50% of 8?', label: 'Show me', html: R`<p><b>They are the same.</b> $0.08 \times 50 = 4$ and $0.5 \times 8 = 4$. Multiplying works in either order.</p><p>This is a real shortcut. $4\%$ of $75$ is hard in your head, but $75\%$ of $4$ is easy: $3$.</p>` },
    { type: 'mcq', skill: 'Percentages', q: R`A school club has $240$ members, and $15\%$ of them are seniors. How many members are seniors?`, answer: 1, hint: 'Turn 15% into a decimal, then multiply.',
      idea: 'A percent of a number is the percent, as a decimal, times the number.',
      choices: [ch(R`$16$`, R`This divides $240$ by $15$. A percent of a number means multiply by $0.15$.`), ch(R`$36$`, R`Right. $0.15 \times 240 = 36$. Check: $10\%$ is $24$ and $5\%$ is $12$, and $24 + 12 = 36$.`), ch(R`$204$`, R`That's how many are <b>not</b> seniors, the other $85\%$.`), ch(R`$360$`, R`The decimal point moved one place too far. $15\%$ is $0.15$, not $1.5$.`)] },

    { type: 'break', title: 'One equation for three kinds of question' },
    { type: 'text', html: R`<p>Almost every basic percent question uses one equation:</p>
<p class="lb-eq">$\displaystyle \text{part} = \text{percent} \times \text{whole}$</p>
<p>The question gives you two of them. You find the third.</p>` },
    { type: 'match', q: 'Match each question with what it asks you to find.', why: R`Look for the number the question does not give you. "Of the 500 votes" is a whole. "What percentage" asks for the percent.`,
      pairs: [['What is 40% of 65?', 'The part'], ['Of the 500 votes, 185 were for Ana. What percent is that?', 'The percent'], ['12 is 30% of what number?', 'The whole']] },
    { type: 'steps', title: 'Example: find the percent', steps: [
      R`<b>The question.</b> A factory made $40{,}000$ bolts in one day, and $31{,}200$ of them were the long size. What percentage of the bolts were long?`,
      R`<b>Name the pieces.</b> The whole is all the bolts, $40{,}000$. The part is the long ones, $31{,}200$. The percent is missing.`,
      R`<b>Divide part by whole.</b> $\frac{31{,}200}{40{,}000} = 0.78$, because part $\div$ whole gives the percent as a decimal.`,
      R`<b>Turn it into a percent.</b> Multiply by $100$: $0.78 \times 100 = 78$. So $78\%$.`,
      R`<b>Sense check.</b> $31{,}200$ is most of $40{,}000$ but not all of it, so the answer should be between $50\%$ and $100\%$. It is.` ] },
    { type: 'input', skill: 'Percentages', q: R`Of the $250$ songs on a playlist, $45$ are under three minutes long. What percent of the songs are under three minutes long? (Type the number only, without the % sign, as you would on the SAT.)`,
      answers: ['18'], numeric: true, hint: 'Part ÷ whole, then × 100.', placeholder: 'percent',
      why: R`$\frac{45}{250} = 0.18$, and $0.18 \times 100 = 18$. So $18\%$.`,
      mistakes: [{ answer: '82', why: R`That's the percent of songs that are <b>not</b> under three minutes. The part you want is the $45$.` }, { answer: '0.18', why: R`That's the decimal. The SAT asks for the percent, so multiply by $100$.` }, { answer: '1.8', why: R`The decimal point is in the wrong place. $\frac{45}{250} = 0.18$, which is $18\%$.` }] },

    { type: 'break', title: 'Changes multiply' },
    { type: 'text', html: R`<p>When something goes up or down by a percent, don't find the change and then add it. Multiply once by a <b>multiplier</b>:</p>
<ul>
  <li><b>Up</b> $p\%$: multiply by $1 + \frac{p}{100}$. Up $20\%$ is $\times 1.2$, because you keep the whole $100\%$ and add $20\%$.</li>
  <li><b>Down</b> $p\%$: multiply by $1 - \frac{p}{100}$. Down $20\%$ is $\times 0.8$, because $80\%$ is left.</li>
</ul>` },
    { type: 'flip', cards: [{ front: 'Up 7%', back: R`$\times 1.07$` }, { front: 'Down 35%', back: R`$\times 0.65$` }, { front: 'Down 4%', back: R`$\times 0.96$` }, { front: 'Up 150%', back: R`$\times 2.5$ (the whole $100\%$, plus $150\%$ more)` }] },
    { type: 'mcq', skill: 'Percentages', q: R`The price of a laptop is $c$ dollars. The price decreases by $18\%$. Which expression gives the new price?`, answer: 2, hint: 'What percent of the price is left?',
      choices: [ch(R`$0.18c$`, R`That's only the $18\%$ that came off, not the new price.`), ch(R`$c - 18$`, R`This takes away $18$ dollars, not $18\%$.`), ch(R`$0.82c$`, R`Right. $100\% - 18\% = 82\%$ is left, so the new price is $0.82c$. Check with $c = 100$: the new price should be $82$.`), ch(R`$1.18c$`, R`That's an $18\%$ <b>increase</b>. Check the direction.`)] },
    { type: 'callout', kind: 'rule', title: 'Percent change: divide by where it started', html: R`<p class="lb-eq">$\displaystyle{\%\text{ change} = \frac{\text{new} - \text{old}}{\text{old}} \times 100}$</p><p>A puppy that grows from $80$ to $96$ ounces gained $16$ ounces. $\frac{16}{80} = 0.2$, so it grew $20\%$. Dividing by $96$ instead gives $16.7\%$, a trap answer the SAT loves.</p>` },
    { type: 'mcq', skill: 'Percentages', q: R`Jordan says: "The ticket price went from &#36;80 to &#36;100. That's a $20\%$ increase, because the change is $20$ and $\frac{20}{100} = 20\%$." What went wrong?`, answer: 3, hint: 'Which price is the starting price?',
      idea: 'A percent change compares the change with the starting value.',
      choices: [ch('Nothing. It is a 20% increase.', R`Check it: $20\%$ of &#36;80 is &#36;16, and &#36;80 + &#36;16 = &#36;96, not &#36;100.`), ch('Jordan should divide 20 by 180, the two prices added together.', R`There's no reason to add the prices. A percent change compares the change with the starting price, &#36;80.`), ch('Jordan should multiply by 100 first.', R`Jordan did turn the decimal into a percent. The mistake comes earlier.`), ch('Jordan divided by the new price. Divide by $80$: it is a 25% increase.', R`Right. $\frac{20}{80} = 0.25$, so it's a $25\%$ increase. A percent change always divides by where it started.`)] },

    { type: 'break', title: 'Working backward' },
    { type: 'text', html: R`<p>Sometimes the SAT gives the price <b>after</b> a change and asks for the price before. Write the multiplier equation, then divide.</p>` },
    { type: 'steps', title: 'Example: the price before a sale', steps: [
      R`<b>The question.</b> After a $25\%$ discount, a jacket costs &#36;60. What was the price before the discount?`,
      R`<b>Write the multiplier.</b> A $25\%$ discount leaves $75\%$, so the sale price is $0.75$ times the old price: $0.75x = 60$.`,
      R`<b>Divide.</b> $x = \frac{60}{0.75} = 80$. The price was &#36;80.`,
      R`<b>Check.</b> $25\%$ of &#36;80 is &#36;20, and &#36;80 - &#36;20 = &#36;60. ✓`,
      R`<b>The trap.</b> Adding $25\%$ of &#36;60 back gives &#36;75. That's wrong, because the $25\%$ was taken from the bigger, original price.` ] },
    { type: 'callout', kind: 'tip', title: 'Three ways to do it', html: R`<p><b>By hand:</b> divide by the multiplier, as above.</p><p><b>Desmos:</b> type the equation exactly as you wrote it, $0.75x=60$. Desmos draws a line straight up at $x=80$, and that's the answer. Try it below.</p><p><b>Plug in the choices:</b> take each choice, apply the change, and see which one lands on the number in the question. On a multiple-choice question this is often just as fast, and it can't go the wrong way.</p>` },
    { type: 'desmos', expressions: ['0.75x=60'], bounds: { left: -10, right: 120, bottom: -40, top: 80 } },
    { type: 'input', skill: 'Percentages', q: R`This month a streaming channel has $360$ subscribers, which is $50\%$ more than it had a year earlier. How many subscribers did it have a year earlier?<br><br>Finish the work: $50\%$ more means $1.5x = 360$, so $x = \ ?$`,
      answers: ['240'], numeric: true, hint: 'Divide 360 by 1.5.', placeholder: 'subscribers',
      why: R`$x = \frac{360}{1.5} = 240$. Check: $50\%$ of $240$ is $120$, and $240 + 120 = 360$. ✓`,
      mistakes: [{ answer: '180', why: R`This takes $50\%$ of $360$ away. But the $50\%$ was added to the smaller, earlier number. Divide by $1.5$.` }, { answer: '720', why: R`This divides by $0.5$. The new number is $150\%$ of the old one, so divide by $1.5$.` }] },

    { type: 'break', title: 'Changes in a row' },
    { type: 'reveal', prompt: 'A &#36;100 game goes up 20%. Then the new price goes down 20%. Is it back to &#36;100?', label: 'Show me', html: R`<p><b>No, it ends at &#36;96.</b> Up $20\%$: $100 \times 1.2 = 120$. Down $20\%$ of the <b>new</b> price: $120 \times 0.8 = 96$.</p><p>The second $20\%$ is taken from a bigger number, so it takes away more than the first one added. That's why changes in a row <b>multiply</b>: $1.2 \times 0.8 = 0.96$.</p>` },
    { type: 'mcq', skill: 'Percentages', q: R`The price of a bike was &#36;200. The price was increased by $10\%$, and then the new price was decreased by $10\%$. What is the final price of the bike?`, answer: 1, hint: 'Multiply by 1.1, then by 0.9.',
      choices: [ch(R`&#36;180`, R`This only applies the decrease.`), ch(R`&#36;198`, R`Right. $200 \times 1.1 = 220$, then $220 \times 0.9 = 198$.`), ch(R`&#36;200`, R`The two changes don't cancel, because the decrease is taken from &#36;220, not &#36;200.`), ch(R`&#36;220`, R`This stops after the increase.`)] },
    { type: 'text', html: R`<p><b>When Desmos is faster.</b> Some questions hide the percent: the same $p\%$ goes up and then down, and you're told only where the price ended. By hand that's an equation with $p^2$ in it. In Desmos, you type the price after both changes and let the graph find $p$.</p>` },
    { type: 'video', src: 'assets/sat/percentdesmos', caption: 'Watch: let Desmos find the percent' },
    { type: 'desmos', expressions: [R`y=100\left(1+\frac{x}{100}\right)\left(1-\frac{x}{100}\right)`, 'y=96'], bounds: { left: -5, right: 55, bottom: 60, top: 105 } },
    { type: 'input', skill: 'Percentages', q: R`Your turn, in Desmos. The price of a &#36;200 jacket was raised by $p\%$. Then the new price was lowered by $p\%$. The final price was &#36;182. What is the value of $p$?`,
      answers: ['30'], numeric: true, placeholder: 'p', hint: R`In the graph above, change 100 to 200 and 96 to 182. Then click where the graphs cross.`,
      why: R`The crossing is at $x = 30$, so $p = 30$. Check: $200 \times 1.3 = 260$, and $260 \times 0.7 = 182$. ✓`,
      mistakes: [{ answer: '9', why: R`That's $\frac{p^2}{100}$, not $p$. The price fell by &#36;18, which is $9\%$ of &#36;200. Click the crossing in Desmos instead.` }, { answer: '-30', why: R`Desmos shows two crossings, at $-30$ and $30$. A percent you raise the price by is positive.` }] },
    { type: 'callout', kind: 'tip', title: 'Pick 100', html: R`<p>When a question has no starting number ("$x$ is $30\%$ greater than $y$..."), pretend the start is $100$. Percents of $100$ are easy, and the answer comes out as a percent.</p>` },

    { type: 'break', title: 'The harder questions' },
    { type: 'text', html: R`<p>The SAT's harder questions use the same ideas with words that trick you. Read these slowly:</p>
<ul>
  <li><b>"Increased by $300\%$"</b> means $\times 4$: you keep the whole $100\%$ and add $300\%$. But <b>"$300\%$ of"</b> means $\times 3$.</li>
  <li><b>"$a$ is $40\%$ less than $b$"</b> means $a = 0.6b$, not $a = 0.4b$.</li>
  <li><b>Two percents from different groups</b> can't be averaged unless the groups are the same size. Count people instead.</li>
</ul>` },
    { type: 'mcq', skill: 'Percentages', q: R`The positive number $k$ is increased by $250\%$, and the new number is $126$. What number is $k$?`, answer: 1, hint: 'Increased by 250% keeps the whole 100% too. What is the multiplier?',
      idea: 'Increasing by p% multiplies by 1 + p/100, even when p is bigger than 100.',
      choices: [ch(R`$31.5$`, R`This is $126 \div 4$. "Increased by $250\%$" is $100\% + 250\% = 350\%$, so divide by $3.5$.`), ch(R`$36$`, R`Right. The result is $350\%$ of $k$: $3.5k = 126$, so $k = 36$. Check: $250\%$ of $36$ is $90$, and $36 + 90 = 126$.`), ch(R`$50.4$`, R`This divides by $2.5$. That forgets the original $100\%$ that you keep.`), ch(R`$441$`, R`This increases $126$ again. Work backward: divide.`)] },
    { type: 'mcq', skill: 'Percentages', q: R`A bakery sold $60$ muffins on Monday. On Tuesday, it sold $150\%$ more muffins than on Monday. On Wednesday, it sold $40\%$ fewer muffins than on Tuesday. How many muffins did the bakery sell on Wednesday?`, answer: 2, hint: 'Find Tuesday first. 150% more than 60 means 60 × 2.5.',
      choices: [ch(R`$36$`, R`This takes $40\%$ off Monday's $60$ and skips Tuesday.`), ch(R`$60$`, R`This is $40\%$ of Tuesday's count. "$40\%$ fewer" leaves $60\%$ of it.`), ch(R`$90$`, R`Right. Tuesday: $2.5 \times 60 = 150$. Wednesday: $0.6 \times 150 = 90$.`), ch(R`$150$`, R`That's Tuesday. One more step: Wednesday is $40\%$ fewer than Tuesday.`)] },
    { type: 'multi', skill: 'Percentages', q: 'Select every statement that is true.', hint: 'Try each one with a starting value of 100.',
      choices: [
        { text: 'A 50% increase followed by a 50% decrease ends below where it started.', correct: true, why: R`$100 \times 1.5 \times 0.5 = 75$.` },
        { text: 'Increasing a number by 100% doubles it.', correct: true, why: R`$\times (1 + 1) = \times 2$.` },
        { text: '"25% less than x" is 0.25x.', correct: false, why: R`$25\%$ less leaves $75\%$: $0.75x$.` },
        { text: 'If 20% of a group of 100 and 40% of a group of 300 signed up, then 30% of everyone signed up.', correct: false, why: R`Count people: $20 + 120 = 140$ of $400$, which is $35\%$. The bigger group pulls it toward $40\%$.` },
      ] },
  ],
  practice: { test: 'SAT', section: 'math', skills: ['Percentages'] },
};
