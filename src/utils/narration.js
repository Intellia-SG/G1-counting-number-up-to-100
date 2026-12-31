// ──────────────────────────────────────────────────
// Narration Scripts — Clean text (no emojis sent to TTS!)
// Matches static audioMap.js & scripts/generate_audio.js
// ──────────────────────────────────────────────────

import { say, ask, cheer, think, celebrate, instruct } from './audio';
import { getQuestionTts, getHintTts } from '../data/worldsData';

export function introNarration() {
  return [
    cheer('Ready for a counting adventure?'),
    say('Join Karan on a journey to count numbers 0 to 100 through stories, simulations, and fun games!'),
  ];
}

export function wonderNarration(questionText, subtext) {
  return [ask(questionText), say(subtext)];
}

export function wonderDiscoverNarration() {
  return [cheer("Let's find out together!")];
}

export function getStoryNarration(slideIndex) {
  switch (slideIndex) {
    case 0:
      return [
        say('One morning, Karan ran to the school playground. His friends were playing hopscotch! He counted the squares: 1, 2, 3... all the way to 10. "Counting is fun!" he laughed.'),
        cheer("Let's count with Karan!"),
      ];
    case 1:
      return [
        say('After school, Karan went to the market. The fruit seller had arranged apples in groups of ten. "I have one hundred apples!" she said. Karan was amazed — that is so many! But how do you count to 100?'),
        think('Hmm... how DO you count to 100?'),
      ];
    case 2:
      return [
        say('The next day, his teacher showed the class a trick! Instead of counting one by one, you can skip count! By 2s: 2, 4, 6, 8... By 5s: 5, 10, 15, 20... By 10s: 10, 20, 30... all the way to 100!'),
        celebrate("So THAT's the secret!"),
      ];
    case 3:
      return [
        say('Karan was so excited! Now he could count anything — forwards, backwards, and even by skipping numbers! "Can we practice more?" he asked. And so, the counting adventure began...'),
        cheer('Your turn now!'),
      ];
    default:
      return [];
  }
}

export function simulateStation1Intro() {
  return [
    instruct('Click the squares to count. Each filled square equals one!'),
    say('Try counting to different numbers! There are no wrong answers.'),
  ];
}

export function simulateStation2Intro() {
  return [
    instruct('One ten and some ones make the teen numbers!'),
    say('Slide the control or tap plus and minus to build numbers from eleven to twenty!'),
  ];
}

export function simulateStation3Intro() {
  return [
    instruct('Skip counting is like taking big jumps on a number line!'),
    say('Choose to count by twos, fives, or tens and press Start to watch the numbers light up!'),
  ];
}

export function simulateStation4Intro() {
  return [
    instruct('Click any number to hear it! Explore patterns in the chart.'),
    say('Notice how each row ends with a number ending in zero!'),
  ];
}

export function playWorldAndFirstQuestion(world, firstQuestion) {
  const segs = [];
  if (world?.introTts) segs.push(celebrate(world.introTts, 260));
  else if (world?.name) segs.push(celebrate(`Welcome to ${world.name}!`, 260));
  if (firstQuestion) segs.push(ask(getQuestionTts(firstQuestion), 0));
  return segs;
}

export function playReadQuestion(question) {
  const text = typeof question === 'string' ? question : getQuestionTts(question);
  return text ? [ask(text, 0)] : [];
}

export function playReadHint(question) {
  const text = typeof question === 'string' ? question : getHintTts(question);
  return text ? [think(text, 0)] : [];
}

export function reflectQuestionNarration(questionText) {
  return [ask(questionText)];
}

export function reflectCorrectNarration() {
  return [celebrate('Great job!')];
}

export function reflectTryAgainNarration() {
  return [cheer('Nice try! Look at the green answer to learn.')];
}

export function reflectConfidenceNarration() {
  return [
    ask('How do you feel about counting?'),
    say('Be honest — every answer is great!'),
  ];
}

export function reflectCertificateNarration(pct) {
  return [
    celebrate('Journey Complete!'),
    say(`You finished all 5 phases! You scored ${Math.round(pct)} percent!`),
  ];
}
