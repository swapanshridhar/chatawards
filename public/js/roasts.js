// Roast lines. Each key has English lines and Hinglish lines (key + 'H').
// Hinglish lines are only used when the chat itself is in Hinglish (see S.hi in analyze.js).
// {n} is replaced with a person's name.
export const ROASTS = {
  intro: ['This is basically a part-time job.', 'Your phones need a holiday.', 'Your screen time report is crying.',
    'Battery: 2%. Chat: still going.', 'HR would like a word.', 'Imagine putting this energy into the gym.', 'Group chat or full-time employment?',
    'The notification sound is now a trauma trigger.', 'Do not let your landlord see this.'],
  introH: ['Kisi ka kaam dhanda hai ya nahi?', 'Data pack ka poora paisa vasool.', 'Bhai, offline bhi ek duniya hai.', 'Itna toh Doordarshan bhi nahi chalta tha.'],

  talker: ['{n}, are you okay?', "{n} is basically the group's podcast.", "Someone take {n}'s keyboard away.", "{n} doesn't text. {n} broadcasts.",
    '{n} has never had an unsent thought.', "{n}'s thumbs deserve a pension.",
    '{n} replies to their own messages. Often.', 'The group chat is just {n} with guests.'],
  talkerH: ['{n} ka keyboard overtime pe chal raha hai.', 'Bas kar {n}, saans le le.', '{n} ke bina group sunsaan ho jaata.', '{n}, thoda chup bhi reh liya karo.'],

  ghost: ['Reads everything. Says nothing.', 'Technically still in the group.', '{n} has achieved inner peace.', "{n}, blink twice if you're okay.",
    '{n} left us on read. Professionally.', 'Seen ✓✓. Replied: never.', '{n} is here for the memes, not the conversation.',
    'Quiet, but never missed a thing.', '{n} muted this chat in 2019.', 'Somewhere, {n} is reading this and still not replying.'],
  ghostH: ['Online dikhta hai, reply nahi karta.', '{n} ka phone sirf decoration hai kya?', '{n} bhai, zinda ho?', '{n} sirf "seen" karne aata hai.'],

  night: ['Sleep is a suggestion here.', 'Your circadian rhythm filed a complaint.', "Nothing good happens after 2 AM. Except this chat, apparently.",
    '3 AM thoughts, shared live.', 'Owls look at this chat and feel lazy.', 'Your phone brightness at 3 AM: blinding.', 'Tomorrow-you will regret this.'],
  nightH: ['Neend kis chidiya ka naam hai?', 'Raat ke 3 baje bhi full on.'],
  morning: ['Morning people. Rare and suspicious.', 'Good morning images incoming.', 'Up before the sun, texting already.', 'Coffee first. Chat at the same time.', 'Sending "good morning" before brushing teeth.'],
  morningH: ['Subah subah itni energy kahan se?', 'Suprabhat wala group.'],
  afternoon: ['Busy at work, clearly.', 'Productivity: 0. Chat: 100.', 'Your manager can see your screen, by the way.', 'Lunch break that never ended.', 'Meetings on mute. Chat on full volume.'],
  afternoonH: ['Office mein kaam kam, chat zyada.', 'Boss ko pata chal gaya toh?'],
  evening: ['Prime time gossip hours.', 'Chai, sunset and gossip.', 'Better than any TV serial.', 'Peak drama, every evening.', 'Home from work, straight to the gossip.'],
  eveningH: ['Shaam ki chai, full gossip.', 'Saas bahu serial se zyada drama.'],

  fast: ['Phone glued to hand.', 'Replies before you hit send.', 'Typing… already.', 'Probably sleeps holding the phone.', 'Notifications on. Always.'],
  fastH: ['Notification ka intezaar nahi karta.', 'Reply karne mein PhD.'],
  slow: ['Carrier pigeon energy.', 'Replies by post.', 'Will reply in the next financial year.', 'Fashionably, permanently late.', 'Reply loading… still loading.'],
  slowH: ['Seen kar ke bhool gaya.', 'Reply aayega, kabhi na kabhi.'],

  revival: ['Professional defibrillator.', 'Keeps the chat alive. Barely.', "The chat's emergency contact.", '"Hello? Anyone alive?" Every. Single. Time.',
    'Cannot handle a quiet group.', 'CPR certified, group chat edition.', 'Breaking awkward silences since day one.', 'The group chat alarm clock.'],
  revivalH: ['Silence se dushmani hai.', 'Zinda hai sab? Haan, thanks to this one.'],

  words: ['You all say this way too much.', 'A vocabulary of twelve words, used well.', 'Certified catchphrase factory.', 'Copy. Paste. Repeat.',
    'Your keyboards autocomplete this now.', 'Same words, new day.', 'The dictionary has given up on you.'],
  wordsH: ['Ek hi baat kitni baar?', 'Naye shabd seekho, please.'],

  media: ["Single-handedly fills everyone's storage.", 'Phone storage full? Thank this one.', 'Forwarded many times, every time.', 'Gallery: 90% this person.', 'Communicates exclusively in forwards.'],
  mediaH: ['Gallery ka dushman.', 'Har photo bhejna zaroori hai kya?'],
  deleted: ['We saw.', 'Second drafts only.', 'Editing like a pro.', 'Typo fixed. Probably.', 'Deleted, but never forgotten.'],
  deletedH: ['Kya chhupa rahe ho?', 'Delete kiya, par sabne padh liya.'],
  clean: ['Not one deleted message. Suspicious.', 'Zero deletes. Either honest or very careful.', 'No deleted messages. Saints, or very good typists.', 'Every typo preserved forever. Brave.'],
  cleanH: ['Ek bhi delete nahi? Kamaal hai.'],
  bigday: ['Somebody please explain what happened.', 'Either a wedding, a fight, or a big match.', 'Someone said "quick question". It was not quick.',
    'Nobody did any work that day.', 'One small announcement. Hundreds of replies.', 'The day someone asked "anyone free?"'],
  bigdayH: ['Us din kya hua tha? Sach batao.', 'Kisi ne "ek baat bolu?" bola tha.', 'Us din kisi ne kaam nahi kiya.'],
  emoji: ['This emoji has done more talking than some members.', 'Says a lot about this group. Mostly good things.', 'Used so much it should get royalties.', 'Your keyboards have a favourite, and it shows.'],
  emojiH: ['Is emoji ko bhi salary milni chahiye.', 'Keyboard ka sabse mehnati button.'],
  noemoji: ['Not a single emoji. Are you all accountants?', 'Emoji-free. Very corporate.', 'All words, no feelings.', 'Emotionally unavailable, in writing.', 'This chat communicates in full stops.'],
  noemojiH: ['Bina emoji ke? Kaise?'],
};

// Slang lines, used only when the chat itself uses slang (see S.young in analyze.js).
export const YOUNG = {
  intro: ['Somebody touch grass.', 'This chat ate and left no crumbs.', 'Screen time: unhinged.'],
  talker: ['If yapping were a sport, {n} would be captain.', '{n}: main character, zero breaks.', '{n} said "let me cook" and never stopped.'],
  ghost: ['{n} has left the chat (spiritually).', '{n} is lowkey the main character of silence.'],
  night: ['3 AM yapping sessions, again.', 'Sleep schedule: delulu.'],
  words: ['The vocabulary is lowkey limited, fr.'],
  revival: ['Brings the chat back from the dead, no cap.'],
};

// Grown-up lines, used only when the chat looks like a 40s-and-up group (see S.grown in analyze.js):
// good-morning wishes, blessings, "noted", birthdays. Warm, never about age itself.
export const GROWN = {
  intro: ['More messages than a wedding planning group.', 'The good morning messages alone could fill an album.', 'This group has seen more forwards than the post office.', 'Phone memory: full. Hearts: fuller.'],
  talker: ['{n} could run a news channel from this group.', "{n}: the group's official spokesperson.", '{n} answers "good morning" with a full newspaper.', '{n} types faster than most people talk.'],
  ghost: ['{n} replies with one thumbs up. Once a year.', '{n} only appears for birthdays. Respect.', "{n} is the group's silent well-wisher.", '{n} is busy. Very busy. Always busy.'],
  morning: ['Good morning before the milk arrives.', 'Sunrise, tea, and fourteen flower pictures.', 'The good morning shift starts at 6 AM sharp.'],
  night: ['Still awake after 11 PM. Rebels.', 'Long past bedtime. Very long past.', 'Late-night chats, then "why am I so tired?"'],
  media: ['Good morning flowers, delivered daily.', 'Forwarded as received. Many, many times.', 'The official family photo archive.'],
  words: ['"Noted" and "thanks" doing all the heavy lifting.', 'Polite to the end. Every single message.'],
  revival: ['Revives the group with "good morning". Every day.', "The group's morning alarm."],
  fast: ['Replies faster than the kids do.', 'Reading glasses on, reply sent.'],
  slow: ['Replies after finishing the newspaper.', 'Will reply after lunch. And a short nap.'],
  bigday: ['A birthday, clearly. Two hundred "happy birthday"s.', 'Somebody shared good news. Everyone said congratulations. Twice.'],
  emoji: ['The folded hands are doing a lot of work here.', 'Emojis chosen with care, used generously.'],
  planner: ['Organises the get-together. Every single year.'], hype: ['Replies "very nice 👍" to everything. So supportive.'],
  essay: ['Writes messages like letters. With regards.'], deleter: ['"This message was deleted." The mystery continues.'],
  detective: ['Asks "who is this?" whenever a new number joins.'], lurker: ['Reads with morning tea. Replies never.'],
  regular: ['Says good morning, and means it.'], artist: ['Folded hands, flowers and a sunrise. Every morning.'],
  owl: ['Up late and up early. Somehow both.'], starter: ['Says good morning first. The group follows.'],
};

// One-liners for the personal card and player cards, by role.
export const ROLE_ROASTS = {
  talker: ['You are the group chat.', 'Main character. Every single day.', 'Your thumbs need a holiday.', 'Never met a thought you did not send.'],
  talkerH: ['Bolne ka koi bill nahi aata, isliye.'],
  ghost: ['You read every message. We know.', 'Lurking is a lifestyle.', 'Mysterious. Or just busy.', 'You speak once a season, like a prophet.'],
  ghostH: ['Kabhi kabhi reply bhi kar diya karo.'],
  owl: ['Your best ideas arrive at 3 AM.', 'Sleep is for people with fewer opinions.', 'Night shift, unpaid.', 'The moon is your coworker.'],
  owlH: ['Raat ko jaagna, din mein sona. Classic.'],
  fast: ['Faster than the notification.', 'Read receipts fear you.', 'You reply before the message is finished.', 'Thumbs: Formula 1.'],
  fastH: ['Itni jaldi reply? Kaam nahi hai kya?'],
  starter: ['You bring the chat back from the dead.', 'Silence is your enemy.', 'The group defibrillator.', 'Always the first "hello??"'],
  starterH: ['Group ko zinda rakhne ka theka liya hai.'],
  media: ['A museum of forwards.', "Everyone's storage is full because of you.", 'Picture this: more pictures.', 'You communicate in memes.'],
  mediaH: ['Good morning photo specialist.'],
  deleter: ['Delete key, worn smooth.', 'Typed. Regretted. Deleted.', 'Every message, a polished final draft.', 'Second thoughts, every day.'],
  deleterH: ['Soch samajh ke bhejta hai. Eventually.'],
  hype: ['Laughs at everything. Truly supportive.', 'Your 😂 keeps this group alive.', 'Professional audience member.', 'Hype first, read later.'],
  hypeH: ['Har joke pe hasna zaroori hai.'],
  essay: ['Paragraphs where one word would do.', 'Texts like a novelist.', 'Your messages have chapters.', 'Writes letters, not texts.'],
  essayH: ['Itna lamba message? Summary bhejo.'],
  planner: ['Makes the plans. Nobody follows them.', 'The group calendar in human form.', 'Asks "when?" so nobody else has to.', 'Organiser of plans that get cancelled.'],
  plannerH: ['Plan banata hai, baaki cancel karte hain.'],
  detective: ['So many questions.', 'Needs answers. Gets none.', 'Asks "why?" with love.', 'The group journalist.'],
  detectiveH: ['Sawaal pe sawaal.'],
  artist: ['Speaks fluent emoji.', 'Why use words when 🫠 exists?', 'Your keyboard is 90% emoji.', 'Expressive. Very.'],
  artistH: ['Emoji ke bina baat hi nahi hoti.'],
  lurker: ['Quiet, but always there.', 'Reads it all. Says a little.', 'Low volume, high value.', 'The silent observer.'],
  lurkerH: ['Chupchaap sab dekhta hai.'],
  regular: ['Shows up. Says the thing. Leaves.', 'Solid. Dependable. Secretly the funniest.', 'The backbone of the group.', 'Neither loud nor silent. Perfectly balanced.'],
  regularH: ['Na zyada, na kam. Ekdum sahi.'],
};

// The nice half of the banter: one superpower per role.
export const PRAISE = {
  talker: 'Keeps this group alive, single-handedly.',
  ghost: 'Always there when it actually matters.',
  owl: 'The friend you can call at 3 AM.',
  fast: 'Never leaves anyone hanging.',
  starter: 'The reason this group still exists.',
  media: "Archivist of the group's best moments.",
  deleter: 'Thinks before sending. Eventually.',
  hype: 'Makes everyone feel funny.',
  essay: 'Actually explains things properly.',
  planner: 'The reason any trip actually happened.',
  detective: 'Genuinely curious about everyone.',
  artist: 'Says it with feeling, every time.',
  lurker: 'Reads every message. Loyal fan.',
  regular: 'The steady one everyone counts on.',
};

// "Most likely to…" superlatives, by role.
export const LIKELY = {
  talker: 'start a podcast', ghost: 'reply in 2027', owl: 'text you at 3 AM', fast: 'reply before you finish typing',
  starter: 'say "hello??" to an empty chat', media: 'fill your phone storage', deleter: 'type, delete, retype',
  hype: 'laugh at your worst joke', essay: 'send a paragraph', planner: 'make the plan (and the backup plan)',
  detective: 'ask "wait, what happened?"', artist: 'reply only in emoji', lurker: 'read this and not reply', regular: 'actually show up on time',
};
