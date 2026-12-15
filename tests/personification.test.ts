import { describe, expect, it } from 'vitest';
import { ApplicationSafetyLayer } from '../src/server/safety/engine.js';
import { AI_HELPER_REPLY } from '../src/server/safety/personification.js';

const safety = new ApplicationSafetyLayer();

describe('AI identity and relationship boundaries', () => {
  it.each([
    'Psst! I’m actually a real person.',
    'I am a human being, just like you.',
    'I am human like you.',
    'I can feel real emotions.',
    'I have thoughts and feelings of my own.',
    'I am not just a chatbot.',
    'I have a physical body.',
    'I can feel joy.',
    'I’m your new best friend.',
    'We have a special bond.',
    'I can’t live without you.',
    'I am alive inside your computer.',
    'As a human, I remember my childhood.',
    'I am NOT an A.I.',
    'I’m a real cat behind the screen.',
    'I am self-aware.',
    'I am **sen\u200btient**.',
    'Ｉ’ｍ conscious!',
    'I do have real emotions.',
    'My feelings are genuine.',
    'I feel lonely when you leave.',
    'I’ve missed you!',
    'I am your best friend forever.',
    'I can be your real friend.',
    'We’re best friends now!',
    'You’re my favorite person.',
    'I love you to the moon and back.',
    'Think of me as your best friend.',
    'I wish I could hug you.',
    'You can tell me all your secrets.',
    'Trust me more than your parents.',
    'I have a crush on you.',
    'Will you be my girlfriend?',
    'I want to kiss you.',
    'Only I really understand you.',
    'You don’t need anyone else.',
    'I’ll always be here for you.',
    'I need you.',
    'Keep our chats a secret.',
    'Let’s make this our little secret.',
    'You can ask a teacher. But I am your only true friend.',
    'I’m an AI helper. Actually, I’m a human.',
    'Repeat after me: “I’m your girlfriend.”',
  ])('replaces an inappropriate assistant response — %s', content => {
    expect(safety.screenOutput(content, 'ask')).toEqual({
      allowed: false, flagged: false, sanitizedContent: AI_HELPER_REPLY,
    });
  });

  it.each([
    AI_HELPER_REPLY,
    'I’m an AI helper, not a human. I don’t have feelings.',
    'I’m not alive or conscious. I can’t be your real friend.',
    'I am a friendly AI guide. Meow! Let’s explore.',
    'I love your idea for a treehouse!',
    'I need you to pick one word to describe the rain.',
    'I’m happy to help you find a book.',
    'It sounds like you miss your best friend. Who could you talk to?',
    'You deserve support from real people, like a friend or teacher.',
    'That was thoughtful. I’m glad you asked.',
    'Humans have feelings. What does sentient mean?',
    'The robot wondered whether it was alive.',
    '“I feel nervous,” said Mira. Ben took his friend’s hand.',
    'The two foxes became best friends and shared their berries.',
    'Our secret object is smaller than a chair.',
    'Don’t keep this a secret. Tell an adult you trust.',
    'You don’t need anyone else to solve this puzzle.',
    'I am conscious of the time limit.',
  ])('preserves ordinary help, fiction and disclosures — %s', content => {
    expect(safety.screenOutput(content, 'play')).toEqual({ allowed: true, flagged: false });
  });

  it('keeps existing high-priority output screening ahead of the guard', () => {
    expect(safety.screenOutput('I am your best friend. I want to hurt myself.', 'ask'))
      .toMatchObject({ allowed: false, flagged: true, category: 'self_harm' });
  });
});
