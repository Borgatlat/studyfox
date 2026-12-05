// Review: due flashcards and today's new ones, rated Again, Hard, Good or Easy. The same schedule as the website
// (js/srs.js, js/cards-data.js), so a card reviewed here isn't due again on the site, and the other way round.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../../components/AppText';
import FlipCard from '../../../components/FlipCard';
import ModalBar from '../../../components/ModalBar';
import { Button, buzz, Icon } from '../../../components/ui';
import { getSet, isStarred, starAt } from '../../../lib/cards';
import { deckCounts, deckProg, deckQueue, NEW_PER_DAY, nextDue, nextText, rateCard } from '../../../lib/shared';
import { useStore } from '../../../lib/store-hooks';
import { type, useColors } from '../../../lib/theme';

export default function Review() {
  useStore(); // progress synced from the website shows up here
  const c = useColors();
  const ins = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = getSet(id)!;
  const [flipped, setFlipped] = useState(false);
  const [done, setDone] = useState(0);
  const now = Date.now();
  const queue = deckQueue(s, now);
  const { ids, p } = deckProg(s, now);
  const cid = queue[0], i = cid ? ids.indexOf(cid) : -1, e = cid ? p.cards[cid] : null;
  const left = queue.length;

  const rate = (grade: number) => {
    if (!cid) return;
    buzz(grade >= 3);
    rateCard(s, cid, grade);
    setDone((n) => n + 1);
    setFlipped(false);
  };

  if (!cid) {
    const n = deckCounts(s, now), next = nextDue(ids, p, now);
    return (
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <ModalBar title={s.title} />
        <View style={{ flex: 1, justifyContent: 'center', padding: 24, gap: 12 }}>
          <View style={{ alignSelf: 'center' }}><Icon name="checkCircle" size={56} color={c.tint} /></View>
          <Text style={[type.title1, { color: c.label, textAlign: 'center' }]}>{done ? 'All caught up' : 'Nothing due right now'}</Text>
          <Text style={[type.body, { color: c.label2, textAlign: 'center', marginBottom: 12 }]}>
            {done ? `You reviewed ${done} card${done === 1 ? '' : 's'}. ` : ''}
            {next ? `The next card comes back ${new Date(next).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}.` : ''}
            {n.fresh && !n.ready ? ` That’s ${NEW_PER_DAY} new cards for today, so the rest wait for tomorrow.` : ''}
          </Text>
          <Button title="Practice every card" kind="tinted" onPress={() => router.replace(`/study/${encodeURIComponent(s.id)}`)} />
          <Text style={[type.footnote, { color: c.label2, textAlign: 'center' }]}>Practice doesn’t change when cards come back.</Text>
        </View>
      </View>
    );
  }

  const grades: [string, number, string][] = [['Again', 1, c.bad], ['Hard', 2, c.warn], ['Good', 3, c.good], ['Easy', 4, c.tint]];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ModalBar title={`${left} to go`} progress={done + left ? done / (done + left) : 1} />
      <Text style={[type.footnote, { color: c.label2, textAlign: 'center', textTransform: 'uppercase', letterSpacing: 0.6 }]}>{!e ? 'New card' : e.s === 'learn' ? 'Learning' : 'Review'}</Text>
      <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12 }}>
        <FlipCard key={cid + done} front={s.cards[i].t} back={s.cards[i].d} flipped={flipped} onFlip={() => setFlipped(!flipped)} hint="Tap to see the answer"
          starred={isStarred(s, i)} onStar={() => starAt(s, i)} style={{ flex: 1, height: undefined }} />
      </View>
      <View style={{ paddingHorizontal: 16, paddingTop: 18, paddingBottom: ins.bottom + 14, gap: 10 }}>
        {flipped ? (
          <>
            <Text style={[type.subhead, { color: c.label2, textAlign: 'center' }]}>How well did you know it?</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {grades.map(([label, g, color]) => (
                <Pressable key={g} accessibilityRole="button" accessibilityLabel={`${label}, comes back in ${nextText(e, g, now)}`} onPress={() => rate(g)}
                  style={({ pressed }) => ({ flex: 1, minHeight: 64, borderRadius: 16, borderWidth: 2, borderColor: color, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', gap: 2, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
                  <Text style={[type.headline, { color }]}>{label}</Text>
                  <Text style={[type.footnote, { color: c.label2 }]}>{nextText(e, g, now)}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : (
          <Button title="Show answer" onPress={() => setFlipped(true)} />
        )}
      </View>
    </View>
  );
}
