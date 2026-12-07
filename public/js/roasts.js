// Roast lines. Each key has English lines and Hinglish lines (key + 'H').
// Hinglish lines are only used when the chat itself is in Hinglish (see S.hi in analyze.js).
// {n} is replaced with a person's name.
export const ROASTS = {
  intro: ['This is basically a part-time job.', 'Your phones need a holiday.', 'Your screen time report is crying.',
    'Battery: 2%. Chat: still going.', 'HR would like a word.', 'Imagine putting this energy into a group project.', 'Group chat or full-time employment?',
    'Everyone here knows that notification sound by heart.', 'Do not let your landlord see this.'],
  introH: ['Kaam ke beech mein bhi group chalta rehta hai.', 'Data pack ka poora paisa vasool.', 'Yeh group kabhi offline nahi jaata.', 'Itna toh Doordarshan bhi nahi chalta tha.'],

  talker: ['{n} is why this chat has a pulse.', "{n} is basically the group's podcast.", "Someone get {n} a bigger keyboard.", "{n} doesn't text. {n} broadcasts.",
    '{n} shares the thought while it is still warm.', "{n}'s thumbs deserve a pension.",
    '{n} keeps the conversation going, solo if needed.', 'The group chat is just {n} with guests.'],
  talkerH: ['{n} ka keyboard overtime pe chal raha hai.', '{n} ke bina group adhoora hai.', '{n} ke bina group sunsaan ho jaata.', '{n} ki awaaz hi is group ki pehchaan hai.'],

  ghost: ['Reads everything. Speaks when it counts.', 'Here for the moments that matter.', '{n} has achieved inner peace.', '{n} saves it all up for the big one.',
    '{n} reads every word. Replies to the ones that need it.', 'Two ticks, every time. {n} never misses a thing.', '{n} is here for the good bits, and knows which they are.',
    'Quiet, but never missed a thing.', '{n} has mastered the timely appearance.', 'Somewhere, {n} is reading this and smiling.'],
  ghostH: ['Padhta sab hai, bolta tab hai jab zaroori ho.', '{n} ka ek message, poore din ka highlight.', '{n} aaye, baat banayi, nikal gaye.', '{n} kam bolta hai, par sunta sab hai.'],

  night: ['Sleep is a suggestion here.', 'Your circadian rhythm filed a complaint.', "Nothing good happens after 2 AM. Except this chat, apparently.",
    '3 AM thoughts, shared live.', 'Owls take notes from this chat.', 'Your phone brightness at 3 AM: blinding.', 'Tomorrow-you will scroll back and laugh.'],
  nightH: ['Neend kis chidiya ka naam hai?', 'Raat ke 3 baje bhi full on.'],
  morning: ['Morning people. Rare and suspicious.', 'Good morning images incoming.', 'Up before the sun, texting already.', 'Coffee first. Chat at the same time.', 'Sending "good morning" before brushing teeth.'],
  morningH: ['Subah subah itni energy kahan se?', 'Suprabhat wala group.'],
  afternoon: ['Busy at work, clearly.', 'Productivity: 0. Chat: 100.', 'Your manager can see your screen, by the way.', 'Lunch break that never ended.', 'Meetings on mute. Chat on full volume.'],
  afternoonH: ['Office ki chai break, group ke naam.', 'Boss ko pata chal gaya toh?'],
  evening: ['Prime time gossip hours.', 'Chai, sunset and gossip.', 'Better than any TV serial.', 'Peak drama, every evening.', 'Home from work, straight to the gossip.'],
  eveningH: ['Shaam ki chai, full gossip.', 'Saas bahu serial se zyada drama.'],

  fast: ['Phone glued to hand.', 'Replies before you hit send.', 'Typing… already.', 'Probably sleeps holding the phone.', 'Notifications on. Always.'],
  fastH: ['Notification ka intezaar nahi karta.', 'Reply karne mein PhD.'],
  slow: ['Carrier pigeon energy.', 'Replies by post.', 'Will reply in the next financial year.', 'Fashionably late, every single time.', 'Reply loading… still loading.'],
  slowH: ['Padh liya, reply soch raha hai.', 'Reply aayega, kabhi na kabhi.'],

  revival: ['Professional defibrillator.', 'Keeps this chat from ever going quiet.', "The chat's emergency contact.", '"Anyone around?" And suddenly, everyone is.',
    'Never lets a good silence go to waste.', 'CPR certified, group chat edition.', 'Breaking awkward silences since day one.', 'The group chat alarm clock.'],
  revivalH: ['Inke aate hi group jaag jaata hai.', 'Group chalta hai, inki wajah se.'],

  words: ['You all say this way too much.', 'Twelve words, and all of them land.', 'Certified catchphrase factory.', 'Copy. Paste. Repeat.',
    'Your keyboards autocomplete this now.', 'Same words, new day.', 'The dictionary could learn a few things here.'],
  wordsH: ['Yehi line is group ki pehchaan ban gayi.', 'Yeh shabd ab group ka trademark hai.'],

  media: ["Single-handedly fills everyone's storage.", 'Phone storage full? Thank this one.', 'Forwarded many times, every time.', 'Gallery: 90% this person.', 'Speaks fluent forward.'],
  mediaH: ['Gallery ka dushman.', 'Har achhi photo yahan pahunchti hai.'],
  deleted: ['The draft was good too.', 'Second drafts only.', 'Editing like a pro.', 'Typo fixed. Standards upheld.', 'Rewritten, and better for it.'],
  deletedH: ['Pehle socha, phir bheja.', 'Dobara likha, aur behtar likha.'],
  clean: ['Not one deleted message. Suspicious.', 'Zero deletes. Either honest or very careful.', 'No deleted messages. Saints, or very good typists.', 'Every typo preserved forever. Brave.'],
  cleanH: ['Ek bhi delete nahi? Kamaal hai.'],
  bigday: ['Somebody please explain what happened.', 'Either a wedding, a fight, or a big match.', 'Someone said "quick question". It was not quick.',
    'Nobody did any work that day.', 'One small announcement. Hundreds of replies.', 'The day someone asked "anyone free?"'],
  bigdayH: ['Us din kya hua tha? Sach batao.', 'Kisi ne "ek baat bolu?" bola tha.', 'Us din kisi ne kaam nahi kiya.'],
  emoji: ['This emoji has done more talking than some members.', 'Says a lot about this group. Mostly good things.', 'Used so much it should get royalties.', 'Your keyboards have a favourite, and it shows.'],
  emojiH: ['Is emoji ko bhi salary milni chahiye.', 'Keyboard ka sabse mehnati button.'],
  noemoji: ['Not a single emoji. Impressive discipline.', 'Emoji-free. Very corporate.', 'All words, no decoration.', 'Straight to the point, always.', 'This chat communicates in full stops.'],
  noemojiH: ['Bina emoji ke? Kaise?'],
};

// Slang lines, used only when the chat itself uses slang (see S.young in analyze.js).
export const YOUNG = {
  intro: ['This chat has no off switch, fr.', 'This chat ate and left no crumbs.', 'Screen time: astronomical.'],
  talker: ['If yapping were a sport, {n} would be captain.', '{n}: main character, zero breaks.', '{n} said "let me cook" and never stopped.'],
  ghost: ['{n} pulls up once and it hits different.', '{n} is lowkey the main character of silence.'],
  night: ['3 AM yapping sessions, again.', 'Sleep schedule: delulu.'],
  words: ['One phrase, running the whole group, fr.'],
  revival: ['Brings the chat back to life, no cap.'],
};

// Grown-up lines, used only when the chat looks like a 40s-and-up group (see S.grown in analyze.js):
// good-morning wishes, blessings, "noted", birthdays. Warm, never about age itself.
export const GROWN = {
  intro: ['More messages than a wedding planning group.', 'The good morning messages alone could fill an album.', 'This group has seen more forwards than the post office.', 'Phone memory: full. Hearts: fuller.'],
  talker: ['{n} could run a news channel from this group.', "{n}: the group's official spokesperson.", '{n} answers "good morning" with a full newspaper.', '{n} types faster than most people talk.'],
  ghost: ['{n} sends one thumbs up, and it means a lot.', '{n} only appears for birthdays. Respect.', "{n} is the group's silent well-wisher.", '{n} is busy, but never forgets the group.'],
  morning: ['Good morning before the milk arrives.', 'Sunrise, tea, and fourteen flower pictures.', 'The good morning shift starts at 6 AM sharp.'],
  night: ['Still awake after 11 PM. Rebels.', 'Long past bedtime. Very long past.', 'Late-night chats, then "why am I so tired?"'],
  media: ['Good morning flowers, delivered daily.', 'Forwarded as received. Many, many times.', 'The official family photo archive.'],
  words: ['"Noted" and "thanks" doing all the heavy lifting.', 'Polite to the end. Every single message.'],
  revival: ['Revives the group with "good morning". Every day.', "The group's morning alarm."],
  fast: ['Replies faster than the kids do.', 'Reading glasses on, reply sent.'],
  slow: ['Replies after finishing the newspaper.', 'Will reply after lunch. And a short nap.'],
  bigday: ['A birthday, clearly. Two hundred "happy birthday"s.', 'Somebody shared good news. Everyone said congratulations. Twice.'],
  emoji: ['The folded hands are doing a lot of work here.', 'Emojis chosen with care, used generously.'],
  planner: ['Organises the get-together. Every single year.'], hype: ['Replies "very nice 👍" to everything, and means every one.'],
  essay: ['Writes messages like letters. With regards.'], deleter: ['"This message was deleted." The mystery continues.'],
  detective: ['Asks "who is this?" whenever a new number joins.'], lurker: ['Reads with morning tea. Never misses a post.'],
  regular: ['Says good morning, and means it.'], artist: ['Folded hands, flowers and a sunrise. Every morning.'],
  owl: ['Up late and up early. Somehow both.'], starter: ['Says good morning first. The group follows.'],
};

// One-liners for the personal card and player cards, by role.
export const ROLE_ROASTS = {
  talker: ['You are the group chat.', 'Main character. Every single day.', 'Your thumbs need a holiday.', 'You think out loud, and the group is better for it.'],
  talkerH: ['Aapke bina group mein sannaata ho jaata.'],
  ghost: ['You read every message, even the long ones.', 'Watching quietly is a skill.', 'Mysterious, and worth the wait.', 'You speak once a season, like a prophet.'],
  ghostH: ['Kam bolte ho, par sahi bolte ho.'],
  owl: ['Your best ideas arrive at 3 AM.', 'Sleep is for people with fewer opinions.', 'Night shift, unpaid.', 'The moon is your coworker.'],
  owlH: ['Raat ko jaagna, din mein sona. Classic.'],
  fast: ['Faster than the notification.', 'Read receipts fear you.', 'You reply before the message is finished.', 'Thumbs: Formula 1.'],
  fastH: ['Reply aapka, speed post se bhi tez.'],
  starter: ['You bring the chat back to life.', 'Silence is your enemy.', 'The group defibrillator.', 'Always the first "hello??"'],
  starterH: ['Group chalane ki zimmedari aapki.'],
  media: ['A museum of forwards.', "Everyone's storage is full because of you.", 'Picture this: more pictures.', 'You communicate in memes.'],
  mediaH: ['Good morning photo specialist.'],
  deleter: ['Delete key, worn smooth.', 'Typed. Improved. Sent.', 'Every message, a polished final draft.', 'Second drafts, every day.'],
  deleterH: ['Soch samajh ke bhejte hain. Hamesha.'],
  hype: ['Laughs at everything. Truly supportive.', 'Your 😂 keeps this group alive.', 'Professional audience member.', 'Hype first, questions later.'],
  hypeH: ['Har joke ko aapki hansi mil jaati hai.'],
  essay: ['Paragraphs, because one word would not do it justice.', 'Texts like a novelist.', 'Your messages have chapters.', 'Writes letters, not texts.'],
  essayH: ['Aapke message, poori kahani ke saath.'],
  planner: ['Makes the plans everyone else forgets to.', 'The group calendar in human form.', 'Asks "when?" so nobody else has to.', 'Organiser-in-chief, rain or shine.'],
  plannerH: ['Plan inka, baaki sab bas haan bolte hain.'],
  detective: ['So many questions.', 'Needs answers, and usually gets them.', 'Asks "why?" with love.', 'The group journalist.'],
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
  talker: 'Turns a quiet day into a conversation.',
  ghost: 'Always there when it actually matters.',
  owl: 'The friend you can call at 3 AM.',
  fast: 'Never leaves anyone hanging.',
  starter: 'The reason this group still exists.',
  media: "Archivist of the group's best moments.",
  deleter: 'Thinks before sending. Always.',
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
  talker: 'start a podcast', ghost: 'make one message count', owl: 'text you at 3 AM', fast: 'reply before you finish typing',
  starter: 'wake the chat up on a slow day', media: 'fill your phone storage', deleter: 'type, delete, retype',
  hype: 'laugh at your worst joke', essay: 'send a paragraph', planner: 'make the plan (and the backup plan)',
  detective: 'ask "wait, what happened?"', artist: 'reply only in emoji', lurker: 'know exactly what happened', regular: 'actually show up on time',
};
