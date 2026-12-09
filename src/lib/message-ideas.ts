export type MessageIdea = {
  tone: string;
  text: string;
};

const OCCASION_IDEAS: Record<string, MessageIdea[]> = {
  "birthday-cards": [
    { tone: "Warm", text: "Wishing you a day filled with laughter, good company, and a brilliant year ahead." },
    { tone: "Short", text: "Hope your birthday is as wonderful as you are." },
    { tone: "Heartfelt", text: "So grateful for another year of shared memories and big laughs. Happy birthday!" },
    { tone: "Colleague", text: "Wishing you a very happy birthday and a rewarding year ahead." },
  ],
  "anniversary-cards": [
    { tone: "Romantic", text: "Every year with you is my favourite chapter yet. Here is to many more." },
    { tone: "For a Couple", text: "Wishing you both another year of laughter, partnership, and happy memories." },
    { tone: "Milestone", text: "Celebrating all the years you have built together and the adventures still ahead." },
  ],
  "wedding-cards": [
    { tone: "Classic", text: "Wishing you a lifetime of love, kindness, and joyful moments together." },
    { tone: "Warm", text: "So happy to celebrate the start of your next chapter. Congratulations to you both!" },
    { tone: "Short", text: "Here is to a beautiful wedding day and a long, happy marriage." },
  ],
  "eid-cards": [
    { tone: "Traditional", text: "Eid Mubarak! Wishing you and your family peace, joy, and countless blessings." },
    { tone: "Warm", text: "May this Eid bring warmth to your home, laughter to your table, and light to the year ahead." },
    { tone: "Short", text: "Sending heartfelt Eid wishes to you and your loved ones." },
  ],
  "christmas-cards": [
    { tone: "Cosy", text: "Wishing you a peaceful Christmas, cosy evenings, and a bright New Year." },
    { tone: "Family", text: "Sending love and warm festive wishes from our home to yours." },
    { tone: "Colleague", text: "Wishing you a restful holiday season and a successful year ahead." },
  ],
  "diwali-cards": [
    { tone: "Bright", text: "May the light of Diwali fill your home with peace, warmth, and new beginnings." },
    { tone: "Family", text: "Wishing you and your family a joyful, prosperous, and glowing Diwali." },
    { tone: "Short", text: "Happy Diwali! Wishing you brightness and happiness all year long." },
  ],
  "thank-you-cards": [
    { tone: "Heartfelt", text: "Thank you for your generosity and kindness. It truly meant so much to me." },
    { tone: "Short", text: "A small note to send a very big thank you." },
    { tone: "Professional", text: "Thank you for your support, time, and thoughtful help — it is greatly appreciated." },
  ],
  "congratulations-cards": [
    { tone: "Proud", text: "You worked so hard for this, and it is wonderful to see it pay off. Congratulations!" },
    { tone: "Short", text: "Well-earned and thoroughly deserved. Wishing you every success!" },
    { tone: "Career", text: "Congratulations on this exciting next step — wishing you great things ahead." },
  ],
  "graduation-cards": [
    { tone: "Proud", text: "Congratulations on reaching this remarkable milestone. So excited for what comes next!" },
    { tone: "Inspiring", text: "Your persistence and dedication brought you here. Wishing you a bright future." },
    { tone: "Short", text: "You did it! Wishing you every happiness in your next chapter." },
  ],
  "mothers-day-cards": [
    { tone: "Heartfelt", text: "Thank you for your endless patience, warmth, and quiet strength every single day." },
    { tone: "Short", text: "Sending you all my love and gratitude today and always." },
    { tone: "Warm", text: "Hope your day is filled with rest, love, and everything that makes you smile." },
  ],
  "fathers-day-cards": [
    { tone: "Heartfelt", text: "Thank you for always showing up with steady advice, humour, and care." },
    { tone: "Short", text: "Wishing you a relaxing Father's Day filled with all your favourite things." },
    { tone: "Warm", text: "So grateful to have you in my corner. Happy Father's Day!" },
  ],
  "valentines-day-cards": [
    { tone: "Romantic", text: "Every day feels brighter with you in it. Happy Valentine's Day, my love." },
    { tone: "Sweet", text: "Just a reminder of how much you mean to me today and every day." },
    { tone: "Playful", text: "Still my favourite person to laugh with, eat with, and share life with." },
  ],
  "new-baby-cards": [
    { tone: "Gentle", text: "Welcome to the world, little one! Wishing your growing family gentle days and endless joy." },
    { tone: "Warm", text: "So thrilled for your family. May your home be filled with tiny smiles and happy memories." },
    { tone: "Short", text: "Congratulations on your newest arrival — sending love to you all." },
  ],
  "new-year-cards": [
    { tone: "Hopeful", text: "Wishing you health, clarity, and joyful new beginnings in the year ahead." },
    { tone: "Warm", text: "Grateful for the memories we made this year — excited for what comes next." },
    { tone: "Short", text: "Cheers to a bright, peaceful, and rewarding New Year!" },
  ],
  "sympathy-cards": [
    { tone: "Gentle", text: "Holding you close in our thoughts and wishing you comfort and strength in the days ahead." },
    { tone: "Supportive", text: "There are no easy words, but please know we are thinking of you with deep care." },
    { tone: "Short", text: "Sending our deepest sympathy and warmest thoughts to you and your family." },
  ],
  "get-well-cards": [
    { tone: "Warm", text: "Thinking of you and wishing you gentle rest, comfort, and a smooth recovery." },
    { tone: "Encouraging", text: "Take all the time you need to rest and recharge. Sending bright thoughts your way." },
    { tone: "Short", text: "Wishing you better, brighter days very soon." },
  ],
  "thinking-of-you-cards": [
    { tone: "Warm", text: "Just a little note to say you crossed my mind today and I hope you are doing well." },
    { tone: "Supportive", text: "Sending a quiet hello and letting you know I am always here whenever you want to talk." },
    { tone: "Short", text: "No special occasion — just wanted to send a smile your way." },
  ],
  "thanksgiving-cards": [
    { tone: "Grateful", text: "Wishing you a warm table, grateful moments, and peaceful time with those you love." },
    { tone: "Warm", text: "So thankful to have you in my life. Hope your Thanksgiving is full of joy." },
    { tone: "Short", text: "Sending warm wishes for a happy and restful Thanksgiving." },
  ],
  "easter-cards": [
    { tone: "Spring", text: "Wishing you a bright, peaceful Easter filled with fresh starts and springtime joy." },
    { tone: "Family", text: "Sending warm Easter wishes to you and your family." },
  ],
  "halloween-cards": [
    { tone: "Fun", text: "Wishing you a spooky, cosy night filled with treats and laughter." },
    { tone: "Short", text: "Have a frightfully fun Halloween!" },
  ],
  "freedom-day-cards": [
    { tone: "Reflective", text: "Celebrating resilience, heritage, and bright hopes for the future together." },
    { tone: "Community", text: "Wishing you a meaningful and proud Freedom Day with family and friends." },
  ],
  "baby-shower-cards": [
    { tone: "Sweet", text: "Wishing you peaceful days, gentle nights, and endless cuddles with your little one." },
    { tone: "Excited", text: "So thrilled to celebrate the sweetest new arrival on the way!" },
    { tone: "Short", text: "Sending so much love as your family grows." },
  ],
  "engagement-cards": [
    { tone: "Joyful", text: "Congratulations on your engagement! Wishing you both a lifetime of love and laughter." },
    { tone: "Warm", text: "So happy to hear the wonderful news — here is to an unforgettable journey ahead!" },
    { tone: "Short", text: "Cheers to the newly engaged couple!" },
  ],
  "ramadan-cards": [
    { tone: "Traditional", text: "Ramadan Mubarak! May this blessed month fill your home with peace, warmth, and barakah." },
    { tone: "Heartfelt", text: "Wishing you and your family tranquil evenings, answered prayers, and abundant blessings." },
    { tone: "Colleague", text: "Wishing you and your loved ones a peaceful and joyful Ramadan Kareem." },
  ],
  "retirement-cards": [
    { tone: "Grateful", text: "Thank you for years of steady guidance and kindness. Wishing you a joyful, well-earned retirement!" },
    { tone: "Warm", text: "Congratulations on an incredible career — enjoy every slow morning and new adventure ahead." },
    { tone: "Team", text: "You will be truly missed by all of us. Wishing you health, rest, and happiness in your next chapter." },
  ],
};

export function getMessageIdeas(categorySlug: string): MessageIdea[] {
  return (
    OCCASION_IDEAS[categorySlug] ?? [
      { tone: "Warm", text: "Sending warm wishes and heartfelt thoughts for this special occasion." },
      { tone: "Short", text: "Wishing you a truly wonderful day!" },
    ]
  );
}
