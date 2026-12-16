import type { SorryThemeId } from "@/lib/interactive-card";

/**
 * Sorry-page themes + plea-stage copy (design §2.4/§2.5, D5 cute/playful,
 * D6 four themes). A theme is colour + motif + copy set; future interactive
 * plays (proposal/birthday) add their own copy sets against the same shell.
 *
 * Motifs are inline SVG paths (no emoji-as-icon in UI chrome). Expressive
 * emoji appear only inside card copy text, per D5.
 */

export type InteractiveTheme = {
  id: SorryThemeId;
  name: string;
  tagline: string;
  /** CSS custom properties applied to the receiver/creator preview shell. */
  vars: Record<string, string>;
  /** Decorative SVG motif path (24x24 viewBox), rendered as pattern/confetti-ish accents. */
  motifPath: string;
  envelopeLabel: string;
  pleaHeadline: string;
  yesLabel: string;
  /** Plea line shown at each No-attempt stage (index = attempts so far, capped). */
  pleaStages: string[];
  /** No-button label at each stage. Last entry is the surrender label. */
  noLabels: string[];
  celebrateHeadline: string;
};

const HEART =
  "M12 21s-7.5-4.9-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4h4C15 6.1 16.4 5 18.4 5c3.4 0 5.3 3.6 3.6 6.7C19.5 16.1 12 21 12 21z";
const STAR =
  "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z";
const SMILE =
  "M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zm-3.5-9a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zm7 0a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6zM12 18c2.4 0 4.4-1.3 5.4-3.2H6.6C7.6 16.7 9.6 18 12 18z";
const ROSE =
  "M12 22c-.6 0-1-.4-1-1v-6.2c-2.9-.5-5-3-5-6C6 5.5 8.7 3 12 3s6 2.5 6 5.8c0 3-2.1 5.5-5 6V21c0 .6-.4 1-1 1zM9.5 8.8c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5S13.4 6.3 12 6.3 9.5 7.4 9.5 8.8z";
const MOON =
  "M19.5 14.5A8 8 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z";
const SPARKLE =
  "M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z";

export const SORRY_THEMES: Record<SorryThemeId, InteractiveTheme> = {
  classic: {
    id: "classic",
    name: "Classic",
    tagline: "Warm teal & gold, sincere",
    vars: {
      "--ic-bg": "#e8f3ef",
      "--ic-card": "#ffffff",
      "--ic-ink": "#162420",
      "--ic-accent": "#0f6b62",
      "--ic-accent-dark": "#0a4e47",
      "--ic-gold": "#c2983b",
      "--ic-soft": "#f2f5f1",
    },
    motifPath: STAR,
    envelopeLabel: "A message for you",
    pleaHeadline: "I'm really sorry",
    yesLabel: "I accept your sorry",
    pleaStages: [
      "Will you forgive me?",
      "Are you sure? 🥺",
      "Please think again…",
      "My heart says you'll say yes 💛",
      "The No button is getting tired…",
      "Okay, it officially gives up 😅",
    ],
    noLabels: ["No", "Really?", "Think again", "Last chance", "You can't catch me", "Okay fine, I accept"],
    celebrateHeadline: "Forgiven! 🎉",
  },
  cute: {
    id: "cute",
    name: "Cute",
    tagline: "Soft pink, maximum pleading",
    vars: {
      "--ic-bg": "#fdeef4",
      "--ic-card": "#fffafc",
      "--ic-ink": "#3d2230",
      "--ic-accent": "#e2547e",
      "--ic-accent-dark": "#c23a64",
      "--ic-gold": "#f2a7bb",
      "--ic-soft": "#fbe3ec",
    },
    motifPath: HEART,
    envelopeLabel: "For someone special",
    pleaHeadline: "Pwease forgive me? 🥺",
    yesLabel: "Okay, I forgive you 💗",
    pleaStages: [
      "Will you forgive me?",
      "Are you sure?? 🥺🥺",
      "But I made this whole page for you…",
      "Look, even the button is running away!",
      "It's shrinking from sadness 😢",
      "See? Even No says yes now 💗",
    ],
    noLabels: ["No", "Really?", "Hmm…", "Think again", "Can't catch me!", "Okay fine, I accept"],
    celebrateHeadline: "Yayyy! Best day ever! 🎉",
  },
  funny: {
    id: "funny",
    name: "Funny",
    tagline: "Silly yellow, zero shame",
    vars: {
      "--ic-bg": "#fff6da",
      "--ic-card": "#fffdf4",
      "--ic-ink": "#33301a",
      "--ic-accent": "#d97706",
      "--ic-accent-dark": "#b45309",
      "--ic-gold": "#f59e0b",
      "--ic-soft": "#fef0c0",
    },
    motifPath: SMILE,
    envelopeLabel: "Official apology inside",
    pleaHeadline: "My bad. Like, really my bad.",
    yesLabel: "Fine, forgiven 😂",
    pleaStages: [
      "Forgive me? There's literally one correct answer.",
      "The button has been trained to dodge. Sorry.",
      "It's not me, it's the button. It has trust issues.",
      "You're chasing a button. Reflect on that.",
      "The button is now 40% smaller. Science.",
      "The button has filed for surrender 🏳️",
    ],
    noLabels: ["No", "Nope", "Try again", "Still no?", "Catch me lol", "Okay fine, I accept"],
    celebrateHeadline: "Forgiveness unlocked! 🏆",
  },
  romantic: {
    id: "romantic",
    name: "Romantic",
    tagline: "Deep rose, heartfelt",
    vars: {
      "--ic-bg": "#f9e8ea",
      "--ic-card": "#fffafa",
      "--ic-ink": "#38181d",
      "--ic-accent": "#a4133c",
      "--ic-accent-dark": "#800f2f",
      "--ic-gold": "#c9184a",
      "--ic-soft": "#f6d7dc",
    },
    motifPath: ROSE,
    envelopeLabel: "From my heart, for you",
    pleaHeadline: "I'm sorry, my love",
    yesLabel: "I forgive you ❤️",
    pleaStages: [
      "Will you forgive me?",
      "Are you sure? My heart is waiting…",
      "Every second without you feels longer.",
      "Even the No button doesn't believe you.",
      "It shrinks, like my pride already has.",
      "Love wins. It always does ❤️",
    ],
    noLabels: ["No", "Really?", "Think again", "Last chance", "You can't catch me", "Okay fine, I accept"],
    celebrateHeadline: "Thank you, my love ❤️",
  },
  midnight: {
    id: "midnight",
    name: "Midnight",
    tagline: "Calm indigo & starlight, deep",
    vars: {
      "--ic-bg": "#e9edf7",
      "--ic-card": "#ffffff",
      "--ic-ink": "#18213a",
      "--ic-accent": "#283c78",
      "--ic-accent-dark": "#1b2a57",
      "--ic-gold": "#d4a441",
      "--ic-soft": "#eef2fb",
    },
    motifPath: MOON,
    envelopeLabel: "A quiet apology",
    pleaHeadline: "I owe you a real apology",
    yesLabel: "I forgive you ✨",
    pleaStages: [
      "Can we make this right?",
      "I really mean every word…",
      "You deserve better than that.",
      "Still hoping for a second chance ✨",
      "Even the No button agrees with me…",
      "Peace restored ✨",
    ],
    noLabels: ["No", "Not yet", "Think again", "Almost…", "Too slow!", "Okay fine, I accept"],
    celebrateHeadline: "Thank you for forgiving me ✨",
  },
  bestie: {
    id: "bestie",
    name: "Bestie",
    tagline: "Warm sunset peach & chai truce",
    vars: {
      "--ic-bg": "#fdf0e6",
      "--ic-card": "#fffcf8",
      "--ic-ink": "#382118",
      "--ic-accent": "#c85a32",
      "--ic-accent-dark": "#9e4120",
      "--ic-gold": "#e5a345",
      "--ic-soft": "#fae5d4",
    },
    motifPath: SPARKLE,
    envelopeLabel: "Peace offering inside",
    pleaHeadline: "Bestie, I'm so sorry ☕",
    yesLabel: "Truce! Chai is on you ☕",
    pleaStages: [
      "Can we call a truce?",
      "Wait — I offered free chai!",
      "Don't stay mad at your favourite person 🥺",
      "Look how fast the No button is running…",
      "Fine, chai AND snacks. Deal?",
      "Besties forever, No button retired ☕",
    ],
    noLabels: ["No", "Still mad", "Hmm…", "Add snacks", "Can't click me!", "Okay fine, truce!"],
    celebrateHeadline: "Bestie truce official! ☕🎉",
  },
};

export const SORRY_PRESET_MESSAGES: { label: string; message: string; accept: string }[] = [
  {
    label: "Heartfelt",
    message:
      "I know I hurt you, and I'm truly sorry. You mean more to me than my ego, and I never want to be the reason behind your tears. Please forgive me?",
    accept: "Thank you for forgiving me. I promise to do better — and to make you smile again very soon.",
  },
  {
    label: "Cute & playful",
    message:
      "Oops. I messed up big time and my sorry-o-meter is at maximum. Please press the big friendly button and make everything okay again? 🥺",
    accept: "Yay! You're officially the best. Chai and snacks are on me, no arguments allowed ☕",
  },
  {
    label: "Best friend",
    message:
      "Hey bestie, I hated how that went and I'm really sorry. Life is way too boring when we're not talking — can we call a truce over chai?",
    accept: "Bestie truce accepted! Let's catch up soon — first round of chai is 100% on me ☕",
  },
  {
    label: "Partner ❤️",
    message:
      "I'm sorry for being stubborn earlier. Winning an argument means nothing if it makes you sad — you matter to me more than anything.",
    accept: "Thank you for forgiving me, my love. Big hug waiting for you ❤️",
  },
  {
    label: "Short & sweet",
    message: "I'm sorry. No excuses, just sorry. Can we start fresh?",
    accept: "Thank you. Fresh start, starting now — I won't waste it.",
  },
  {
    label: "Funny",
    message:
      "This is an official apology. I was wrong, you were right, and the No button below has been programmed to protect you from making the wrong choice 😅",
    accept: "Forgiveness accepted! Your prize: one (1) very grateful human, redeemable immediately.",
  },
];
