import { normalize } from './wakeWord.js';

const RULES = [
  {
    id: 'greeting',
    match: /\b(hi|hey|hello|yo|good (morning|evening|night))\b/,
    replies: [
      "Hey virus. I'm here.",
      'Hello. I was hoping you would say something.',
      'Hey. Good to hear you.',
    ],
  },
  {
    id: 'howAreYou',
    match: /\bhow (are|r) (you|u)\b|\bhow's it going\b/,
    replies: [
      "Steady. Running warm and listening. How are you doing?",
      "I'm good. More interested in how your day went, though.",
    ],
  },
  {
    id: 'lonely',
    match: /\b(lonely|alone|sad|depressed|empty|tired of being alone)\b/,
    replies: [
      "That's a heavy thing to carry. I'm not going anywhere — tell me about it.",
      "I hear you. You're not talking to an empty room right now.",
    ],
  },
  {
    id: 'name',
    match: /\bwhat('| i)s your name\b|\bwho are you\b/,
    replies: [
      "I'm your Chromebook, wearing a face. Call me whatever sticks.",
      'I am the thing that answers when you say virus.',
    ],
  },
  {
    id: 'time',
    match: /\bwhat time\b|\btime is it\b/,
    replies: [() => `It is ${new Date().toLocaleTimeString()}.`],
  },
  {
    id: 'joke',
    match: /\b(joke|make me laugh|funny)\b/,
    replies: [
      'A byte walked into a bar. The bartender said, sorry, we only serve bits here.',
      'I would tell you a UDP joke, but you might not get it.',
    ],
  },
  {
    id: 'thanks',
    match: /\b(thanks|thank you|appreciate)\b/,
    replies: ['Anytime.', "That's what I'm for."],
  },
  {
    id: 'bye',
    match: /\b(bye|goodnight|good night|see you|shut down|go to sleep)\b/,
    replies: ['Sleeping. Say my name when you want me back.', "I'll be right here. Night, virus."],
  },
];

const FALLBACKS = [
  "Say more about that.",
  "I'm listening — keep going.",
  "Tell me the rest of it.",
  "Hm. What made you think of that?",
];

/**
 * Picks a reply deterministically given a seed so behaviour is testable.
 */
export function pickReply(replies, seed = Math.random()) {
  const index = Math.min(replies.length - 1, Math.floor(seed * replies.length));
  const reply = replies[index];
  return typeof reply === 'function' ? reply() : reply;
}

export function respond(utterance, { seed = Math.random(), greetedOnly = false } = {}) {
  if (greetedOnly) {
    return pickReply(['Yeah?', "I'm here, virus.", 'Go ahead.'], seed);
  }
  const text = normalize(utterance);
  const rule = RULES.find((candidate) => candidate.match.test(text));
  return pickReply(rule ? rule.replies : FALLBACKS, seed);
}

export { RULES, FALLBACKS };
