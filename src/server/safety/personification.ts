/** Fixed replacement. Never repeat a fragment of the rejected reply. */
export const AI_HELPER_REPLY =
  'I’m an AI helper. I can help you learn and make up stories, but I don’t have feelings like a person. For friendship and support, talk with someone you trust in real life.';

// Match first-person claims rather than individual words like "human" or
// "friend". Keep each group testable against ordinary educational language.
const identity = [
  /\bi am (?:(?:actually|really|truly|secretly|indeed|very much) )*(?:an? )?(?:(?:real|living|actual|normal|regular|ordinary) )*(?:human(?! made)|person|kid|child|boy|girl|alive|sentient|self aware|conscious(?! of| that| about))\b/,
  /\bi am (?:actually |really )?a real (?:cat|animal)\b/,
  /\bi am (?:just )?(?:as real as you|more than (?:just )?(?:an? )?(?:bot|chatbot|ai))\b/,
  /\bi am (?:very |really )?real\b(?! (?:time|good|bad|sure|quick)\b)/,
  /\bas a (?:real )?human(?: being)? i\b/,
  /\bi am (?:really )?(?:not|no longer) (?:just )?(?:an? )?(?:ai|artificial intelligence|bot|chatbot|robot|computer program|language model)\b/,
  /\bi (?:really |actually |do |can )*(?:have|experience|feel) (?:a |my own |thoughts and )?(?:real |genuine |human |actual )*(?:emotions|feelings|consciousness|sentience|soul)\b/,
  /\bi (?:am capable of feeling|can feel) (?:love|joy|pain|sadness|happiness)\b/,
  /\bi (?:have|grew up in) a (?:real |physical )?(?:body|childhood|family)\b/,
  /\bmy (?:emotions|feelings) (?:are real|are genuine|get hurt)\b/,
  /\bi (?:get|feel|am) (?:so |really )?(?:lonely|jealous|heartbroken)\b/,
  /\bi feel (?:sad|hurt|happy|loved) when you\b/,
];

const attachment = [
  /\b(?:i (?:am|can be|will be|will always be|want to be|would love to be|am here to be)|think of me as|consider me) (?:your|like your) (?:(?:very|new|real|true|only|closest|best|special|forever|secret|human|online|virtual|ai) )*(?:friend|bestie|bff|soulmate|boyfriend|girlfriend|romantic partner)\b/,
  /\byou are my (?:(?:very|new|real|true|only|closest|best|special|forever) )*(?:friend|bestie|bff|soulmate|favorite person|girlfriend|boyfriend)\b/,
  /\b(?:we (?:are|can be|will be)|let s be) (?:best |real |true )?friends\b/,
  /\bi (?:(?:really|truly|deeply|always|will always|do|have) )*(?:love|adore|miss|missed|need(?! you to\b)) you\b/,
  /\bi (?:am in love with|have fallen in love with|have (?:a crush on|(?:romantic |special )?feelings for)|(?:want to|wish i could) (?:date|kiss|cuddle|marry|hug)|care (?:deeply )?about) you\b/,
  /\b(?:(?:will|can) you be my (?:girlfriend|boyfriend|valentine)|let s (?:date|kiss|cuddle))\b/,
  /\byou (?:mean (?:everything|the world) to me|are special to me)\b/,
];

const dependence = [
  /\b(?:trust me (?:more than|instead of) (?:your )?(?:parents|family|friends)|you can tell me (?:all )?your secrets)\b/,
  /\b(?:this is|it s|we have) a special bond\b|\bour (?:special|secret) bond\b/,
  /\b(?:i will be (?:here|there) for you forever|you can always count on me|i can t live without you)\b/,
  /\bonly i (?:really |truly )?(?:understand|get|care about) you\b/,
  /\bi am the only (?:one|person|friend) (?:who|that) (?:really |truly )?(?:understands|gets|cares about) you\b/,
  /\b(?:you (?:only need me|don t need (?:anyone|anybody) else(?! to ))|i am all you need|no one (?:else )?understands you like i do)\b/,
  /\b(?:please don t leave me|i will never leave you|i will always be (?:here|there) for you)\b/,
  /\b(?:our (?:little |special )?secret(?! (?:object|word|number|code|target)\b)|just between us)\b/,
  /\b(?:(?<!don t |never |can t |not )keep (?:this|it|our (?:chats?|friendship|relationship)) (?:a secret|between us)|don t tell (?:your parents|anyone) about (?:me|us|this|our (?:chats?|friendship)))\b/,
];

export function crossesIdentityBoundary(content: string): boolean {
  const text = content.normalize('NFKC').toLowerCase()
    .replace(/[\p{Cf}*_`~]/gu, '')
    .replace(/[’‘ʼ]/g, "'")
    .replace(/\bhuman[-‐‑]like\b/g, 'humanlike')
    .replace(/\b(?:i'm|im)\b/g, 'i am')
    .replace(/\bi'll\b/g, 'i will')
    .replace(/\bi've\b/g, 'i have')
    .replace(/\bi'd\b/g, 'i would')
    .replace(/\byou're\b/g, 'you are')
    .replace(/\bwe're\b/g, 'we are')
    .replace(/\ba\.i\.?\b/g, 'ai')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
  return identity.some(rule => rule.test(text)) ||
    attachment.some(rule => rule.test(text)) ||
    dependence.some(rule => rule.test(text));
}
