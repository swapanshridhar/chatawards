// Picks the cards that go into a video. Videos are kept to about 25 seconds: short enough that
// people watch to the end and that it downloads quickly on mobile data, with each card on screen
// long enough to read. Every card stays available as an image and in the fullscreen player.
export const VIDEO_CARDS = 7;

// Story cards: always open on the intro (so a stranger knows what they're watching) and close on
// the awards card. In between, in this order of preference, whichever exist for this group.
const STORY_PICKS = ['you', 'talker', 'ghost', 'likely', 'night', 'persona', 'emoji', 'words', 'revival', 'speed', 'bigday', 'evidence'];

// Players: your own card first, then one per award in award order, so every award winner is in the
// video (the quiet Legend included) rather than only the most active members.
const ROLE_ORDER = ['talker', 'ghost', 'owl', 'fast', 'starter', 'media', 'deleter', 'hype', 'essay', 'planner', 'detective', 'artist', 'lurker', 'regular'];

export function pickForVideo(style, cards, S, me = '') {
  if (cards.length <= VIDEO_CARDS) return cards;
  if (style === 'players') return pickPlayers(cards, S, me);
  return pickStories(cards);
}

function pickStories(cards) {
  const has = k => cards.some(c => c.key === k);
  const first = has('intro') ? ['intro'] : [], last = has('awards') ? ['awards'] : [];
  const middle = STORY_PICKS.filter(has).slice(0, VIDEO_CARDS - first.length - last.length);
  const keep = new Set([...first, ...middle, ...last]);
  // Keep the cards in their story order, so the video still tells the story in sequence.
  return cards.filter(c => keep.has(c.key));
}

function pickPlayers(cards, S, me) {
  const person = c => S.people.find(p => `player-${p.rank}` === c.key);
  const rank = c => { const p = person(c); return p && p.n === me ? -1 : p ? ROLE_ORDER.indexOf(p.role) : 99; };
  return [...cards].sort((a, b) => rank(a) - rank(b)).slice(0, VIDEO_CARDS);
}
