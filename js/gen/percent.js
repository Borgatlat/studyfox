// SAT Math "Percentages" questions (docs/SAT_MATH_PLAN.md). Three levels, six kinds of question at each level, so a
// student learns the idea and not one template. Every wrong choice is a real mistake, and its "why" names it.
// Written by StudyFox. The kinds follow the question types the SAT uses; no question text is taken from a real test.
import { W, T, money, num } from '../util.js';

const PCT = (v) => `${num(v)}%`;
const round = (v) => Math.round(v * 100) / 100;
const spr = (v) => ({ accept: [v], display: String(v) });
/** Money with cents when it has them: $62.50, never $62.5. */
const M = (v) => money(v, Number.isInteger(round(v)) ? 0 : 2);
/** "a" or "an" before a number: an 8, an 11, an 18, an 80, an 800, an 11,000. */
const aan = (n) => (/^(8|1[18](\D|$)|1[18],\d{3}(\D|$))/.test(String(n)) ? 'an' : 'a');

/** Four choices sorted low to high, the right one and three real mistakes. Decimals are fine. */
function sortedMC(r, correct, wrongs, fmt, whole = false) {
  const items = [{ v: round(correct), why: '' }];
  for (const w of r.shuffle(wrongs)) {
    const v = round(w.v);
    // `whole`: the answer counts people or things, so a wrong choice like 366.67 would give itself away.
    if (!isFinite(v) || v < 0 || (whole && !Number.isInteger(v)) || items.some((i) => i.v === v)) continue;
    items.push({ v, why: w.why });
    if (items.length === 4) break;
  }
  for (let k = 2; items.length < 4; k++) { const v = round(correct * k); if (!items.some((i) => i.v === v)) items.push({ v, why: 'Check it: put this number back into the question. It does not fit.' }); }
  items.sort((a, b) => a.v - b.v);
  if (fmt === M && items.some((i) => !Number.isInteger(i.v))) fmt = (v) => money(v, 2); // all with cents, or none
  return { choices: items.map((i) => fmt(i.v)), answer: items.findIndex((i) => i.v === round(correct)), why: items.map((i) => i.why) };
}
/** Four expression choices in random order. */
function exprMC(r, correct, wrongs) {
  const all = r.shuffle([{ s: correct, why: '' }, ...r.shuffle(wrongs).slice(0, 3)]);
  return { choices: all.map((x) => T(x.s)), answer: all.findIndex((x) => x.s === correct), why: all.map((x) => x.why) };
}
const NAMES = ['Priya', 'Mateo', 'Jun', 'Leila', 'Owen', 'Sofia', 'Kwame', 'Elena', 'Ravi', 'Hana'];

// ---------- Level 1: one step ----------
const L1 = [
  // Percent of a number, in a story.
  (r) => {
    const story = r.pick([
      ['picked {N} apples at an orchard. A neighbor got {p}% of the apples. How many apples did the neighbor get?', 'apples'],
      ['A school library has {N} books. Of these books, {p}% are graphic novels. How many graphic novels does the library have?', 'graphic novels'],
      ['A survey asked {N} students how they get to school, and {p}% of them said they ride a bike. How many of the students ride a bike?', 'students'],
      ['A bakery made {N} rolls on Saturday and sold {p}% of them before noon. How many rolls were sold before noon?', 'rolls'],
    ]);
    let N, p, v;
    do { N = r.pick([60, 80, 120, 160, 240, 300, 400, 450, 600, 750, 800, 1200]); p = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 65]); v = (N * p) / 100; } while (!Number.isInteger(v) || v === N - v);
    const n = r.pick(NAMES), text = story[0].startsWith('picked') ? `${n} ${story[0]}` : story[0];
    return {
      shape: 'percent-of',
      stem: text.replace('{N}', num(N)).replace('{p}', p).replace('{n}', n),
      mc: sortedMC(r, v, [W(N - v, `That's how many are left, the other ${100 - p}%.`), W(v * 10, 'The decimal point moved one place too far. A percent is out of 100, so divide by 100, not 10.'), W(N / p, `This divides ${num(N)} by ${p}. A percent of a number means multiply by the percent as a decimal.`), W(p, `This is the percent itself, not ${p}% of ${num(N)}.`)], num, true),
      spr: spr(v),
      expl: `${p}% means ${p} out of every 100, so multiply by ${T(`\\frac{${p}}{100} = ${p / 100}`)}: ${T(`${p / 100} \\times ${N} = ${v}`)}. Sense check: ${p}% is ${p < 50 ? 'less than half' : 'more than half'}, and ${num(v)} is ${p < 50 ? 'less' : 'more'} than half of ${num(N)}.`,
    };
  },
  // What percent is the part of the whole?
  (r) => {
    const [whole, part, ask] = r.pick([['bolts a factory made in one day', 'were the long size', 'What percentage of the bolts were the long size?'], ['votes cast in a school election', 'were for the winning candidate', 'What percentage of the votes were for the winning candidate?'], ['songs in a playlist', 'are under three minutes long', 'What percentage of the songs are under three minutes long?'], ['seeds planted in a test field', 'sprouted within a week', 'What percentage of the seeds sprouted within a week?']]);
    let B, p;
    do { B = r.pick([200, 250, 400, 500, 800, 1500, 2000, 40000, 60000, 250000]); p = r.pick([12, 18, 22, 35, 44, 64, 72, 78, 85, 92]); } while (!Number.isInteger((B * p) / 100));
    const A = (B * p) / 100;
    return {
      shape: 'what-percent',
      stem: `Of the ${num(B)} ${whole}, ${num(A)} ${part}. ${ask}`,
      mc: sortedMC(r, p, [W(100 - p, "That's the percent of the others, the part that was not counted."), W(p / 10, 'The decimal point is in the wrong place. Multiply the fraction by 100 to get a percent.'), W(Math.round((100 * A) / (B - A)), 'This compares the part with the rest. A percent of the whole divides by the whole.'), W(Math.min(99, p + 10), 'Close, but check the division again.')], PCT),
      spr: spr(p),
      expl: `Part ÷ whole, times 100: ${T(`\\frac{${A}}{${B}} \\times 100 = ${p}`)}. So ${p}%. A quick check: ${p}% of ${num(B)} is ${T(`${p / 100} \\times ${B} = ${A}`)}.`,
    };
  },
  // Read a table.
  (r) => {
    const set = r.pick([{ title: 'Favorite lunch', who: 'students', cats: ['Pasta', 'Tacos', 'Salad', 'Soup'] }, { title: 'How members get to the gym', who: 'members', cats: ['Car', 'Bus', 'Bike', 'Walk'] }, { title: 'Type of pet', who: 'pet owners', cats: ['Dog', 'Cat', 'Fish', 'Bird'] }]);
    const T0 = r.pick([60, 80, 120, 140, 160, 180, 200, 240]);
    let ps;
    do { ps = [r.int(2, 9), r.int(2, 9), r.int(2, 9)].map((x) => x * 5); } while (100 - ps[0] - ps[1] - ps[2] < 10);
    ps.push(100 - ps[0] - ps[1] - ps[2]);
    const counts = ps.map((p) => (p * T0) / 100), k = r.int(0, 3), p = ps[k], c = counts[k];
    const table = `<table class="data"><thead><tr><th>${set.title}</th><th>Number of ${set.who}</th></tr></thead><tbody>${set.cats.map((x, i) => `<tr><th>${x}</th><td>${counts[i]}</td></tr>`).join('')}<tr><th>Total</th><td>${T0}</td></tr></tbody></table>`;
    const other = (k + 1) % 4;
    return {
      shape: 'table-percent',
      stem: `${table}The table shows the results of a survey of ${T0} ${set.who}. What percent of the ${set.who} chose ${set.cats[k].toLowerCase()}?`,
      mc: sortedMC(r, p, [W(c, `${c} is the number of ${set.who}, not the percent. Divide by the total, ${T0}.`), W(100 - p, `That's the percent who did not choose ${set.cats[k].toLowerCase()}.`), W(ps[other], `That's the percent for ${set.cats[other].toLowerCase()}. Read the row for ${set.cats[k].toLowerCase()}.`), W(Math.round((100 * c) / (T0 - c)), `This divides by everyone else. A percent of the ${set.who} divides by all ${T0}.`)], PCT),
      spr: spr(p),
      expl: `${c} of the ${T0} ${set.who} chose ${set.cats[k].toLowerCase()}. ${T(`\\frac{${c}}{${T0}} \\times 100 = ${p}`)}, so ${p}%.`,
    };
  },
  // Price after one discount.
  (r) => {
    const P = r.pick([40, 60, 80, 120, 150, 200, 250, 320]), p = r.pick([10, 15, 20, 25, 30, 40]), S = (P * (100 - p)) / 100;
    const item = r.pick(['pair of headphones', 'backpack', 'video game', 'jacket', 'skateboard']);
    return {
      shape: 'one-discount',
      stem: `A ${item} has a regular price of ${money(P)}. During a sale, the price is reduced by ${p}%. What is the sale price, in dollars?`,
      mc: sortedMC(r, S, [W((P * p) / 100, `That's how much you save, the ${p}% discount. Subtract it from ${money(P)}.`), W(P - p, `This takes away ${p} dollars, not ${p}%. ${p}% of ${M(P)} is ${M((P * p) / 100)}.`), W((P * (100 + p)) / 100, `This adds ${p}%. A reduced price is lower than the regular price.`)], M),
      spr: spr(S),
      expl: `Paying ${100 - p}% of the price is the same as taking ${p}% off. ${T(`${(100 - p) / 100} \\times ${P} = ${S}`)}, so the sale price is ${M(S)}.`,
    };
  },
  // How many are left after a percent is removed.
  (r) => {
    let N, p;
    do { N = r.pick([200, 300, 400, 500, 600, 800, 900, 1200]); p = r.pick([15, 20, 25, 35, 40, 55, 60, 70]); } while (!Number.isInteger((N * p) / 100));
    const used = (N * p) / 100, left = N - used;
    const [what, did] = r.pick([['tickets for a concert', 'were sold in the first hour'], ['bottles of water at a race', 'were handed out by noon'], ['flyers for a club fair', 'were given out on Monday']]);
    return {
      shape: 'percent-left',
      stem: `A club had ${num(N)} ${what}. Of these, ${p}% ${did}. How many of the ${what.split(' ')[0]} were left?`,
      mc: sortedMC(r, left, [W(used, `That's how many ${did.replace(/^were /, 'were ')}, the ${p}%. The question asks how many were left.`), W(N - p, `This takes away ${p}, not ${p}%.`), W((N * (100 - p)) / 1000, 'The decimal point moved one place too far.')], num, true),
      spr: spr(left),
      expl: `If ${p}% are gone, ${100 - p}% are left. ${T(`${(100 - p) / 100} \\times ${N} = ${left}`)}. Or: ${p}% of ${num(N)} is ${num(used)}, and ${T(`${N} - ${used} = ${left}`)}.`,
    };
  },
  // Which expression is p percent of x?
  (r) => {
    const p = r.pick([3, 6, 8, 12, 15, 24, 35, 45, 70]), v = r.pick(['x', 'n', 'k', 'w']), dec = num(p / 100);
    return {
      shape: 'percent-expression',
      stem: `Which of these is equal to ${p}% of ${T(v)}?`,
      mc: exprMC(r, `${dec}${v}`, [W(`${p}${v}`, `This is ${p} times ${T(v)}, which is ${p * 100}% of it.`), W(`${num(p / 10)}${v}`, 'The decimal point is in the wrong place. Divide the percent by 100, not 10.'), W(`${v} + ${dec}`, 'This adds a number to it. A percent of a number means multiply.'), W(`\\frac{${v}}{${p}}`, `This divides by ${p}. Multiply by ${T(`\\frac{${p}}{100}`)} instead.`)].map((w) => ({ s: w.v, why: w.why }))),
      expl: `"Percent" means "per hundred", so ${p}% is ${T(`\\frac{${p}}{100} = ${dec}`)}, and "of" means multiply: ${T(`${dec}${v}`)}. Pick a number to check: if ${T(`${v} = 100`)}, ${p}% of it should be ${p}, and ${T(`${dec} \\times 100 = ${p}`)}.`,
    };
  },
];

// ---------- Level 2: two steps, or working backward ----------
const L2 = [
  // Percent change.
  (r) => {
    let O, p, up;
    do { O = r.pick([40, 50, 80, 120, 160, 200, 250, 400, 500]); p = r.pick([10, 15, 20, 25, 30, 40, 60]); up = r.chance(0.5); } while (!Number.isInteger((O * p) / 100));
    const N = O + (up ? 1 : -1) * (O * p) / 100, d = Math.abs(N - O);
    const [thing, unit] = r.pick([['The number of members in a chess club', ''], ['The price of a monthly phone plan', 'dollars'], ['The number of visitors to a museum in one day', ''], ['The weight of a puppy, in ounces,', '']]);
    const show = (v) => (unit ? money(v) : num(v));
    return {
      shape: 'percent-change',
      stem: `${thing} changed from ${show(O)} to ${show(N)}. By what percent did it ${up ? 'increase' : 'decrease'}?`,
      mc: sortedMC(r, p, [W((100 * d) / N, `This divides by the new value, ${show(N)}. A percent change always divides by the starting value.`), W(d, `${show(d)} is the amount of the change, not the percent. Divide it by the starting value.`), W((100 * N) / O, `This is the new value as a percent of the old one. ${up ? 'Subtract 100' : 'Subtract it from 100'} to get the change.`), W((10 * d) / O, 'The decimal point is in the wrong place. Multiply the fraction by 100.')], PCT),
      spr: spr(p),
      expl: `Percent change = ${T('\\frac{\\text{new} - \\text{old}}{\\text{old}} \\times 100')}. The change is ${show(d)}, and the starting value is ${show(O)}: ${T(`\\frac{${d}}{${O}} \\times 100 = ${p}`)}. So it ${up ? 'increased' : 'decreased'} by ${p}%. Always divide by where it <b>started</b>.`,
    };
  },
  // Original price before a discount.
  (r) => {
    let P, p;
    do { P = r.pick([40, 60, 80, 90, 120, 150, 180, 240]); p = r.pick([10, 20, 25, 30, 40, 50]); } while (!Number.isInteger((P * (100 - p)) / 100));
    const S = (P * (100 - p)) / 100, item = r.pick(['tent', 'pair of running shoes', 'desk lamp', 'guitar']);
    return {
      shape: 'original-before-discount',
      stem: `After ${aan(p)} ${p}% discount, the sale price of a ${item} is ${money(S)}. What was the price before the discount, in dollars?`,
      mc: sortedMC(r, P, [W((S * (100 + p)) / 100, `This adds ${p}% of the sale price. But the ${p}% was taken from the original price, which is bigger.`), W(S + p, `This adds ${p} dollars back. The discount was ${p}%, not ${p} dollars.`), W((S * 100) / p, `This divides by ${p / 100}. The sale price is the ${100 - p}% that is left, so divide by ${(100 - p) / 100}.`), W(S / (1 + p / 100), `This divides by ${num(1 + p / 100)}, as if ${p}% had been added. It was taken away, so divide by ${num(1 - p / 100)}.`), W((S * (100 - p)) / 100, `This takes ${p}% off again. Work backward instead: the sale price is ${100 - p}% of the original.`)], M),
      spr: spr(P),
      expl: `The sale price is ${100 - p}% of the original: ${T(`${(100 - p) / 100}x = ${S}`)}. Divide: ${T(`x = \\frac{${S}}{${(100 - p) / 100}} = ${P}`)}. Check: ${p}% of ${M(P)} is ${M((P * p) / 100)}, and ${M(P)} − ${M((P * p) / 100)} = ${M(S)}. You can also plug in each choice and take ${p}% off.`,
    };
  },
  // Value before an increase.
  (r) => {
    let x, p;
    do { x = r.pick([40, 60, 80, 120, 150, 200, 240, 300]); p = r.pick([5, 10, 20, 25, 40, 50, 60]); } while (!Number.isInteger((x * (100 + p)) / 100));
    const V = (x * (100 + p)) / 100, [when, noun] = r.pick([['This year a town has', 'residents'], ['This season a youth soccer league has', 'players'], ['This month a streaming channel has', 'subscribers']]);
    return {
      shape: 'before-increase',
      stem: `${when} ${num(V)} ${noun}, which is ${p}% more than it had a year earlier. How many ${noun} did it have a year earlier?`,
      mc: sortedMC(r, x, [W((V * (100 - p)) / 100, `This takes ${p}% of ${num(V)} away. But the ${p}% was added to the earlier, smaller number.`), W(V - p, `This subtracts ${p}, not ${p}%.`), W((V * 100) / p, `This divides by ${p / 100}. The new number is ${100 + p}% of the old one, so divide by ${(100 + p) / 100}.`), W((V * 100) / (100 - p), `This divides by ${num(1 - p / 100)}, as if the number had gone down. It went up, so divide by ${num(1 + p / 100)}.`)], num, true),
      spr: spr(x),
      expl: `${p}% more means ${100 + p}% of the earlier number: ${T(`${(100 + p) / 100}x = ${V}`)}, so ${T(`x = \\frac{${V}}{${(100 + p) / 100}} = ${x}`)}. Check: ${p}% of ${num(x)} is ${num((x * p) / 100)}, and ${num(x)} + ${num((x * p) / 100)} = ${num(V)}.`,
    };
  },
  // Two changes in a row.
  (r) => {
    const [p, q] = r.pick([[20, 25], [25, 20], [50, 20], [10, 10], [40, 25], [20, 10], [25, 40], [30, 10], [60, 50]]), P = r.pick([40, 60, 80, 120, 200, 240]);
    const fin = round(P * (1 + p / 100) * (1 - q / 100));
    return {
      shape: 'two-changes',
      stem: `The price of a jacket was ${money(P)}. The price was increased by ${p}%, and then the new price was decreased by ${q}%. What is the final price of the jacket, in dollars?`,
      mc: sortedMC(r, fin, [W(P * (1 + (p - q) / 100), `You can't just combine the percents to ${p - q >= 0 ? '+' : '−'}${Math.abs(p - q)}%. The decrease is taken from the new, higher price.`), W(P, 'An increase and then a decrease do not cancel out, because they are taken from different prices.'), W(P * (1 + p / 100), 'This stops after the increase. Apply the decrease too.'), W(P * (1 - q / 100), 'This skips the increase and only applies the decrease.')], M),
      spr: spr(fin),
      expl: `Each change multiplies by its own factor, so do them in order: ${T(`${P} \\times ${(1 + p / 100).toFixed(2)} = ${round(P * (1 + p / 100))}`)}, then ${T(`${round(P * (1 + p / 100))} \\times ${(1 - q / 100).toFixed(2)} = ${fin}`)}. You can't add ${T(`+${p}\\%`)} and ${T(`-${q}\\%`)}, because the second change is taken from a different price.`,
    };
  },
  // Tax and tip.
  (r) => {
    const S = r.pick([40, 48, 60, 64, 80, 120]), t = r.pick([5, 6, 8, 10]), q = r.pick([15, 18, 20]);
    const tot = round(S * (1 + (t + q) / 100));
    return {
      shape: 'tax-and-tip',
      stem: `The food on a restaurant bill costs ${money(S)}. ${aan(t) === 'an' ? 'An' : 'A'} ${t}% sales tax is added, and ${aan(q)} ${q}% tip is figured on the cost of the food only, before tax. What is the total amount paid, in dollars?`,
      mc: sortedMC(r, tot, [W(S * (1 + t / 100) * (1 + q / 100), `This figures the tip on the price with tax. The tip is ${q}% of the food only.`), W((S * (t + q)) / 100, "That's only the tax and the tip. Add the food too."), W(S * (1 + t / 100), 'This forgets the tip.'), W(S + t + q, `This adds ${t} and ${q} dollars, not percents.`)], M),
      spr: spr(tot),
      expl: `Both extras are percents of the same ${money(S)}, so they add: ${t}% + ${q}% = ${t + q}%. ${T(`${S} \\times ${num(1 + (t + q) / 100)} = ${tot}`)}. The total is ${M(tot)}.`,
    };
  },
  // Which expression gives the new amount?
  (r) => {
    const p = r.pick([4, 6, 12, 15, 18, 25, 35]), up = r.chance(0.5), v = r.pick(['p', 'c', 'm']), f = num(up ? 1 + p / 100 : 1 - p / 100);
    const thing = up ? r.pick(['The rent for an apartment is', 'A city\'s population is']) : r.pick(['The value of a used car is', 'The price of a laptop is']);
    return {
      shape: 'change-expression',
      stem: `${thing} ${T(v)}. It ${up ? 'increases' : 'decreases'} by ${p}%. Which expression gives the new ${thing.includes('population') ? 'population' : thing.includes('rent') ? 'rent' : thing.includes('car') ? 'value' : 'price'}?`,
      mc: exprMC(r, `${f}${v}`, [
        { s: `${num(p / 100)}${v}`, why: `This is only the ${p}% change, not the new amount.` },
        { s: `${v} ${up ? '+' : '-'} ${p}`, why: `This ${up ? 'adds' : 'subtracts'} ${p}, not ${p}%.` },
        { s: `${num(up ? 1 - p / 100 : 1 + p / 100)}${v}`, why: `This is a ${p}% ${up ? 'decrease' : 'increase'}. Check the direction.` },
        { s: `${num(up ? 1 + p / 1000 : 1 - p / 1000)}${v}`, why: `This is a ${num(p / 10)}% change. Divide the percent by 100, not 1,000.` },
      ]),
      expl: `The new amount is the whole (100%) ${up ? 'plus' : 'minus'} ${p}%, which is ${up ? 100 + p : 100 - p}% of ${T(v)}: ${T(`${f}${v}`)}. Pick a number to check: if ${T(`${v} = 100`)}, the new amount should be ${up ? 100 + p : 100 - p}.`,
    };
  },
];

// ---------- Level 3: like the harder second module ----------
const L3 = [
  // A huge percent increase, then work back.
  (r) => {
    const P = r.pick([150, 250, 400, 900, 1200, 1500, 1900, 2400]), x = r.pick([12, 16, 20, 24, 36, 40, 48, 60]), V = (x * (100 + P)) / 100, v = r.pick(['k', 'n', 'w']);
    return {
      shape: 'big-increase-back',
      stem: `The positive number ${T(v)} is increased by ${num(P)}%, and the new number is ${num(V)}. What number is ${T(v)}?`,
      mc: sortedMC(r, x, [W((V * 100) / P, `This divides by ${num(P / 100)}. Increasing by ${num(P)}% keeps the original 100% too, so the result is ${num(100 + P)}% of ${T(v)}.`), W((V * (100 + P)) / 100, 'This increases the result again. Work backward: divide.'), W(V - P, `This subtracts ${num(P)}. A ${num(P)}% increase is a multiplication, not an addition.`), W((V * P) / 100, `This is ${num(P)}% of the result. Work backward from the result: it is ${num(100 + P)}% of ${T(v)}.`), W(V * 100 / (100 + P / 10), `This divides by ${num(1 + P / 1000)}. The decimal point moved: ${num(P)}% is ${num(P / 100)}.`)], num),
      spr: spr(x), preferSpr: true,
      expl: `Increasing by ${num(P)}% means you keep the whole number (100%) and add ${num(P)}% more, so the result is ${num(100 + P)}% of ${T(v)}: ${T(`${num((100 + P) / 100)}${v} = ${V}`)}. Divide: ${T(`${v} = ${x}`)}. The trap is dividing by ${num(P / 100)}, which forgets the original 100%.`,
    };
  },
  // A chain: one count goes up q% from a known start, then the next goes down p% from that.
  (r) => {
    let C, q, p, b, a;
    do { C = r.pick([40, 50, 60, 80, 120, 200, 240]); q = r.pick([50, 150, 200, 250, 300, 400]); p = r.pick([25, 30, 40, 60, 75]); b = (C * (100 + q)) / 100; a = (b * (100 - p)) / 100; } while (!Number.isInteger(b) || !Number.isInteger(a));
    const S = r.pick([
      { who: 'A bakery', it: 'it', past: 'sold', base: 'sell', thing: 'muffins', when: ['on Monday', 'on Tuesday', 'on Wednesday'], L: ['Monday', 'Tuesday', 'Wednesday'] },
      { who: 'A new phone app', it: 'it', past: 'had', base: 'have', thing: 'users', when: ['in its first month', 'in its second month', 'in its third month'], L: ['the first month', 'the second month', 'the third month'] },
      { who: 'A player', it: 'they', past: 'scored', base: 'score', thing: 'points', when: ['in the first round', 'in the second round', 'in the third round'], L: ['the first round', 'the second round', 'the third round'] },
    ]);
    const cap = (t) => t[0].toUpperCase() + t.slice(1), [L0, L1, L2] = S.L;
    return {
      shape: 'percent-chain',
      stem: `${S.who} ${S.past} ${num(C)} ${S.thing} ${S.when[0]}. ${cap(S.when[1])}, ${S.it} ${S.past} ${q}% more ${S.thing} than ${S.when[0]}. ${cap(S.when[2])}, ${S.it} ${S.past} ${p}% fewer ${S.thing} than ${S.when[1]}. How many ${S.thing} did ${S.who.toLowerCase().replace(/^a /, 'the ')} ${S.base} ${S.when[2]}?`,
      mc: sortedMC(r, a, [W((((C * q) / 100) * (100 - p)) / 100, `This uses ${q}% of ${num(C)} for ${L1}. "${q}% more" means ${num(100 + q)}% of ${num(C)}.`), W((b * p) / 100, `This is ${p}% of the count for ${L1}. "${p}% fewer" leaves ${100 - p}% of it.`), W((C * (100 + q - p)) / 100, 'This adds and subtracts the percents. Each one is taken from a different number, so multiply the factors.'), W(b, `That's the count for ${L1}. One more step: ${L2} has ${p}% fewer.`), W((C * (100 - p)) / 100, `This takes ${p}% off ${num(C)} and skips ${L1}.`)], num, true),
      spr: spr(a), preferSpr: true,
      expl: `Work from the number you know, one step at a time. ${cap(L1)}: ${q}% more than ${num(C)} is ${T(`${num(1 + q / 100)} \\times ${C} = ${b}`)}. ${cap(L2)}: ${p}% fewer than ${num(b)} is ${T(`${num(1 - p / 100)} \\times ${b} = ${a}`)}.`,
    };
  },
  // Three prices, each compared with the next: the first is what percent of the last?
  (r) => {
    const [p, q, ans] = r.pick([[25, 20, 100], [50, 20, 120], [20, 25, 90], [40, 50, 70], [60, 25, 120], [30, 50, 65], [10, 50, 55]]);
    const [X, Y, Z] = r.pick([['a jacket', 'a shirt', 'a pair of boots'], ['a bike', 'a scooter', 'a skateboard'], ['a desk', 'a chair', 'a bookcase'], ['a tent', 'a sleeping bag', 'a backpack']]);
    const the = (t) => t.replace(/^an? /, 'the '), cap = (t) => t[0].toUpperCase() + t.slice(1);
    return {
      shape: 'percent-of-percent',
      stem: `At a store, ${X} costs ${p}% more than ${Y}, and ${Y} costs ${q}% less than ${Z}. The price of ${the(X)} is what percent of the price of ${the(Z)}?`,
      mc: sortedMC(r, ans, [W(100 + p - q, "Percent changes multiply, they don't add. Multiply the two factors."), W(100 - p + q, 'This adds and subtracts the percents with the signs swapped. Multiply the factors instead.'), W(p + q, 'This adds the two percents. Multiply the factors.'), W(100 * (1 + p / 100) * (q / 100), `This prices ${the(Y)} at ${q}% of ${the(Z)}. "${q}% less" leaves ${100 - q}% of the price.`), W(100 - q, `That's ${the(Y)} as a percent of ${the(Z)}. One more step: ${the(X)} costs ${p}% more than ${the(Y)}.`)], PCT),
      spr: spr(ans), preferSpr: true,
      expl: `Pick a price of &#36;100 for ${the(Z)}. Then ${the(Y)} costs ${T(`${num(1 - q / 100)} \\times 100 = ${100 - q}`)} dollars, and ${the(X)} costs ${T(`${num(1 + p / 100)} \\times ${100 - q} = ${ans}`)} dollars. So ${the(X)} is ${ans}% of the price of ${the(Z)}. ${cap('picking 100 works on any "what percent of" question.')}`,
    };
  },
  // The same percent up, then down: find the percent.
  (r) => {
    const p = r.pick([10, 20, 30, 40, 50, 60]), O = r.pick([100, 200, 400, 500, 800, 1000]), F = round(O * (1 - (p * p) / 10000));
    return {
      shape: 'same-percent-up-down',
      stem: `A store raised the price of ${aan(O)} ${money(O)} item by ${T('p')} percent. Later, it lowered the new price by ${T('p')} percent. The final price was ${money(F)}. What is the value of ${T('p')}?`,
      mc: sortedMC(r, p, [W((100 * (O - F)) / O, `${num((100 * (O - F)) / O)}% is how much the price fell overall, not ${T('p')}.`), W(p * 2, 'Check it: raise and lower the price by this percent. The final price comes out too low.'), W(p / 2, 'Check it: raise and lower the price by this percent. The final price comes out too high.'), W((50 * (O - F)) / O, `This splits the overall drop of ${num((100 * (O - F)) / O)}% in half. But the two changes don't just add up.`), W(p + 10, 'Check it: raise and lower the price by this percent. The final price comes out too low.')], num),
      spr: spr(p), preferSpr: true,
      expl: `Up then down by ${T('p')}% multiplies by ${T('(1 + \\frac{p}{100})(1 - \\frac{p}{100}) = 1 - \\frac{p^2}{10000}')}. So ${T(`${O}(1 - \\frac{p^2}{10000}) = ${F}`)}, which gives ${T(`\\frac{p^2}{10000} = ${num((O - F) / O)}`)} and ${T(`p = ${p}`)}. Faster: try the choices. ${M(O)} up ${p}% is ${M(O * (1 + p / 100))}, and down ${p}% from there is ${M(F)}.`,
    };
  },
  // Markup, then a discount: the selling price as a percent of cost.
  (r) => {
    const [m, d] = r.pick([[50, 20], [60, 25], [40, 25], [100, 40], [80, 25], [50, 10], [25, 20], [100, 30]]), ans = round(100 * (1 + m / 100) * (1 - d / 100));
    return {
      shape: 'markup-discount',
      stem: `A shop sets the price of a lamp ${m}% above what the lamp cost the shop. Later, the lamp is sold at ${d}% off that price. The selling price is what percent of the cost to the shop?`,
      mc: sortedMC(r, ans, [W(100 + m - d, `This combines the percents to ${m - d >= 0 ? '+' : ''}${m - d}%. The ${d}% is taken from the higher, marked-up price.`), W(m - d, 'This is a change, not the selling price as a percent of cost. Add the whole 100% back.'), W(round(100 * (1 + m / 100) * (d / 100)), `This is the size of the discount (${M(round((100 + m) * d / 100))} on a ${money(100)} cost), not the selling price.`), W(100 - d, `This forgets the ${m}% markup and only takes ${d}% off.`), W(100 + m, `That's the marked price. Then ${d}% comes off it.`)], PCT),
      spr: spr(ans), preferSpr: true,
      expl: `Pick a cost of ${money(100)}. Marked up ${m}%: ${money(100 + m)}. Then ${d}% off: ${T(`${100 + m} \\times ${num(1 - d / 100)} = ${ans}`)}. So the selling price is ${ans}% of the cost.`,
    };
  },
  // Two groups of different sizes: the combined percent.
  (r) => {
    let n1, n2, p1, p2, tot;
    do { n1 = r.pick([100, 200, 300, 400]); n2 = r.pick([100, 200, 300, 600]); p1 = r.pick([10, 20, 30, 40, 60]); p2 = r.pick([20, 40, 50, 70, 80]); tot = (100 * (n1 * p1 + n2 * p2)) / 100 / (n1 + n2); } while (n1 === n2 || p1 === p2 || !Number.isInteger(tot));
    return {
      shape: 'combined-groups',
      stem: `At one school, ${p1}% of the ${n1} juniors and ${p2}% of the ${n2} seniors signed up for a science fair. What percent of the juniors and seniors together signed up?`,
      mc: sortedMC(r, tot, [W((p1 + p2) / 2, `This averages ${p1}% and ${p2}%. The groups are different sizes, so count people instead.`), W(p1 + p2, 'Percents of different groups can\'t be added.'), W((100 * (n1 * p1 + n2 * p2)) / 100 / Math.max(n1, n2), 'This divides by one group only. Divide by everyone in both groups.'), W((n1 * p2 + n2 * p1) / (n1 + n2), 'This matches each percent with the wrong group. Read which percent goes with the juniors.')], PCT),
      spr: spr(tot), preferSpr: true,
      expl: `Count people. Juniors: ${T(`${p1 / 100} \\times ${n1} = ${(n1 * p1) / 100}`)}. Seniors: ${T(`${p2 / 100} \\times ${n2} = ${(n2 * p2) / 100}`)}. Together: ${(n1 * p1 + n2 * p2) / 100} of ${n1 + n2}, and ${T(`\\frac{${(n1 * p1 + n2 * p2) / 100}}{${n1 + n2}} \\times 100 = ${tot}`)}. So ${tot}%. Averaging ${p1}% and ${p2}% only works when the groups are the same size.`,
    };
  },
];

export const PERCENT = {
  key: 'psda.percent',
  sat: { domain: 'Problem-Solving and Data Analysis', skill: 'Percentages' },
  act: { domain: 'Integrating Essential Skills', skill: 'Percentages' },
  shapes: { 1: L1.length, 2: L2.length, 3: L3.length },
  gen(r, d) {
    const list = d <= 1 ? L1 : d === 2 ? L2 : L3;
    return list[r.int(0, list.length - 1)](r);
  },
};
