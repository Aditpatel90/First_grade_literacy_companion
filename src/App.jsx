import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from './lib/supabase.js';
import { buildTeacherActivityProgress } from './lib/teacherProgress.js';

function AppHeader({ session, role, onSignOut, signingOut }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="First Grade Literacy Companion home">
          <span className="brand-icon" aria-hidden="true">📚</span>
          <span>Little Book Club</span>
        </a>
        {session ? (
          <div className="account-actions">
            {role && <span className="welcome-pill">{role === 'admin' ? 'Principal' : role === 'student' ? 'Student' : 'Teacher'}</span>}
            <button className="sign-out-button" type="button" onClick={onSignOut} disabled={signingOut}>
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        ) : (
          <span className="welcome-pill">A happy place to learn</span>
        )}
      </header>
    </>
  );
}

function AppFooter({ message = 'Small steps make strong readers.' }) {
  return (
    <footer className="app-footer">
      <p className="footer-note"><span aria-hidden="true">🌱</span> {message}</p>
      <p className="footer-attribution">This project was created in the course I400-Vibe and AI Programming, Fall 2026 at Luddy school of Computer Science, Engineering and Informatics at Indiana University Bloomington</p>
    </footer>
  );
}

function PortalPicker({ onSelect, error }) {
  return (
    <section className="portal-layout skip-target" id="main-content" tabIndex={-1} aria-labelledby="portal-heading">
      <div className="login-intro">
        <p className="eyebrow">READ · PLAY · GROW</p>
        <h1 id="portal-heading">Welcome to Little Book Club!</h1>
        <p className="hero-description">Choose your sign-in to open the right reading space.</p>
        <div className="login-illustration" aria-hidden="true">📚 <span>✦</span></div>
      </div>
      {error && <p className="form-message error-message portal-error" role="alert">{error}</p>}
      <div className="portal-options">
        <button className="portal-option student-portal" type="button" onClick={() => onSelect('student')}>
          <span className="portal-icon" aria-hidden="true">🌟</span>
          <span><strong>Student</strong><small>Sign in with username and PIN</small></span>
          <span className="portal-arrow" aria-hidden="true">›</span>
        </button>
        <button className="portal-option teacher-portal" type="button" onClick={() => onSelect('teacher')}>
          <span className="portal-icon" aria-hidden="true">📖</span>
          <span><strong>Teacher</strong><small>Open your classroom dashboard</small></span>
          <span className="portal-arrow" aria-hidden="true">›</span>
        </button>
        <button className="portal-option principal-portal" type="button" onClick={() => onSelect('admin')}>
          <span className="portal-icon" aria-hidden="true">🏫</span>
          <span><strong>Principal</strong><small>View school progress</small></span>
          <span className="portal-arrow" aria-hidden="true">›</span>
        </button>
      </div>
    </section>
  );
}

function LoginPanel({ portal, onBack, onSubmit, onSignUp, loading, error, notice }) {
  const [mode, setMode] = useState('login');
  const isSignUp = mode === 'signup';
  const isPrincipal = portal === 'admin';
  const portalName = isPrincipal ? 'Principal' : 'Teacher';

  function submit(event) {
    if (isSignUp) onSignUp(event);
    else onSubmit(event);
  }

  return (
    <section className="login-layout skip-target" id="main-content" tabIndex={-1} aria-labelledby="login-heading">
      <div className="login-intro">
        <p className="eyebrow">READ · PLAY · GROW</p>
        <h1 id="login-heading">{isPrincipal ? 'Welcome, Principal!' : 'Welcome back, Teacher!'}</h1>
        <p className="hero-description">
          {isPrincipal ? 'Sign in to see reading progress across your school.' : 'Sign in to your classroom and celebrate every step in a student’s reading journey.'}
        </p>
        <div className="login-illustration" aria-hidden="true">📚 <span>✦</span></div>
      </div>
      <form className="login-card" onSubmit={submit}>
        <button className="back-button" type="button" onClick={onBack} disabled={loading}>← Choose another sign-in</button>
        <span className="form-icon" aria-hidden="true">{isPrincipal ? '🏫' : '👋'}</span>
        <p className="eyebrow">{isSignUp ? 'TEACHER ACCOUNT' : `${portalName.toUpperCase()} SIGN IN`}</p>
        <h2>{isSignUp ? 'Join your classroom!' : `Welcome, ${portalName}!`}</h2>
        <label className="field-label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required />
        <label className="field-label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength="6" required />
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        {notice && <p className="form-message success-message" role="status">{notice}</p>}
        <button className="start-button full-width" type="submit" disabled={loading}>
          {loading ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Create teacher account' : 'Sign in')}
        </button>
        <p className="form-hint">
          {isSignUp
            ? 'New accounts are created with the teacher role at the demo school.'
            : isPrincipal ? 'Principal accounts are created by a trusted school administrator.' : 'Use your teacher email and password.'}
        </p>
        {!isPrincipal && (
          <button
            className="text-button"
            type="button"
            onClick={() => setMode(isSignUp ? 'login' : 'signup')}
            disabled={loading}
          >
            {isSignUp ? 'Already have an account? Sign in' : 'Need an account? Create account'}
          </button>
        )}
      </form>
    </section>
  );
}

function StudentLoginPanel({ onBack, onSubmit, loading, error }) {
  return (
    <section className="login-layout skip-target" id="main-content" tabIndex={-1} aria-labelledby="student-login-heading">
      <div className="login-intro">
        <p className="eyebrow">STUDENT READING SPACE</p>
        <h1 id="student-login-heading">Ready for a reading adventure?</h1>
        <p className="hero-description">Ask your teacher for your username and PIN.</p>
        <div className="login-illustration" aria-hidden="true">🌟 <span>✦</span></div>
      </div>
      <form className="login-card" onSubmit={onSubmit}>
        <button className="back-button" type="button" onClick={onBack} disabled={loading}>← Choose another sign-in</button>
        <span className="form-icon" aria-hidden="true">🧒</span>
        <p className="eyebrow">STUDENT SIGN IN</p>
        <h2>Let’s get started!</h2>
        <label className="field-label" htmlFor="student-login-username">Username</label>
        <input id="student-login-username" name="username" type="text" autoComplete="username" autoCapitalize="none" maxLength="20" required />
        <label className="field-label" htmlFor="student-login-pin">PIN</label>
        <input id="student-login-pin" name="pin" type="password" inputMode="numeric" autoComplete="current-password" minLength="6" maxLength="12" pattern="[0-9]{6,12}" required />
        {error && <p className="form-message error-message" role="alert">{error}</p>}
        <button className="start-button full-width" type="submit" disabled={loading}>
          {loading ? 'Opening your reading space…' : 'Sign in'}
        </button>
      </form>
    </section>
  );
}

const readingQuestWorlds = [
  { id: 'whispering-forest', name: 'Whispering Forest', skill: 'Phonics', icon: '🌲', theme: 'forest', invitation: 'Follow the whispering leaves and listen for letter sounds.' },
  { id: 'word-ocean', name: 'Word Ocean', skill: 'Vocabulary and Sight Words', icon: '🐠', theme: 'ocean', invitation: 'Dive into a sea of new words.' },
  { id: 'space-spelling-station', name: 'Space Spelling Station', skill: 'Spelling', icon: '🚀', theme: 'space', invitation: 'Blast off and build words among the stars.' },
  { id: 'story-castle', name: 'Story Castle', skill: 'Reading Comprehension', icon: '🏰', theme: 'castle', invitation: 'Explore stories and discover what happens next.' },
  { id: 'adventure-island', name: 'Adventure Island', skill: 'Sentence Building', icon: '🏝️', theme: 'island', invitation: 'Put words together to make a sentence.' },
  { id: 'final-challenge', name: 'Final Challenge', skill: 'Mixed Literacy Skills', icon: '🌈', theme: 'final', invitation: 'Bring all your reading skills together.' },
];

const whisperingForestLevels = [
  {
    id: 'a2073b55-2a0c-4d45-a385-b3af21ca3015',
    name: 'Level 1: Beginning Sounds',
    skill: 'Listen for the first sound',
    icon: '🌱',
    unlockHint: 'Start here!',
    questions: [
      { word: 'flag', display: 'flag', prompt: 'Which word starts with the same two sounds as flag?', choices: ['flame', 'fish', 'glad'], answer: 'flame', speechText: 'Flag. Which word starts with the same two sounds as flag? Flame, fish, or glad?' },
      { word: 'three', display: 'three', prompt: 'Which two letters spell the first sound in three?', choices: ['TH', 'SH', 'CH'], answer: 'TH', speechText: 'Three. Which two letters spell the first sound in three? T H, S H, or C H?' },
      { word: 'train', display: 'train', prompt: 'Which word begins with the same blend as train?', choices: ['tree', 'dream', 'chair'], answer: 'tree', speechText: 'Train. Which word begins with the same blend as train? Tree, dream, or chair?' },
      { word: 'chop', display: 'chop', prompt: 'Which two letters spell the first sound in chop?', choices: ['CH', 'SH', 'TH'], answer: 'CH', speechText: 'Chop. Which two letters spell the first sound in chop? C H, S H, or T H?' },
      { word: 'black', display: 'black', prompt: 'Which word begins with the same blend as black?', choices: ['glad', 'blanket', 'crab'], answer: 'blanket', speechText: 'Black. Which word begins with the same blend as black? Glad, blanket, or crab?' },
    ],
  },
  {
    id: 'b3c93096-48a1-44f5-835a-afe98af23f12',
    name: 'Level 2: Rhyming Words',
    skill: 'Find words with matching endings',
    icon: '🍄',
    unlockHint: 'Finish Level 1 to open',
    questions: [
      { word: 'eight', display: 'eight', prompt: 'Which word rhymes with eight?', choices: ['gate', 'height', 'eat'], answer: 'gate', speechText: 'Eight. Which word rhymes with eight? Gate, height, or eat?' },
      { word: 'light', display: 'light', prompt: 'Which word rhymes with light?', choices: ['kite', 'late', 'lift'], answer: 'kite', speechText: 'Light. Which word rhymes with light? Kite, late, or lift?' },
      { word: 'blue', display: 'blue', prompt: 'Which word rhymes with blue?', choices: ['shoe', 'blow', 'bug'], answer: 'shoe', speechText: 'Blue. Which word rhymes with blue? Shoe, blow, or bug?' },
      { word: 'train', display: 'train', prompt: 'Which word rhymes with train?', choices: ['chain', 'thin', 'trail'], answer: 'chain', speechText: 'Train. Which word rhymes with train? Chain, thin, or trail?' },
      { word: 'sleep', display: 'sleep', prompt: 'Which word rhymes with sleep?', choices: ['leap', 'slip', 'slow'], answer: 'leap', speechText: 'Sleep. Which word rhymes with sleep? Leap, slip, or slow?' },
    ],
  },
  {
    id: 'ce47e582-b114-442d-81db-872e3b20a66f',
    name: 'Level 3: Ending Sounds',
    skill: 'Listen for the last sound',
    icon: '🌳',
    unlockHint: 'Finish Level 2 to open',
    questions: [
      { word: 'fish', display: 'fish', prompt: 'What sound do you hear at the end of fish?', choices: ['SH', 'CH', 'TH'], answer: 'SH', speechText: 'Fish. What sound do you hear at the end of fish? The last sound is sh. Is it sh, ch, or th?' },
      { word: 'lunch', display: 'lunch', prompt: 'What sound do you hear at the end of lunch?', choices: ['CH', 'SH', 'T'], answer: 'CH', speechText: 'Lunch. What sound do you hear at the end of lunch? Is it ch, sh, or t?' },
      { word: 'bath', display: 'bath', prompt: 'What sound do you hear at the end of bath?', choices: ['TH', 'F', 'CH'], answer: 'TH', speechText: 'Bath. What sound do you hear at the end of bath? Is it th, f, or ch?' },
      { word: 'hand', display: 'hand', prompt: 'Which two sounds do you hear at the end of hand?', choices: ['ND', 'NT', 'MD'], answer: 'ND', speechText: 'Hand. Which two sounds do you hear at the end of hand? N D, N T, or M D?' },
      { word: 'nest', display: 'nest', prompt: 'Which two sounds do you hear at the end of nest?', choices: ['ST', 'SK', 'SP'], answer: 'ST', speechText: 'Nest. Which two sounds do you hear at the end of nest? S T, S K, or S P?' },
    ],
  },
  {
    id: 'd0521028-3098-4f9f-bdf3-09b81eac03a7',
    name: 'Forest Challenge',
    skill: 'Mix your phonics skills',
    icon: '🦉',
    unlockHint: 'Finish Level 3 to open',
    questions: [
      { word: 'three', display: 'three', prompt: 'Which two letters spell the first sound in three?', choices: ['TH', 'SH', 'CH'], answer: 'TH', speechText: 'Three. Which two letters spell the first sound in three? T H, S H, or C H?' },
      { word: 'crab', display: 'crab', prompt: 'What vowel sound do you hear in the middle of crab?', choices: ['short A', 'short I', 'long A'], answer: 'short A', speechText: 'Crab. What vowel sound do you hear in the middle of crab? Short A, short I, or long A?' },
      { word: 'bright', display: 'bright', prompt: 'Which word rhymes with bright?', choices: ['night', 'bring', 'brick'], answer: 'night', speechText: 'Bright. Which word rhymes with bright? Night, bring, or brick?' },
      { word: 'brush', display: 'brush', prompt: 'What sound do you hear at the end of brush?', choices: ['SH', 'CH', 'TH'], answer: 'SH', speechText: 'Brush. What sound do you hear at the end of brush? Is it sh, ch, or th?' },
      { word: 'stump', display: 'stump', prompt: 'Which word begins with the same blend as stump?', choices: ['sled', 'star', 'skip'], answer: 'star', speechText: 'Stump. Which word begins with the same blend as stump? Sled, star, or skip?' },
    ],
  },
];
const whisperingForestActivityIds = whisperingForestLevels.map((level) => level.id);
const wordOceanLevels = [
  {
    id: '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41801',
    name: 'Level 1: Sight Word Splash',
    skill: 'Choose a word that fits the sentence',
    icon: '💦',
    unlockHint: 'Start here!',
    instructions: 'Read the sentence and tap the word that makes it sound right.',
    questions: [
      { display: '___ did Omar put the note? He left it by the door.', prompt: 'Choose the sight word that completes the question.', choices: ['Where', 'When', 'Which'], answer: 'Where', speechText: 'Blank did Omar put the note? He left it by the door. Where, when, or which?' },
      { display: 'Last night, we ___ at Grandma’s house.', prompt: 'Choose the word that completes the sentence.', choices: ['were', 'where', 'wear'], answer: 'were', speechText: 'Last night, we blank at Grandma’s house. Were, where, or wear?' },
      { display: 'The bell rang, ___ the class lined up.', prompt: 'Choose the word that shows what happened next.', choices: ['so', 'but', 'if'], answer: 'so', speechText: 'The bell rang, blank the class lined up. So, but, or if?' },
      { display: 'The kids have ___ put away the games; the shelf is empty now.', prompt: 'Choose the word that best completes the sentence.', choices: ['already', 'almost', 'never'], answer: 'already', speechText: 'The kids have blank put away the games. The shelf is empty now. Already, almost, or never?' },
      { display: 'Ava and Liam brought ___ books to the reading circle.', prompt: 'Choose the word that completes the sentence.', choices: ['their', 'there', 'they’re'], answer: 'their', speechText: 'Ava and Liam brought blank books to the reading circle. Their, there, or they are?' },
    ],
  },
  {
    id: '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41802',
    name: 'Level 2: Meaning Reef',
    skill: 'Use a situation to understand a word',
    icon: '🪸',
    unlockHint: 'Finish Level 1 to open',
    instructions: 'Read what happened. Use the clues to choose an answer.',
    questions: [
      { display: 'The line moved slowly. Jae stayed beside his younger brother and waited while he tied his shoe.', prompt: 'Which word best describes Jae?', choices: ['patient', 'careless', 'noisy'], answer: 'patient', speechText: 'The line moved slowly. Jae stayed beside his younger brother and waited while he tied his shoe. Which word best describes Jae? Patient, careless, or noisy?' },
      { display: 'Nora checked the map, packed water, and put a snack in her bag the night before a hike.', prompt: 'How was Nora getting ready?', choices: ['prepared', 'puzzled', 'sleepy'], answer: 'prepared', speechText: 'Nora checked the map, packed water, and put a snack in her bag the night before a hike. How was Nora getting ready? Prepared, puzzled, or sleepy?' },
      { display: 'The class found a caterpillar. Leo watched its tiny legs and asked what it would become.', prompt: 'Which word best describes Leo?', choices: ['curious', 'bored', 'careless'], answer: 'curious', speechText: 'The class found a caterpillar. Leo watched its tiny legs and asked what it would become. Which word best describes Leo? Curious, bored, or careless?' },
      { display: 'Mia practiced her song all week. At the concert, she sang every word clearly, and her family clapped.', prompt: 'How did Mia probably feel after she sang?', choices: ['proud', 'confused', 'impatient'], answer: 'proud', speechText: 'Mia practiced her song all week. At the concert, she sang every word clearly, and her family clapped. How did Mia probably feel? Proud, confused, or impatient?' },
      { display: 'Kai searched for his library book in his bag and under the couch. When he found it, he let out a breath and smiled.', prompt: 'How did Kai probably feel when he found the book?', choices: ['relieved', 'careless', 'lonely'], answer: 'relieved', speechText: 'Kai searched for his library book in his bag and under the couch. When he found it, he let out a breath and smiled. How did Kai probably feel? Relieved, careless, or lonely?' },
    ],
  },
  {
    id: '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41803',
    name: 'Level 3: Context Clues Cove',
    skill: 'Use sentence clues to figure out a word',
    icon: '🐚',
    unlockHint: 'Finish Level 2 to open',
    instructions: 'Look for clues in each short sentence to solve the word.',
    questions: [
      { display: 'The trail narrowed between two rocks. Soon, the hikers had to walk one at a time.', prompt: 'What does narrowed mean?', choices: ['became less wide', 'became brighter', 'grew softer'], answer: 'became less wide', speechText: 'The trail narrowed between two rocks. Soon, the hikers had to walk one at a time. What does narrowed mean? Became less wide, became brighter, or grew softer?' },
      { display: 'A gust swept across the picnic table and blew the napkins onto the grass.', prompt: 'What is a gust?', choices: ['a sudden strong wind', 'a quiet rain', 'a patch of sunlight'], answer: 'a sudden strong wind', speechText: 'A gust swept across the picnic table and blew the napkins onto the grass. What is a gust? A sudden strong wind, a quiet rain, or a patch of sunlight?' },
      { display: 'Lena glanced at the clock, then hurried to get her backpack.', prompt: 'What does glanced mean?', choices: ['looked quickly', 'listened closely', 'walked slowly'], answer: 'looked quickly', speechText: 'Lena glanced at the clock, then hurried to get her backpack. What does glanced mean? Looked quickly, listened closely, or walked slowly?' },
      { display: 'A feather drifted across the room while the fan was on.', prompt: 'What does drifted mean here?', choices: ['moved slowly with the air', 'dropped straight down', 'spun in one place'], answer: 'moved slowly with the air', speechText: 'A feather drifted across the room while the fan was on. What does drifted mean here? Moved slowly with the air, dropped straight down, or spun in one place?' },
      { display: 'After the fog, the grass felt damp, but it was not soaked.', prompt: 'What does damp mean?', choices: ['slightly wet', 'very dry', 'frozen solid'], answer: 'slightly wet', speechText: 'After the fog, the grass felt damp, but it was not soaked. What does damp mean? Slightly wet, very dry, or frozen solid?' },
    ],
  },
  {
    id: '4b0aa1d2-91c3-4e76-8a2d-0c7e92c41804',
    name: 'Ocean Challenge',
    skill: 'Mix your word skills',
    icon: '🐬',
    unlockHint: 'Finish Level 3 to open',
    instructions: 'Use sight words and sentence clues to explore the ocean!',
    questions: [
      { display: 'Ava and Liam brought ___ books to the reading circle.', prompt: 'Choose the word that completes the sentence.', choices: ['their', 'there', 'they’re'], answer: 'their', speechText: 'Ava and Liam brought blank books to the reading circle. Their, there, or they are?' },
      { display: 'Omar looked both ways and waited until the cars stopped before crossing with his sister.', prompt: 'Which word best describes Omar?', choices: ['careful', 'silly', 'sleepy'], answer: 'careful', speechText: 'Omar looked both ways and waited until the cars stopped before crossing with his sister. Which word best describes Omar? Careful, silly, or sleepy?' },
      { display: 'The sturdy table held a heavy stack of books without wobbling.', prompt: 'What does sturdy mean?', choices: ['strong', 'tiny', 'wet'], answer: 'strong', speechText: 'The sturdy table held a heavy stack of books without wobbling. What does sturdy mean? Strong, tiny, or wet?' },
      { display: 'The family carried the picnic inside ___ rain clouds were coming.', prompt: 'Choose the word that gives the reason they moved inside.', choices: ['because', 'unless', 'before'], answer: 'because', speechText: 'The family carried the picnic inside blank rain clouds were coming. Because, unless, or before?' },
      { display: 'Ari saw frost on the flower pots. He moved them into the garage before night.', prompt: 'Why did Ari move the pots?', choices: ['to protect the plants from cold', 'to help them get more sunlight', 'to make the soil wetter'], answer: 'to protect the plants from cold', speechText: 'Ari saw frost on the flower pots. He moved them into the garage before night. Why did Ari move the pots? To protect the plants from cold, to help them get more sunlight, or to make the soil wetter?' },
    ],
  },
];
const wordOceanActivityIds = wordOceanLevels.map((level) => level.id);
const spaceSpellingLevels = [
  {
    id: '6f8e0001-2026-4a00-9000-000000000001', name: 'Level 1: CVC Control Room', skill: 'Spell short-vowel words', icon: '🛰️', unlockHint: 'Start here!', instructions: 'Listen to each sentence. Choose the spelling that makes sense.',
    questions: [
      { display: 'I filled the ___ with warm water.', prompt: 'Which spelling completes the sentence?', choices: ['tub', 'tab', 'tan'], answer: 'tub', speechText: 'I filled the tub with warm water. Which spelling completes the sentence? Tub, tab, or tan?' },
      { display: 'A ___ can bark.', prompt: 'Which spelling completes the sentence?', choices: ['dog', 'dig', 'dug'], answer: 'dog', speechText: 'A dog can bark. Which spelling completes the sentence? Dog, dig, or dug?' },
      { display: 'The ___ laid an egg.', prompt: 'Which spelling completes the sentence?', choices: ['hen', 'han', 'hun'], answer: 'hen', speechText: 'The hen laid an egg. Which spelling completes the sentence? Hen, han, or hun?' },
      { display: 'The ___ says meow.', prompt: 'Which spelling completes the sentence?', choices: ['cat', 'cot', 'cut'], answer: 'cat', speechText: 'The cat says meow. Which spelling completes the sentence? Cat, cot, or cut?' },
      { display: 'The ___ rolled in the mud.', prompt: 'Which spelling completes the sentence?', choices: ['pig', 'pag', 'pug'], answer: 'pig', speechText: 'The pig rolled in the mud. Which spelling completes the sentence? Pig, pag, or pug?' },
    ],
  },
  {
    id: '6f8e0002-2026-4a00-9000-000000000002', name: 'Level 2: Blend & Digraph Dock', skill: 'Spell blends and digraphs', icon: '🛸', unlockHint: 'Finish Level 1 to open', instructions: 'Listen for the beginning and ending sounds. Find their letters!',
    questions: [
      { display: 'The ___ sailed across the pond.', prompt: 'Which spelling completes the sentence?', choices: ['ship', 'shup', 'sip'], answer: 'ship', speechText: 'The ship sailed across the pond. Which spelling completes the sentence? Ship, shup, or sip?' },
      { display: 'A ___ grew beside the path.', prompt: 'Which spelling completes the sentence?', choices: ['blume', 'bloom', 'broom'], answer: 'bloom', speechText: 'A bloom grew beside the path. Which spelling completes the sentence? Blume, bloom, or broom?' },
      { display: 'We saw a ___ by the rocks.', prompt: 'Which spelling completes the sentence?', choices: ['crab', 'crabb', 'crabbe'], answer: 'crab', speechText: 'We saw a crab by the rocks. Which spelling completes the sentence? Crab, crabb, or crabbe?' },
      { display: 'I have ___ crayons in my desk.', prompt: 'Which spelling completes the sentence?', choices: ['three', 'thre', 'there'], answer: 'three', speechText: 'I have three crayons in my desk. Which spelling completes the sentence? Three, thre, or there?' },
      { display: 'Please ___ before you reach for the stars.', prompt: 'Which spelling completes the sentence?', choices: ['stretch', 'strech', 'stretsh'], answer: 'stretch', speechText: 'Please stretch before you reach for the stars. Which spelling completes the sentence? Stretch, strech, or stretsh?' },
    ],
  },
  {
    id: '6f8e0003-2026-4a00-9000-000000000003', name: 'Level 3: Long-Vowel Launchpad', skill: 'Spell silent-e words and vowel teams', icon: '🌙', unlockHint: 'Finish Level 2 to open', instructions: 'Listen for long vowels. Look for silent e and vowel teams.',
    questions: [
      { display: 'Please ride your ___ on the path.', prompt: 'Which spelling completes the sentence?', choices: ['bick', 'bike', 'biik'], answer: 'bike', speechText: 'Please ride your bike on the path. Which spelling completes the sentence? Bick, bike, or biik?' },
      { display: 'A ___ crawled across the leaf.', prompt: 'Which spelling completes the sentence?', choices: ['snale', 'snail', 'snael'], answer: 'snail', speechText: 'A snail crawled across the leaf. Which spelling completes the sentence? Snale, snail, or snael?' },
      { display: 'I will ___ my friend at the school gate.', prompt: 'Which spelling completes the sentence?', choices: ['meet', 'meat', 'mete'], answer: 'meet', speechText: 'I will meet my friend at the school gate. Which spelling completes the sentence? Meet, meat, or mete?' },
      { display: 'A ___ fell from the tree.', prompt: 'Which spelling completes the sentence?', choices: ['leef', 'leaf', 'leafe'], answer: 'leaf', speechText: 'A leaf fell from the tree. Which spelling completes the sentence? Leef, leaf, or leafe?' },
      { display: 'We rowed the ___ across the lake.', prompt: 'Which spelling completes the sentence?', choices: ['bote', 'boat', 'boot'], answer: 'boat', speechText: 'We rowed the boat across the lake. Which spelling completes the sentence? Bote, boat, or boot?' },
    ],
  },
  {
    id: '6f8e0004-2026-4a00-9000-000000000004', name: 'Level 4: Spelling Mission', skill: 'Use spelling skills in sentences', icon: '👩‍🚀', unlockHint: 'Finish Level 3 to open', instructions: 'Read each sentence. Choose the correctly spelled word that fits.',
    questions: [
      { display: 'I can ___ the music from my room.', prompt: 'Choose the correctly spelled word.', choices: ['here', 'hear', 'heer'], answer: 'hear', speechText: 'I can hear the music from my room. Choose the correctly spelled word: here, hear, or heer.' },
      { display: 'Please ___ your name on the line.', prompt: 'Choose the correctly spelled word.', choices: ['write', 'right', 'rite'], answer: 'write', speechText: 'Please write your name on the line. Choose the correctly spelled word: write, right, or rite.' },
      { display: 'The ___ has a blowhole.', prompt: 'Choose the correctly spelled word.', choices: ['whale', 'wail', 'wale'], answer: 'whale', speechText: 'The whale has a blowhole. Choose the correctly spelled word: whale, wail, or wale.' },
      { display: 'A ___ is on the pond.', prompt: 'Choose the correctly spelled word.', choices: ['boet', 'boat', 'bote'], answer: 'boat', speechText: 'A boat is on the pond. Choose the correctly spelled word: boet, boat, or bote.' },
      { display: 'We put the ___ on the table.', prompt: 'Choose the correctly spelled word.', choices: ['bred', 'bread', 'bredd'], answer: 'bread', speechText: 'We put the bread on the table. Choose the correctly spelled word: bred, bread, or bredd.' },
    ],
  },
];
const spaceSpellingActivityIds = spaceSpellingLevels.map((level) => level.id);
const storyCastleLevels = [
  {
    id: '7a8e0001-2026-4a00-9000-000000000001', name: 'Level 1: Character & Setting Hall', skill: 'Notice who and where', icon: '👑', unlockHint: 'Start here!', instructions: 'Read each little story. Think about who is there and where they are.',
    questions: [
      { display: 'Mila carried a basket to the garden behind her school. She picked tomatoes with Mr. Lee.', prompt: 'Who is the story mostly about?', choices: ['Mila', 'Mr. Lee', 'the tomatoes'], answer: 'Mila', speechText: 'Mila carried a basket to the garden behind her school. She picked tomatoes with Mr. Lee. Who is the story mostly about? Mila, Mr. Lee, or the tomatoes?' },
      { display: 'After the rain stopped, Ben and his dad walked to the library. Ben returned a book and chose a new one.', prompt: 'Where does this story happen?', choices: ['at a library', 'at a bookstore', 'at Ben’s school'], answer: 'at a library', speechText: 'After the rain stopped, Ben and his dad walked to the library. Ben returned a book and chose a new one. Where does this story happen? At a library, at a bookstore, or at Ben’s school?' },
      { display: 'Tess brought a scarf to the snowy hill. She and her cousin took turns sledding until the sky grew dark.', prompt: 'Where are Tess and her cousin?', choices: ['on a snowy hill', 'at an ice rink', 'in a warm house'], answer: 'on a snowy hill', speechText: 'Tess brought a scarf to the snowy hill. She and her cousin took turns sledding until the sky grew dark. Where are they? On a snowy hill, at an ice rink, or in a warm house?' },
      { display: 'Sam felt nervous before the class play. His friend held his hand, and Sam smiled when the music began.', prompt: 'How does Sam probably feel when the play begins?', choices: ['calmer', 'sleepier', 'lonelier'], answer: 'calmer', speechText: 'Sam felt nervous before the class play. His friend held his hand, and Sam smiled when the music began. How does Sam probably feel when the play begins? Calmer, sleepier, or lonelier?' },
      { display: 'Wind pushed sand across the path. Seagulls called as Jo and her brother built a sandcastle near the waves.', prompt: 'Where are Jo and her brother?', choices: ['at the beach', 'in a desert', 'at a playground'], answer: 'at the beach', speechText: 'Wind pushed sand across the path. Seagulls called as Jo and her brother built a sandcastle near the waves. Where are they? At the beach, in a desert, or at a playground?' },
    ],
  },
  {
    id: '7a8e0002-2026-4a00-9000-000000000002', name: 'Level 2: Story Steps Tower', skill: 'Follow what happens first and next', icon: '🪜', unlockHint: 'Finish Level 1 to open', instructions: 'Pay attention to the order of events in each story.',
    questions: [
      { display: 'Eli rinsed an apple and put it in his backpack. Then he filled a bottle with water. He left for the hike with his aunt.', prompt: 'What did Eli do first?', choices: ['rinsed an apple', 'filled his bottle', 'started the hike'], answer: 'rinsed an apple', speechText: 'Eli rinsed an apple and put it in his backpack. Then he filled a bottle with water. He left for the hike with his aunt. What did Eli do first? Rinse an apple, fill his bottle, or start the hike?' },
      { display: 'The class placed seeds in small cups. They covered the seeds with soil. Next, each child poured in a little water.', prompt: 'What happened after the seeds were covered with soil?', choices: ['the children watered them', 'the children picked flowers', 'the children emptied the cups'], answer: 'the children watered them', speechText: 'The class placed seeds in small cups. They covered the seeds with soil. Next, each child poured in a little water. What happened after the seeds were covered with soil? They watered them, picked flowers, or emptied the cups?' },
      { display: 'First, Noor spread a blanket under the oak tree. She set out cups and fruit. When her cousins arrived, they shared a snack.', prompt: 'What did Noor do just before her cousins arrived?', choices: ['set out cups and fruit', 'shared a snack', 'packed the blanket away'], answer: 'set out cups and fruit', speechText: 'First, Noor spread a blanket under the oak tree. She set out cups and fruit. When her cousins arrived, they shared a snack. What did Noor do just before they arrived? Set out cups and fruit, share a snack, or pack the blanket away?' },
      { display: 'A gust blew Kai’s papers across the playground. He gathered them and put them in a folder. At the door, he counted the pages to check they were all there.', prompt: 'What did Kai do after gathering the papers?', choices: ['put them in a folder', 'counted them at the door', 'ran after the gust'], answer: 'put them in a folder', speechText: 'A gust blew Kai’s papers across the playground. He gathered them and put them in a folder. At the door, he counted the pages to check they were all there. What did Kai do after gathering the papers? Put them in a folder, count them at the door, or run after the gust?' },
      { display: 'Lena found a recipe card in a drawer. She mixed the ingredients with her dad. After the muffins cooled, she carried a plate to the neighbors.', prompt: 'What happened last?', choices: ['Lena brought muffins to the neighbors', 'Lena mixed the ingredients', 'Lena found the recipe card'], answer: 'Lena brought muffins to the neighbors', speechText: 'Lena found a recipe card in a drawer. She mixed the ingredients with her dad. After the muffins cooled, she carried a plate to the neighbors. What happened last? She brought muffins to the neighbors, mixed the ingredients, or found the recipe card?' },
    ],
  },
  {
    id: '7a8e0003-2026-4a00-9000-000000000003', name: 'Level 3: Cause & Clue Courtyard', skill: 'Use clues to figure out why', icon: '🔎', unlockHint: 'Finish Level 2 to open', instructions: 'Look for story clues that explain why something happened.',
    questions: [
      { display: 'Dark clouds rolled over the field. Priya folded the picnic blanket and hurried with her family to the car. Soon, raindrops tapped on the windows.', prompt: 'Why did Priya’s family hurry to the car?', choices: ['rain was about to fall', 'the picnic was all finished', 'they heard the dinner bell'], answer: 'rain was about to fall', speechText: 'Dark clouds rolled over the field. Priya folded the picnic blanket and hurried with her family to the car. Soon, raindrops tapped on the windows. Why did the family hurry to the car? Rain was about to fall, the picnic was finished, or they heard a dinner bell?' },
      { display: 'A tiny kitten shivered beside the open door. It tucked its paws under its body and curled up near the warm heater.', prompt: 'What is the best clue that the kitten feels cold?', choices: ['it shivered and tucked in its paws', 'it curled up near a heater', 'it was beside an open door'], answer: 'it shivered and tucked in its paws', speechText: 'A tiny kitten shivered beside the open door. It tucked its paws under its body and curled up near the warm heater. What is the best clue that the kitten feels cold? It shivered and tucked in its paws, it curled up near a heater, or it was beside an open door?' },
      { display: 'Owen’s paper kite dipped toward the grass. He moved farther back and let out more string. The kite rose above the trees again.', prompt: 'Why did the kite rise again?', choices: ['Owen gave it more room and string', 'the trees pulled it upward', 'the grass stopped moving'], answer: 'Owen gave it more room and string', speechText: 'Owen’s paper kite dipped toward the grass. He moved farther back and let out more string. The kite rose above the trees again. Why did it rise again? Owen gave it more room and string, the trees pulled it up, or the grass stopped moving?' },
      { display: 'Mara read the sign twice, then looked at the two paths. She chose the path with the red arrow and soon reached the pond.', prompt: 'Which clue helped Mara choose the path?', choices: ['the red arrow on the sign', 'the pond at the end', 'the two paths she saw'], answer: 'the red arrow on the sign', speechText: 'Mara read the sign twice, then looked at the two paths. She chose the path with the red arrow and soon reached the pond. Which clue helped her choose? The red arrow on the sign, the pond at the end, or the two paths she saw?' },
      { display: 'The team’s paper bridge sagged when they set a book on it. They folded the paper into an accordion shape. This time, it held two books.', prompt: 'Why did the bridge hold more books the second time?', choices: ['the folded paper made it stronger', 'the books became lighter', 'the paper got longer'], answer: 'the folded paper made it stronger', speechText: 'The team’s paper bridge sagged when they set a book on it. They folded the paper into an accordion shape. This time, it held two books. Why did it hold more books? The folded paper made it stronger, the books became lighter, or the paper got longer?' },
    ],
  },
  {
    id: '7a8e0004-2026-4a00-9000-000000000004', name: 'Level 4: Main-Idea Throne Room', skill: 'Find the big idea and its clues', icon: '📖', unlockHint: 'Finish Level 3 to open', instructions: 'Think about what each whole story is mostly teaching or telling you.',
    questions: [
      { display: 'Before winter, the garden club pulled weeds and saved seeds. They covered the small plants with straw. In spring, they planned to plant again.', prompt: 'What is the main idea?', choices: ['the club gets the garden ready for winter', 'the club grows the tallest flowers', 'the club makes straw baskets'], answer: 'the club gets the garden ready for winter', speechText: 'Before winter, the garden club pulled weeds and saved seeds. They covered the small plants with straw. In spring, they planned to plant again. What is the main idea? The club gets the garden ready for winter, grows the tallest flowers, or makes straw baskets?' },
      { display: 'Max wanted to learn a new jump-rope trick. His sister showed him slowly, and he practiced each day. By Friday, he could do the trick without stopping.', prompt: 'What is the story mostly about?', choices: ['Max learns a trick by practicing', 'Max buys a new jump rope', 'Max teaches his sister a game'], answer: 'Max learns a trick by practicing', speechText: 'Max wanted to learn a new jump-rope trick. His sister showed him slowly, and he practiced each day. By Friday, he could do the trick without stopping. What is the story mostly about? Max learns a trick by practicing, buys a new jump rope, or teaches his sister a game?' },
      { display: 'When a book is left at school, a student can bring it to the lost shelf. The teacher checks the name inside. Then the book can find its way back to its reader.', prompt: 'Which detail best supports the idea that the shelf helps return books?', choices: ['the teacher checks the name inside', 'the shelf is kept at school', 'the student brings in a book'], answer: 'the teacher checks the name inside', speechText: 'When a book is left at school, a student can bring it to the lost shelf. The teacher checks the name inside. Then the book can find its way back to its reader. Which detail best shows how books get returned? The teacher checks the name, the shelf is at school, or a student brings in a book?' },
      { display: 'Sea turtles hatch on sandy beaches. The tiny turtles crawl toward the ocean. They swim far away and return to a beach when they are grown.', prompt: 'What is the main idea?', choices: ['sea turtles grow and travel between beach and ocean', 'sea turtles build nests in the deep ocean', 'tiny turtles stay on the beach as they grow'], answer: 'sea turtles grow and travel between beach and ocean', speechText: 'Sea turtles hatch on sandy beaches. The tiny turtles crawl toward the ocean. They swim far away and return to a beach when they are grown. What is the main idea? Sea turtles grow and travel between beach and ocean, build nests in the deep ocean, or stay on the beach as they grow?' },
      { display: 'Jules noticed that the classroom was too noisy for reading. She made a quiet corner with pillows and a basket of books. Soon, classmates took turns reading there.', prompt: 'Which detail best supports the idea that Jules made a helpful reading space?', choices: ['classmates took turns reading there', 'the classroom was noisy before', 'Jules noticed the room'], answer: 'classmates took turns reading there', speechText: 'Jules noticed that the classroom was too noisy for reading. She made a quiet corner with pillows and a basket of books. Soon, classmates took turns reading there. Which detail shows the space was helpful? Classmates read there, the room was noisy before, or Jules noticed the room?' },
    ],
  },
];
const storyCastleActivityIds = storyCastleLevels.map((level) => level.id);
const adventureIslandLevels = [
  {
    id: '8b8e0001-2026-4a00-9000-000000000001', name: 'Level 1: Word-Order Beach', skill: 'Put words in sentence order', icon: '🏖️', unlockHint: 'Start here!', instructions: 'Read the words in each choice. Pick the sentence that makes sense.',
    questions: [
      { display: 'small · dog · the · ball · chased · a', prompt: 'Which sentence puts the words in the right order?', choices: ['The small dog chased a ball.', 'The dog small chased a ball.', 'A ball chased the small dog.'], answer: 'The small dog chased a ball.', speechText: 'Small, dog, the, ball, chased, a. Which sentence puts the words in the right order? The small dog chased a ball. The dog small chased a ball. A ball chased the small dog.' },
      { display: 'after · read · lunch · Maya · her · book', prompt: 'Which sentence puts the words in the right order?', choices: ['Maya read her book after lunch.', 'After read Maya her book lunch.', 'Her book Maya after lunch read.'], answer: 'Maya read her book after lunch.', speechText: 'After, read, lunch, Maya, her, book. Which sentence puts the words in the right order? Maya read her book after lunch. After read Maya her book lunch. Her book Maya after lunch read.' },
      { display: 'three · pond · we · ducks · saw · by · the', prompt: 'Which sentence puts the words in the right order?', choices: ['We saw three ducks by the pond.', 'Three ducks saw we by the pond.', 'By the pond we three saw ducks.'], answer: 'We saw three ducks by the pond.', speechText: 'Three, pond, we, ducks, saw, by, the. Which sentence puts the words in the right order? We saw three ducks by the pond. Three ducks saw we by the pond. By the pond we three saw ducks.' },
      { display: 'tower · built · brother · my · a · tall · and · I', prompt: 'Which sentence puts the words in the right order?', choices: ['My brother and I built a tall tower.', 'My brother built and I a tower tall.', 'A tall tower my and brother I built.'], answer: 'My brother and I built a tall tower.', speechText: 'Tower, built, brother, my, a, tall, and, I. Which sentence puts the words in the right order? My brother and I built a tall tower. My brother built and I a tower tall. A tall tower my and brother I built.' },
      { display: 'above · flew · kite · yellow · trees · the · the', prompt: 'Which sentence puts the words in the right order?', choices: ['The yellow kite flew above the trees.', 'The kite yellow above flew the trees.', 'Above the trees yellow the kite flew.'], answer: 'The yellow kite flew above the trees.', speechText: 'Above, flew, kite, yellow, trees, the, the. Which sentence puts the words in the right order? The yellow kite flew above the trees. The kite yellow above flew the trees. Above the trees yellow the kite flew.' },
    ],
  },
  {
    id: '8b8e0002-2026-4a00-9000-000000000002', name: 'Level 2: Capital & Punctuation Camp', skill: 'Use capitals and end marks', icon: '⛺', unlockHint: 'Finish Level 1 to open', instructions: 'Look at the first word, names, and the end of each sentence.',
    questions: [
      { display: 'Aa · . · !', prompt: 'Choose the sentence with correct capitals and punctuation.', choices: ['On Friday, Eli fed the ducks.', 'on Friday, Eli fed the ducks.', 'On Friday, Eli fed the ducks'], answer: 'On Friday, Eli fed the ducks.', speechText: 'Choose the sentence with correct capitals and punctuation. On Friday, Eli fed the ducks. On Friday, Eli fed the ducks. On Friday, Eli fed the ducks.' },
      { display: 'Aa · ? · .', prompt: 'Choose the sentence with correct capitals and punctuation.', choices: ['Where did you put my blue hat?', 'Where did you put my blue hat.', 'where did you put my blue hat?'], answer: 'Where did you put my blue hat?', speechText: 'Choose the sentence with correct capitals and punctuation. Where did you put my blue hat? Where did you put my blue hat. Where did you put my blue hat?' },
      { display: 'Names · Months · Aa', prompt: 'Choose the sentence with correct capitals and punctuation.', choices: ['We visited Aunt Rosa in May.', 'We visited aunt Rosa in may.', 'we visited Aunt Rosa in May'], answer: 'We visited Aunt Rosa in May.', speechText: 'Choose the sentence with correct capitals and punctuation. We visited Aunt Rosa in May. We visited aunt Rosa in may. We visited Aunt Rosa in May.' },
      { display: '“ ” · ! · .', prompt: 'Choose the sentence with correct capitals and punctuation.', choices: ['“Look at that!” said Jo.', '“look at that!” said Jo.', '“Look at that!” said jo'], answer: '“Look at that!” said Jo.', speechText: 'Choose the sentence with correct capitals and punctuation. Look at that! said Jo. Look at that! said Jo. Look at that! said Jo.' },
      { display: ', · and · .', prompt: 'Choose the sentence with correct capitals and punctuation.', choices: ['Please bring a coat, a snack, and a book.', 'Please bring a coat a snack and a book', 'please bring a coat, a snack, and a book.'], answer: 'Please bring a coat, a snack, and a book.', speechText: 'Choose the sentence with correct capitals and punctuation. Please bring a coat, a snack, and a book. Please bring a coat a snack and a book. Please bring a coat, a snack, and a book.' },
    ],
  },
  {
    id: '8b8e0003-2026-4a00-9000-000000000003', name: 'Level 3: Describe-It Jungle', skill: 'Add helpful describing details', icon: '🦜', unlockHint: 'Finish Level 2 to open', instructions: 'Choose a detail that helps your reader picture what happened.',
    questions: [
      { display: 'The bird sat on a branch near the pond. It sang to the chicks in its nest.', prompt: 'Which detail best helps you picture the bird?', choices: ['Its feathers shimmered blue in the sun.', 'A squirrel climbed the tree beside it.', 'The pond water made small ripples.'], answer: 'Its feathers shimmered blue in the sun.', speechText: 'The bird sat on a branch near the pond. It sang to the chicks in its nest. Which detail best helps you picture the bird? Its feathers shimmered blue in the sun. A squirrel climbed the tree beside it. The pond water made small ripples.' },
      { display: 'The puppy ran across the yard.', prompt: 'Which detail best tells how the puppy ran?', choices: ['with its ears flapping', 'under the kitchen table', 'after the movie ended'], answer: 'with its ears flapping', speechText: 'The puppy ran across the yard. Which detail best tells how it ran? With its ears flapping, under the kitchen table, or after the movie ended?' },
      { display: 'Rain fell on the garden.', prompt: 'Which detail best tells what the rain was like?', choices: ['in soft, steady drops', 'beside the garden gate', 'after the children went home'], answer: 'in soft, steady drops', speechText: 'Rain fell on the garden. Which detail best tells what the rain was like? In soft, steady drops, beside the garden gate, or after the children went home?' },
      { display: 'Tariq opened the treasure box. A small key turned in the lock.', prompt: 'Which detail best tells how Tariq opened the box?', choices: ['with a tiny brass key', 'while his sister read', 'near the end of the path'], answer: 'with a tiny brass key', speechText: 'Tariq opened the treasure box. A small key turned in the lock. Which detail best tells how he opened it? With a tiny brass key, while his sister read, or near the end of the path?' },
      { display: 'The friends crossed the bridge one at a time. It swayed when they stepped.', prompt: 'Which detail best explains why they crossed one at a time?', choices: ['It was narrow and wobbly.', 'It was painted red.', 'It crossed a small creek.'], answer: 'It was narrow and wobbly.', speechText: 'The friends crossed the bridge one at a time. It swayed when they stepped. Which detail best explains why they crossed one at a time? It was narrow and wobbly. It was painted red. It crossed a small creek.' },
    ],
  },
  {
    id: '8b8e0004-2026-4a00-9000-000000000004', name: 'Level 4: Sentence-Builder Summit', skill: 'Join ideas with and, but, or because', icon: '🏔️', unlockHint: 'Finish Level 3 to open', instructions: 'Join two ideas so your sentence tells how they fit together.',
    questions: [
      { display: 'It was raining. Sam wore his boots.', prompt: 'Which sentence tells why Sam wore his boots?', choices: ['Sam wore his boots because it was raining.', 'Sam wore his boots, but it was raining.', 'Sam wore his boots and it was raining.'], answer: 'Sam wore his boots because it was raining.', speechText: 'It was raining. Sam wore his boots. Which sentence tells why? Sam wore his boots because it was raining. Sam wore his boots, but it was raining. Sam wore his boots and it was raining.' },
      { display: 'Nia likes apples. She does not like pears.', prompt: 'Which word best joins these ideas?', choices: ['Nia likes apples, but she does not like pears.', 'Nia likes apples because she does not like pears.', 'Nia likes apples and she does not like pears.'], answer: 'Nia likes apples, but she does not like pears.', speechText: 'Nia likes apples. She does not like pears. Which sentence joins these ideas best? Nia likes apples, but she does not like pears. Nia likes apples because she does not like pears. Nia likes apples and she does not like pears.' },
      { display: 'Ben found a shiny shell. He put it in his pocket.', prompt: 'Which word best joins these ideas?', choices: ['Ben found a shiny shell, and he put it in his pocket.', 'Ben found a shiny shell, but he put it in his pocket.', 'Ben found a shiny shell because he put it in his pocket.'], answer: 'Ben found a shiny shell, and he put it in his pocket.', speechText: 'Ben found a shiny shell. He put it in his pocket. Which sentence joins these ideas best? Ben found a shiny shell, and he put it in his pocket. Ben found a shiny shell, but he put it in his pocket. Ben found a shiny shell because he put it in his pocket.' },
      { display: 'The rain started. We hurried inside.', prompt: 'Which sentence tells why we hurried?', choices: ['We hurried inside because the rain started.', 'We hurried inside, but the rain started.', 'We hurried inside and the rain started.'], answer: 'We hurried inside because the rain started.', speechText: 'The rain started. We hurried inside. Which sentence tells why? We hurried inside because the rain started. We hurried inside, but the rain started. We hurried inside and the rain started.' },
      { display: 'The team was tired. They finished the puzzle.', prompt: 'Which word best joins these ideas?', choices: ['The team was tired, but they finished the puzzle.', 'The team was tired because they finished the puzzle.', 'The team was tired and they finished the puzzle.'], answer: 'The team was tired, but they finished the puzzle.', speechText: 'The team was tired. They finished the puzzle. Which sentence joins these ideas best? The team was tired, but they finished the puzzle. The team was tired because they finished the puzzle. The team was tired and they finished the puzzle.' },
    ],
  },
];
const adventureIslandActivityIds = adventureIslandLevels.map((level) => level.id);
const finalChallengeLevels = [
  {
    id: '9c8e0001-2026-4a00-9000-000000000001', name: 'Level 1: Sound & Spelling Sprint', skill: 'Mix phonics and spelling', icon: '⚡', unlockHint: 'Start here!', instructions: 'Use your sound and spelling skills to race through each question.',
    questions: [
      { display: 'thunder', prompt: 'Which two letters spell the first sound in thunder?', choices: ['TH', 'SH', 'CH'], answer: 'TH', speechText: 'Thunder. Which two letters spell the first sound in thunder? T H, S H, or C H?' },
      { display: 'bright', prompt: 'Which word rhymes with bright?', choices: ['night', 'bring', 'brick'], answer: 'night', speechText: 'Bright. Which word rhymes with bright? Night, bring, or brick?' },
      { display: 'crab', prompt: 'Which word begins with the same blend as crab?', choices: ['crane', 'grab', 'train'], answer: 'crane', speechText: 'Crab. Which word begins with the same blend as crab? Crane, grab, or train?' },
      { display: 'A ___ grew by the garden gate.', prompt: 'Which spelling completes the sentence?', choices: ['bloom', 'blume', 'broom'], answer: 'bloom', speechText: 'A bloom grew by the garden gate. Which spelling completes the sentence? Bloom, blume, or broom?' },
      { display: 'lunch', prompt: 'What sound do you hear at the end of lunch?', choices: ['CH', 'SH', 'TH'], answer: 'CH', speechText: 'Lunch. What sound do you hear at the end of lunch? C H, S H, or T H?' },
    ],
  },
  {
    id: '9c8e0002-2026-4a00-9000-000000000002', name: 'Level 2: Meaning Mission', skill: 'Use vocabulary and sentence clues', icon: '🧭', unlockHint: 'Finish Level 1 to open', instructions: 'Read carefully. Use what happens to figure out the words.',
    questions: [
      { display: 'Ava ran up the hill to catch her friends. At the top, she paused and took a few deep breaths.', prompt: 'What does paused mean here?', choices: ['stopped for a short time', 'started to run faster', 'looked for a lost item'], answer: 'stopped for a short time', speechText: 'Ava ran up the hill to catch her friends. At the top, she paused and took a few deep breaths. What does paused mean here? Stopped for a short time, started to run faster, or looked for a lost item?' },
      { display: 'The path was slippery after the rain. Ben held the rail as he walked down the hill.', prompt: 'What does slippery mean?', choices: ['easy to slide on', 'hard to see', 'rough to touch'], answer: 'easy to slide on', speechText: 'The path was slippery after the rain. Ben held the rail as he walked down the hill. What does slippery mean? Easy to slide on, hard to see, or rough to touch?' },
      { display: 'Milo put his library book ___ the shelf beside the window.', prompt: 'Choose the word that completes the sentence.', choices: ['on', 'at', 'from'], answer: 'on', speechText: 'Milo put his library book on the shelf beside the window. Choose the word that completes the sentence: on, at, or from.' },
      { display: 'The puppy nudged its empty bowl toward Dad. Dad filled it with food.', prompt: 'What does nudged mean?', choices: ['pushed gently', 'hid carefully', 'carried quickly'], answer: 'pushed gently', speechText: 'The puppy nudged its empty bowl toward Dad. Dad filled it with food. What does nudged mean? Pushed gently, hid carefully, or carried quickly?' },
      { display: 'Rae checked every pocket for her bus card. When she found it, she smiled and relaxed her shoulders.', prompt: 'How did Rae probably feel when she found the card?', choices: ['relieved', 'curious', 'impatient'], answer: 'relieved', speechText: 'Rae checked every pocket for her bus card. When she found it, she smiled and relaxed her shoulders. How did Rae probably feel? Relieved, curious, or impatient?' },
    ],
  },
  {
    id: '9c8e0003-2026-4a00-9000-000000000003', name: 'Level 3: Story-Clue Expedition', skill: 'Connect story details and clues', icon: '🗺️', unlockHint: 'Finish Level 2 to open', instructions: 'Put story clues together to figure out what happened and why.',
    questions: [
      { display: 'The class heard a rumble outside. Dark clouds covered the playground, so Ms. Chen moved the art supplies away from the open windows.', prompt: 'Why did Ms. Chen move the supplies?', choices: ['a storm might bring rain inside', 'the class was ready for art', 'the playground was too sunny'], answer: 'a storm might bring rain inside', speechText: 'The class heard a rumble outside. Dark clouds covered the playground, so Ms. Chen moved the art supplies away from the open windows. Why did she move the supplies? A storm might bring rain inside, the class was ready for art, or the playground was too sunny.' },
      { display: 'First, Jo sorted the buttons by color. Next, she sewed two on the loose pocket. Then she tried on her coat and checked the mirror.', prompt: 'What did Jo do right after sorting the buttons?', choices: ['sewed two onto the pocket', 'tried on her coat', 'looked in the mirror'], answer: 'sewed two onto the pocket', speechText: 'First, Jo sorted the buttons by color. Next, she sewed two on the loose pocket. Then she tried on her coat and checked the mirror. What did she do right after sorting? Sewed two onto the pocket, tried on the coat, or looked in the mirror?' },
      { display: 'A rabbit’s tracks stopped beside a patch of clover. A few leaves were missing, and the soft dirt showed a small paw print.', prompt: 'Which detail is the strongest clue that a rabbit ate there?', choices: ['a few clover leaves were missing', 'the tracks stopped nearby', 'the dirt was soft'], answer: 'a few clover leaves were missing', speechText: 'A rabbit’s tracks stopped beside a patch of clover. A few leaves were missing, and the soft dirt showed a small paw print. Which detail is the strongest clue that a rabbit ate there? A few clover leaves were missing, the tracks stopped nearby, or the dirt was soft.' },
      { display: 'When the lights went out, the room became quiet. Leo found a flashlight in the drawer and read the map by its beam.', prompt: 'Where is Leo most likely?', choices: ['inside a dark room', 'outside in bright sun', 'underwater in a cave'], answer: 'inside a dark room', speechText: 'When the lights went out, the room became quiet. Leo found a flashlight in the drawer and read the map by its beam. Where is Leo most likely? Inside a dark room, outside in bright sun, or underwater in a cave?' },
      { display: 'Nina’s paper airplane landed behind the bookcase. She asked her partner to hold the books aside while she reached for it. They cheered when it flew again.', prompt: 'How did Nina probably feel when the plane flew again?', choices: ['pleased', 'confused', 'sleepy'], answer: 'pleased', speechText: 'Nina’s paper airplane landed behind the bookcase. She asked her partner to hold the books aside while she reached for it. They cheered when it flew again. How did Nina probably feel? Pleased, confused, or sleepy?' },
    ],
  },
  {
    id: '9c8e0004-2026-4a00-9000-000000000004', name: 'Level 4: Grand Reader Quest', skill: 'Bring every reading skill together', icon: '🏆', unlockHint: 'Finish Level 3 to open', instructions: 'This is your biggest quest. Read, listen, and use all your skills!',
    questions: [
      { display: 'Luca saw puddles on the path. He pulled on his boots before going outside.', prompt: 'Which sentence best joins the ideas?', choices: ['Luca put on his boots because puddles covered the path.', 'Luca put on his boots, but puddles covered the path.', 'Luca put on his boots and puddles covered the path.'], answer: 'Luca put on his boots because puddles covered the path.', speechText: 'Luca saw puddles on the path. He pulled on his boots before going outside. Which sentence best joins the ideas? Luca put on his boots because puddles covered the path. Luca put on his boots, but puddles covered the path. Luca put on his boots and puddles covered the path.' },
      { display: 'The team will ___ the trail sign before the hike.', prompt: 'Which spelling completes the sentence?', choices: ['paint', 'painte', 'pint'], answer: 'paint', speechText: 'The team will paint the trail sign before the hike. Which spelling completes the sentence? Paint, painte, or pint?' },
      { display: 'Mina read the directions twice. She gathered paper, scissors, and glue. Soon, she had a paper kite ready to fly.', prompt: 'What is the story mostly about?', choices: ['Mina follows steps to make a kite', 'Mina learns how to fly a plane', 'Mina cleans up her art supplies'], answer: 'Mina follows steps to make a kite', speechText: 'Mina read the directions twice. She gathered paper, scissors, and glue. Soon, she had a paper kite ready to fly. What is the story mostly about? Mina follows steps to make a kite, learns how to fly a plane, or cleans up her art supplies?' },
      { display: 'The kitten crept toward the bowl, moving slowly so the sleeping dog would not wake.', prompt: 'What does crept mean here?', choices: ['moved quietly and carefully', 'jumped high and fast', 'called loudly for help'], answer: 'moved quietly and carefully', speechText: 'The kitten crept toward the bowl, moving slowly so the sleeping dog would not wake. What does crept mean here? Moved quietly and carefully, jumped high and fast, or called loudly for help?' },
      { display: '“I found the shell!” said Omar. He brushed off the sand and placed it beside the note in his bag.', prompt: 'Which sentence is written correctly?', choices: ['“I found the shell!” said Omar.', '“i found the shell!” said Omar.', '“I found the shell!” said omar'], answer: '“I found the shell!” said Omar.', speechText: 'I found the shell! said Omar. He brushed off the sand and placed it beside the note in his bag. Which sentence is written correctly? I found the shell! said Omar. I found the shell! said Omar. I found the shell! said Omar.' },
    ],
  },
];
const finalChallengeActivityIds = finalChallengeLevels.map((level) => level.id);
const readingQuestActivityIds = [...whisperingForestActivityIds, ...wordOceanActivityIds];
const studentQuestActivityIds = [...readingQuestActivityIds, ...spaceSpellingActivityIds, ...storyCastleActivityIds, ...adventureIslandActivityIds, ...finalChallengeActivityIds];
const allReadingQuestLevels = [...whisperingForestLevels, ...wordOceanLevels, ...spaceSpellingLevels, ...storyCastleLevels, ...adventureIslandLevels, ...finalChallengeLevels];
function createQuestAttemptId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (character) => {
    const random = Math.floor(Math.random() * 16);
    return (character === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

function questProgressFromAttempts(attempts) {
  const completedLevelIds = [...new Set(attempts.map((attempt) => attempt.activity_id))];
  const forestComplete = completedLevelIds.includes(whisperingForestLevels[3].id);
  const oceanComplete = completedLevelIds.includes(wordOceanLevels[3].id);
  const spaceSpellingComplete = completedLevelIds.includes(spaceSpellingLevels[3].id);
  const storyCastleComplete = completedLevelIds.includes(storyCastleLevels[3].id);
  const adventureIslandComplete = completedLevelIds.includes(adventureIslandLevels[3].id);
  const finalChallengeComplete = completedLevelIds.includes(finalChallengeLevels[3].id);
  const hasForestAttempts = attempts.some((attempt) => whisperingForestActivityIds.includes(attempt.activity_id));
  return {
    completedWorldIds: [
      ...(forestComplete ? ['whispering-forest'] : []),
      ...(oceanComplete ? ['word-ocean'] : []),
      ...(spaceSpellingComplete ? ['space-spelling-station'] : []),
      ...(storyCastleComplete ? ['story-castle'] : []),
      ...(adventureIslandComplete ? ['adventure-island'] : []),
      ...(finalChallengeComplete ? ['final-challenge'] : []),
    ],
    totalStars: attempts.reduce((total, attempt) => total + attempt.correct_count, 0),
    badges: [
      ...(hasForestAttempts ? [{ id: 'forest-sound-scout', name: 'Forest Sound Scout', icon: '🌿' }] : []),
      ...(finalChallengeComplete ? [{ id: 'reading-quest-champion', name: 'Reading Quest Champion', icon: '🏆' }] : []),
    ],
    attemptIds: attempts.map((attempt) => attempt.id),
    completedLevelIds,
  };
}

function QuestWorldHub({ world, levels, completedLevelIds, onBack, onSelectLevel }) {
  return (
    <section className={`forest-level forest-hub quest-theme-${world.theme}`} aria-labelledby="forest-hub-heading">
      <button className="quest-back-button" type="button" onClick={onBack}>← Back to the map</button>
      <div className="forest-level-heading">
        <span className="forest-level-icon" aria-hidden="true">{world.icon}</span>
        <div><p className="eyebrow">{world.skill.toUpperCase()} ADVENTURE</p><h2 id="forest-hub-heading">{world.name}</h2></div>
      </div>
      <p className="forest-instructions">Choose a trail. Finish each one to discover the next!</p>
      <ol className="forest-level-route">
        {levels.map((level, index) => {
          const isUnlocked = index === 0 || completedLevelIds.includes(levels[index - 1].id);
          const isComplete = completedLevelIds.includes(level.id);
          return (
            <li key={level.id}>
              <button
                className={`forest-level-choice ${isComplete ? 'is-complete' : ''}`}
                type="button"
                disabled={!isUnlocked}
                onClick={() => onSelectLevel(level.id)}
                aria-label={`${level.name}, ${isComplete ? 'complete' : isUnlocked ? 'unlocked' : 'locked'}`}
              >
                <span className="forest-choice-icon" aria-hidden="true">{isComplete ? '✅' : isUnlocked ? level.icon : '🔒'}</span>
                <span className="forest-choice-copy"><strong>{level.name}</strong><small>{level.skill}</small><span>{isComplete ? 'Trail complete · Play again' : isUnlocked ? 'Ready to explore · 5 questions' : level.unlockHint}</span></span>
                <span className="forest-choice-arrow" aria-hidden="true">{isUnlocked ? '➜' : '🔒'}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function ReadingQuestRound({ world, levels, level, onBack, onSaveAttempt }) {
  const questions = level.questions;
  const isFinalCompletionRound = world.id === 'final-challenge' && level.id === levels[levels.length - 1].id;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState(() => Array(questions.length).fill(null));
  const [selectedChoice, setSelectedChoice] = useState('');
  const [feedback, setFeedback] = useState('');
  const [result, setResult] = useState(null);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const startTime = useRef(Date.now());
  const attemptId = useRef(createQuestAttemptId());
  const question = questions[questionIndex];
  const localCorrectCount = answers.reduce((count, answer, index) => count + (answer === questions[index].answer ? 1 : 0), 0);

  function hearQuestion() {
    if (!('speechSynthesis' in window)) {
      setFeedback('Sound is not available in this browser. You can still read the question.');
      return;
    }
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(question.speechText));
  }

  function chooseAnswer(choice) {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    setAnswers((current) => current.map((answer, index) => index === questionIndex ? choice : answer));
    setFeedback(choice === question.answer
      ? world.theme === 'ocean' ? 'Great thinking! You got it! ⭐' : world.theme === 'space' ? 'Great spelling! You got it! ⭐' : world.theme === 'castle' ? 'Great reading! You got it! ⭐' : world.theme === 'island' ? 'Great sentence building! You got it! ⭐' : world.theme === 'final' ? 'Amazing questing! You got it! ⭐' : 'Great listening! You got it! ⭐'
      : `Good try! The answer is ${question.answer}. You can keep going!`);
  }

  async function saveRound() {
    setSaving(true);
    setSaveError('');
    let response;
    try {
      response = await onSaveAttempt({
        attempt_id: attemptId.current,
        activity_id: level.id,
        answers,
        duration_seconds: Math.max(0, Math.round((Date.now() - startTime.current) / 1000)),
      });
    } catch {
      response = { error: 'We could not save this round yet. Please try again.' };
    }
    setSaving(false);
    if (response?.error) {
      setResult({ correctCount: localCorrectCount, starsEarned: localCorrectCount, saved: false });
      setSaveError(response.error);
      return;
    }
    setResult({
      correctCount: response.correct_count,
      starsEarned: response.stars_earned,
      saved: true,
    });
  }

  async function continueRound() {
    if (!selectedChoice) return;
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((index) => index + 1);
      setSelectedChoice('');
      setFeedback('');
      return;
    }
    await saveRound();
  }

  if (result) {
    return (
      <section className={`forest-level forest-results quest-theme-${world.theme}`} aria-labelledby="quest-round-results-heading">
        <button className="quest-back-button" type="button" onClick={onBack}>← Back to {world.name} trails</button>
        <span className="forest-result-art" aria-hidden="true">{result.correctCount === questions.length ? '🏆' : '🌟'}</span>
        <p className="eyebrow">{isFinalCompletionRound && result.saved ? 'READING QUEST COMPLETE' : 'TRAIL COMPLETE'}</p>
        <h2 id="quest-round-results-heading">{isFinalCompletionRound && result.saved ? 'You are a Reading Quest Champion!' : 'You did it, reader!'}</h2>
        <p className="forest-results-score">{result.correctCount} out of {questions.length} correct</p>
        <p className="forest-results-stars">⭐ {result.starsEarned} {result.starsEarned === 1 ? 'star' : 'stars'} earned</p>
        {result.saved ? (
          <p className="forest-save-status" role="status">{world.id === 'final-challenge' && level.id === levels[levels.length - 1].id ? 'You finished the whole Reading Quest! Your Reading Quest Champion badge is waiting on the map.' : `Your ${level.name} adventure is saved! ${level.id === levels[levels.length - 1].id ? `${world.name} is complete!` : 'A new trail is ready when you are!'}`}</p>
        ) : (
          <div className="forest-save-error" role="alert">
            <p>{saveError || 'Your score could not be saved yet.'}</p>
            <button className="small-button" type="button" onClick={saveRound} disabled={saving}>
              {saving ? 'Saving…' : 'Try saving again'}
            </button>
          </div>
        )}
        <button className="start-button forest-map-return" type="button" onClick={onBack}>Return to {world.name} trails</button>
      </section>
    );
  }

  return (
    <section className={`forest-level quest-level-game quest-theme-${world.theme}`} aria-labelledby="quest-round-heading">
      <button className="quest-back-button" type="button" onClick={onBack}>← Back to {world.name} trails</button>
      <div className="forest-level-heading">
        <span className="forest-level-icon" aria-hidden="true">{level.icon}</span>
        <div><p className="eyebrow">{world.name.toUpperCase()} · {world.skill.toUpperCase()}</p><h2 id="quest-round-heading">{level.name}</h2></div>
      </div>
      <p className="forest-instructions">{level.instructions || 'Listen to the word, think about its sounds, and tap your answer.'}</p>
      <div className="forest-progress-row"><span>Question {questionIndex + 1} of {questions.length}</span><span>⭐ {localCorrectCount}</span></div>
      <div className="forest-progress-track" role="progressbar" aria-label="Round progress" aria-valuemin="0" aria-valuemax={questions.length} aria-valuenow={questionIndex + 1}><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
      <div className="forest-question-card">
        <p className="forest-word" aria-label={question.display === '_at' ? 'blank at' : question.display}>{question.display}</p>
        <button className="forest-hear-button" type="button" onClick={hearQuestion}>🔊 Hear the question</button>
        <h3>{question.prompt}</h3>
        <div className={`forest-answer-grid ${question.choices.every((choice) => choice.length === 1) ? 'forest-letter-answers' : ''}`}>
          {question.choices.map((choice) => (
            <button
              className={`forest-answer-button ${selectedChoice === choice ? choice === question.answer ? 'is-correct' : 'is-wrong' : ''}`}
              key={choice}
              type="button"
              onClick={() => chooseAnswer(choice)}
              disabled={Boolean(selectedChoice)}
            >
              {choice}
            </button>
          ))}
        </div>
        {feedback && <p className={`forest-feedback ${selectedChoice === question.answer ? 'forest-feedback-correct' : 'forest-feedback-gentle'}`} role="status">{feedback}</p>}
        {selectedChoice && (
          <button className="start-button forest-next-button" type="button" onClick={continueRound} disabled={saving}>
            {saving ? 'Saving your stars…' : questionIndex === questions.length - 1 ? 'See my stars' : 'Next question'}
          </button>
        )}
      </div>
      <p className="forest-level-hint">Listen, think, and choose. You earn one star for each correct answer!</p>
    </section>
  );
}

function ReadingQuestHome({ profile, student, className, questAttempts, onSaveAttempt, onSignOut, signingOut }) {
  const [attempts, setAttempts] = useState(questAttempts);
  const progress = questProgressFromAttempts(attempts);
  const [selectedWorldId, setSelectedWorldId] = useState(null);
  const [selectedLevelId, setSelectedLevelId] = useState(null);
  const selectedWorld = readingQuestWorlds.find((world) => world.id === selectedWorldId) ?? null;
  const selectedWorldLevels = selectedWorldId === 'whispering-forest'
    ? whisperingForestLevels
    : selectedWorldId === 'word-ocean' ? wordOceanLevels
    : selectedWorldId === 'space-spelling-station' ? spaceSpellingLevels
      : selectedWorldId === 'story-castle' ? storyCastleLevels
        : selectedWorldId === 'adventure-island' ? adventureIslandLevels
          : selectedWorldId === 'final-challenge' ? finalChallengeLevels : [];
  const selectedLevel = allReadingQuestLevels.find((level) => level.id === selectedLevelId) ?? null;

  async function saveQuestAttempt(payload) {
    const response = await onSaveAttempt(payload);
    if (response?.error) return response;
    setAttempts((current) => current.some((attempt) => attempt.id === response.attempt_id)
      ? current
      : [...current, {
        id: response.attempt_id,
        activity_id: payload.activity_id,
        correct_count: response.correct_count,
        question_count: response.question_count,
      }]);
    return response;
  }

  return (
    <main className="reading-quest-page">
      <div className="page-shell">
        <AppHeader session role="student" onSignOut={onSignOut} signingOut={signingOut} />
        <section className="quest-welcome skip-target" id="main-content" tabIndex={-1} aria-label="Student profile and rewards">
          <div className="quest-player">
            <span className="quest-player-avatar" aria-hidden="true">{student.avatar || '🧒'}</span>
            <div><p className="eyebrow">READY, READER?</p><h1>{student.display_name || profile.display_name}’s Reading Quest</h1><p>{className}</p></div>
          </div>
          <div className="quest-star-total" aria-label={`${progress.totalStars} stars`}><span aria-hidden="true">⭐</span><strong>{progress.totalStars}</strong><small>stars</small></div>
        </section>

        {selectedWorldLevels.length ? selectedLevel ? (
          <ReadingQuestRound
            key={selectedLevel.id}
            world={selectedWorld}
            levels={selectedWorldLevels}
            level={selectedLevel}
            onBack={() => setSelectedLevelId(null)}
            onSaveAttempt={saveQuestAttempt}
          />
        ) : (
          <QuestWorldHub
            world={selectedWorld}
            levels={selectedWorldLevels}
            completedLevelIds={progress.completedLevelIds}
            onBack={() => setSelectedWorldId(null)}
            onSelectLevel={setSelectedLevelId}
          />
        ) : selectedWorld ? (
          <section className={`quest-world-preview quest-theme-${selectedWorld.theme}`} aria-labelledby="quest-world-heading">
            <button className="quest-back-button" type="button" onClick={() => setSelectedWorldId(null)}>← Back to the map</button>
            <div className="quest-world-preview-art" aria-hidden="true">{selectedWorld.icon}<span>✦</span></div>
            <p className="eyebrow">{selectedWorld.skill.toUpperCase()}</p>
            <h2 id="quest-world-heading">{selectedWorld.name}</h2>
            <p>{selectedWorld.invitation}</p>
            <div className="quest-coming-soon"><span aria-hidden="true">🌱</span><span>Activities are growing here. Check back soon!</span></div>
          </section>
        ) : (
          <>
            <section className="quest-map-section" aria-labelledby="quest-map-heading">
              <div className="quest-section-heading"><div><p className="eyebrow">YOUR BIG ADVENTURE</p><h2 id="quest-map-heading">Choose a world</h2></div><span className="quest-map-hint">Finish one world to open the next!</span></div>
              <ol className="quest-world-route">
                {readingQuestWorlds.map((world, index) => {
                  const isUnlocked = readingQuestWorlds.slice(0, index)
                    .every((previousWorld) => progress.completedWorldIds.includes(previousWorld.id));
                  const isComplete = progress.completedWorldIds.includes(world.id);
                  return (
                    <li className={`quest-route-stop quest-theme-${world.theme}`} key={world.id}>
                      <button
                        className="quest-world-button"
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => isUnlocked && setSelectedWorldId(world.id)}
                        aria-label={`${world.name}, ${world.skill}${isComplete ? ', completed' : isUnlocked ? ', unlocked' : ', locked'}`}
                      >
                        <span className="quest-world-icon" aria-hidden="true">{isComplete ? '✅' : isUnlocked ? world.icon : '🔒'}</span>
                        <span className="quest-world-copy"><strong>{world.name}</strong><small>{world.skill}</small><span>{isComplete ? 'World complete!' : isUnlocked ? 'Tap to explore' : `Finish ${readingQuestWorlds[index - 1].name} to unlock`}</span></span>
                        <span className="quest-world-state" aria-hidden="true">{isComplete ? '⭐' : isUnlocked ? '➜' : '🔒'}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>

            <section className="quest-rewards" aria-labelledby="quest-rewards-heading">
              <div className="quest-section-heading"><div><p className="eyebrow">YOUR TREASURE CHEST</p><h2 id="quest-rewards-heading">Badges and rewards</h2></div><span className="quest-reward-sparkle" aria-hidden="true">✨</span></div>
              {progress.badges.length ? (
                <div className="quest-badge-list">{progress.badges.map((badge) => <span className="quest-badge" key={badge.id}>{badge.icon} {badge.name}</span>)}</div>
              ) : (
                <div className="quest-empty-rewards"><span aria-hidden="true">🏅</span><p>Your first badge is waiting at the end of an adventure!</p></div>
              )}
            </section>
            {progress.completedWorldIds.includes('final-challenge') && <p className="quest-completion-banner" role="status">🎉 You completed every Reading Quest world. You are a Reading Quest Champion! 🏆</p>}
          </>
        )}
        <AppFooter message="Every adventure starts with one word." />
      </div>
    </main>
  );
}

function SiteAssistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function askAssistant(event) {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage || loading) return;

    setQuestion(trimmedMessage);
    setMessage('');
    setAnswer('');
    setError('');
    setLoading(true);

    try {
      const { data, error: functionError } = await supabase.functions.invoke('site-assistant', {
        body: { message: trimmedMessage },
      });
      if (functionError || typeof data?.answer !== 'string') {
        throw new Error('Assistant request failed');
      }
      setAnswer(data.answer);
    } catch {
      setError('I couldn’t get an answer just now. Please try again in a moment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        className="assistant-launcher"
        type="button"
        aria-expanded={open}
        aria-controls="site-assistant-panel"
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <span aria-hidden="true">💬</span> Need help?
      </button>
      {open && (
        <section className="assistant-panel" id="site-assistant-panel" aria-label="Site Assistant">
          <header className="assistant-header">
            <div>
              <p className="eyebrow">LITTLE BOOK CLUB</p>
              <h2>Site Assistant</h2>
            </div>
            <button className="assistant-close" type="button" aria-label="Close assistant" onClick={() => setOpen(false)}>
              ×
            </button>
          </header>
          <div className="assistant-content" aria-live="polite" aria-busy={loading}>
            <p className="assistant-welcome">AI-powered website help. This assistant can explain how to use the site, but it cannot change student records or account data. AI responses may be incorrect, so important information should be verified.</p>
            {question && <p className="assistant-question"><strong>You asked</strong><br />{question}</p>}
            {loading && <p className="assistant-loading" role="status">Thinking…</p>}
            {answer && <p className="assistant-answer"><strong>Site Assistant</strong><br />{answer}</p>}
            {error && <p className="form-message error-message" role="alert">{error}</p>}
          </div>
          <form className="assistant-form" onSubmit={askAssistant}>
            <label className="sr-only" htmlFor="assistant-message">Your question</label>
            <textarea
              id="assistant-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={500}
              placeholder="Type a question…"
              rows={2}
              required
              disabled={loading}
            />
            <button className="small-button" type="submit" disabled={loading || !message.trim()}>
              {loading ? 'Asking…' : 'Ask'}
            </button>
          </form>
        </section>
      )}
    </>
  );
}

function EmptyState({ children }) {
  return <p className="empty-state">{children}</p>;
}

function StudentCard({ student, className, latestAttempt, onSaveScore, saving, onStartPractice, onCreateLogin, onViewProgress }) {
  const [score, setScore] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginUsername, setLoginUsername] = useState(student.username || '');
  const [loginPin, setLoginPin] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const latestScore = latestAttempt
    ? Math.round((latestAttempt.correct_count / latestAttempt.question_count) * 100)
    : null;

  function submitScore(event) {
    event.preventDefault();
    const numericScore = Number(score);
    if (Number.isInteger(numericScore) && numericScore >= 0 && numericScore <= 100) {
      onSaveScore(student.id, numericScore);
      setScore('');
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    if (!onCreateLogin || loginLoading) return;
    setLoginLoading(true);
    setLoginError('');
    setLoginSuccess(false);
    try {
      const result = await onCreateLogin(student.id, loginUsername.trim(), loginPin);
      setLoginPin('');
      if (result?.error) {
        setLoginError(result.error);
      } else {
        setLoginUsername(result?.username || loginUsername.trim().toLowerCase());
        setLoginSuccess(true);
        setLoginOpen(false);
      }
    } catch {
      setLoginPin('');
      setLoginError('We could not create this login. Please try again.');
    } finally {
      setLoginLoading(false);
    }
  }

  return (
    <article className="student-card">
      <div className="student-card-heading">
        <span className="student-avatar" aria-hidden="true">🧒</span>
        <div>
          <h3>{student.display_name}</h3>
          <p>{className || 'Class'}</p>
        </div>
      </div>
      <div className="score-summary">
        <span>Latest literacy score</span>
        <strong>{latestScore === null ? '—' : `${latestScore}%`}</strong>
      </div>
      {latestAttempt && (
        <p className="score-date">Recorded {new Date(latestAttempt.completed_at).toLocaleDateString()}</p>
      )}
      {onSaveScore && (
        <form className="score-form" onSubmit={submitScore}>
          <label className="field-label" htmlFor={`score-${student.id}`}>Add score (0–100)</label>
          <div className="inline-form-row">
            <input
              id={`score-${student.id}`}
              type="number"
              min="0"
              max="100"
              step="1"
              inputMode="numeric"
              required
              value={score}
              onChange={(event) => setScore(event.target.value)}
            />
            <button className="small-button" type="submit" disabled={saving || score === ''}>
              {saving ? 'Saving…' : 'Save score'}
            </button>
          </div>
        </form>
      )}
      {onStartPractice && (
        <button className="small-button practice-launch" type="button" onClick={() => onStartPractice(student)}>
          ▶ Start Practice
        </button>
      )}
      {onViewProgress && (
        <button className="small-button student-progress-launch" type="button" onClick={() => onViewProgress(student.id)}>
          View literacy progress
        </button>
      )}
      {onCreateLogin && (
        <div className="student-login-tools">
          {student.auth_user_id || loginSuccess ? (
            <p className="student-login-status" role="status">
              ✓ Login created for <strong>{student.username || loginUsername}</strong>
            </p>
          ) : (
            <button
              className="small-button create-login-button"
              type="button"
              onClick={() => { setLoginOpen((open) => !open); setLoginError(''); }}
              aria-expanded={loginOpen}
            >
              {loginOpen ? 'Cancel' : 'Create Login'}
            </button>
          )}
          {loginOpen && !student.auth_user_id && (
            <form className="create-login-form" onSubmit={submitLogin}>
              <p className="form-hint">Choose a username and a 6–12 digit PIN. Keep the PIN private and share it with the student securely.</p>
              <label className="field-label" htmlFor={`student-username-${student.id}`}>Student username</label>
              <input
                id={`student-username-${student.id}`}
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                minLength="3"
                maxLength="20"
                pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,19}"
                title="Use 3–20 letters, numbers, underscores, or hyphens. Start with a letter or number."
                required
                value={loginUsername}
                onChange={(event) => setLoginUsername(event.target.value)}
              />
              <label className="field-label" htmlFor={`student-pin-${student.id}`}>PIN (6–12 digits)</label>
              <input
                id={`student-pin-${student.id}`}
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                minLength="6"
                maxLength="12"
                pattern="[0-9]{6,12}"
                required
                value={loginPin}
                onChange={(event) => setLoginPin(event.target.value)}
              />
              {loginError && <p className="form-message error-message" role="alert">{loginError}</p>}
              <button className="small-button" type="submit" disabled={loginLoading}>
                {loginLoading ? 'Creating…' : 'Create student login'}
              </button>
            </form>
          )}
          {loginSuccess && <p className="form-hint" role="status">The student can now sign in with this username and PIN.</p>}
        </div>
      )}
    </article>
  );
}

function scorePercent(attempt) {
  return attempt ? Math.round((attempt.correct_count / attempt.question_count) * 100) : null;
}

function averageAttemptScore(attempts) {
  const totals = attempts.reduce((result, attempt) => ({
    correct: result.correct + attempt.correct_count,
    questions: result.questions + attempt.question_count,
  }), { correct: 0, questions: 0 });
  return totals.questions ? Math.round((totals.correct / totals.questions) * 100) : null;
}

function StudentProgressCoach({ studentId }) {
  const [question, setQuestion] = useState('');
  const [askedQuestion, setAskedQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function askCoach(event) {
    event.preventDefault();
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || loading) return;

    setAskedQuestion(trimmedQuestion);
    setAnswer('');
    setError('');
    setLoading(true);
    try {
      const { data, error: functionError } = await supabase.functions.invoke('student-progress-coach', {
        body: { studentId, question: trimmedQuestion },
      });
      if (functionError || typeof data?.answer !== 'string') {
        throw new Error('Progress coach request failed');
      }
      setAnswer(data.answer);
    } catch {
      setError('I couldn’t get a progress suggestion just now. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel student-progress-coach" aria-labelledby="student-progress-coach-heading">
      <div className="student-progress-coach-heading">
        <p className="eyebrow">TEACHER SUPPORT</p>
        <h3 id="student-progress-coach-heading">AI Student Progress Coach</h3>
        <p>Ask for a practice idea based on this student’s saved Forest and Word Ocean results.</p>
        <p className="form-hint">AI-generated suggestion. This coach uses the student’s saved Reading Quest results. It may miss important context and should not replace teacher judgment.</p>
      </div>
      <div className="student-progress-coach-response" aria-live="polite" aria-busy={loading}>
        {askedQuestion && <p className="student-progress-coach-question"><strong>You asked</strong><br />{askedQuestion}</p>}
        {loading && <p className="student-progress-coach-loading" role="status">Looking at the saved Reading Quest scores…</p>}
        {answer && <p className="student-progress-coach-answer"><strong>Progress Coach</strong><br />{answer}</p>}
        {error && <p className="form-message error-message" role="alert">{error}</p>}
      </div>
      <form className="student-progress-coach-form" onSubmit={askCoach}>
        <label className="sr-only" htmlFor="student-progress-coach-question">Ask about this student’s progress</label>
        <textarea
          id="student-progress-coach-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={500}
          rows={3}
          placeholder="What should this student practice next?"
          required
          disabled={loading}
        />
        <button className="small-button" type="submit" disabled={loading || !question.trim()}>
          {loading ? 'Thinking…' : 'Ask AI'}
        </button>
      </form>
    </section>
  );
}

function TeacherStudentProgress({ student, className, attempts, activities }) {
  const activityIds = readingQuestActivityIds;
  const questAttempts = attempts.filter((attempt) => activityIds.includes(attempt.activity_id));
  const sections = [
    { title: 'Phonics / Whispering Forest', levels: whisperingForestLevels, prefix: 'Whispering Forest:' },
    { title: 'Vocabulary / Word Ocean', levels: wordOceanLevels, prefix: 'Word Ocean:' },
  ];
  const orderedActivities = sections
    .flatMap((section) => section.levels.map((level) => activities.find((item) => item.id === level.id)))
    .filter(Boolean);
  const activityProgress = buildTeacherActivityProgress(orderedActivities, questAttempts);
  const progressByActivityId = new Map(activityProgress.map((item) => [item.activity.id, item]));
  const latestAttempts = activityProgress.map((item) => item.latestAttempt).filter(Boolean);
  const overallAverage = averageAttemptScore(latestAttempts);
  const totalStars = activityProgress.reduce((total, item) => total + item.starsEarned, 0);
  const completedCount = activityProgress.filter((item) => item.completed).length;
  const completedForestCount = whisperingForestLevels.filter((level) => progressByActivityId.get(level.id)?.completed).length;
  const completedOceanCount = wordOceanLevels.filter((level) => progressByActivityId.get(level.id)?.completed).length;
  const currentQuestProgress = completedForestCount < whisperingForestLevels.length
    ? `Whispering Forest · ${completedForestCount} of ${whisperingForestLevels.length} activities`
    : completedOceanCount < wordOceanLevels.length
      ? `Word Ocean · ${completedOceanCount} of ${wordOceanLevels.length} activities`
      : 'Space Spelling Station · preview unlocked';

  function activityScore(attempt) {
    return `${attempt.correct_count} / ${attempt.question_count} · ${scorePercent(attempt)}%`;
  }

  function completionDate(activityProgressRow) {
    if (!activityProgressRow?.completionDate) return 'Not completed yet';
    return new Date(activityProgressRow.completionDate).toLocaleDateString();
  }

  return (
    <div className="teacher-student-progress">
      <section className="principal-student-heading teacher-student-heading" aria-label="Student details">
        <span className="principal-student-avatar" aria-hidden="true">🧒</span>
        <div><p className="eyebrow">STUDENT READING PROGRESS</p><h3>{student.display_name}</h3><p>{className}</p></div>
      </section>

      <section className="teacher-progress-summary" aria-label="Reading Quest summary">
        <article className="stat-card"><span>Overall average</span><strong>{overallAverage === null ? '—' : `${overallAverage}%`}</strong><small>Latest score per completed activity</small></article>
        <article className="stat-card"><span>Total stars</span><strong>⭐ {totalStars}</strong><small>Earned across Reading Quest rounds</small></article>
        <article className="stat-card"><span>Activities completed</span><strong>{completedCount} / {activityIds.length}</strong><small>Unique activities with a saved attempt</small></article>
        <article className="stat-card"><span>Current Reading Quest progress</span><strong className="teacher-current-progress">{currentQuestProgress}</strong><small>Based on saved activity attempts</small></article>
      </section>

      {sections.map((section) => (
        <section className="panel teacher-activity-section" key={section.title} aria-label={section.title}>
          <div className="teacher-activity-heading"><p className="eyebrow">LITERACY PROGRESS</p><h3>{section.title}</h3></div>
          <div className="teacher-activity-list">
            {section.levels.map((level) => {
              const activityProgressRow = progressByActivityId.get(level.id);
              if (!activityProgressRow) return null;
              const { activity, latestAttempt: latest } = activityProgressRow;
              const displayTitle = activity.title
                .replace(new RegExp(`^${section.prefix}\\s*`, 'i'), '')
                .replace(/^Level \d+\s*-\s*/i, '');
              return (
                <article className="teacher-activity-row" key={activity.id}>
                  <div className="teacher-activity-name"><strong>{displayTitle}</strong><small>{activityProgressRow.completed ? 'Completed' : 'Not completed yet'}</small></div>
                  <div><span className="teacher-activity-label">Latest score</span><strong>{latest ? activityScore(latest) : '—'}</strong></div>
                  <div><span className="teacher-activity-label">Stars earned</span><strong>{latest ? `⭐ ${activityProgressRow.starsEarned}` : '—'}</strong></div>
                  <div><span className="teacher-activity-label">Most recent completion</span><strong className="teacher-activity-date">{completionDate(activityProgressRow)}</strong></div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
      <StudentProgressCoach studentId={student.id} />
    </div>
  );
}

function TeacherDashboard({
  dashboard,
  classById,
  latestAttemptByStudent,
  onSaveScore,
  savingScoreFor,
  onStartPractice,
  onCreateLogin,
}) {
  const [classId, setClassId] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const selectedClass = dashboard.classes.find((classroom) => classroom.id === classId) ?? null;
  const classStudents = selectedClass
    ? dashboard.students.filter((student) => student.class_id === selectedClass.id)
    : [];
  const selectedStudent = classStudents.find((student) => student.id === studentId) ?? null;
  const selectedStudentAttempts = selectedStudent
    ? dashboard.attempts.filter((attempt) => attempt.student_id === selectedStudent.id)
    : [];

  function showClasses() {
    setClassId(null);
    setStudentId(null);
  }

  function showStudents() {
    setStudentId(null);
  }

  const heading = selectedStudent
    ? `${selectedStudent.display_name}'s progress`
    : selectedClass ? `${selectedClass.name} students` : 'Your classes';

  return (
    <section className="dashboard-content teacher-dashboard-content" aria-labelledby="teacher-data-heading">
      <div className="section-heading">
        <div><p className="eyebrow">YOUR CLASSROOM</p><h2 id="teacher-data-heading">{heading}</h2></div>
        <span className="sticker-count">🌟 {selectedClass ? classStudents.length : dashboard.students.length} readers</span>
      </div>
      <nav className="principal-breadcrumbs teacher-progress-breadcrumbs" aria-label="Teacher dashboard location">
        <button type="button" onClick={showClasses}>My classes</button>
        {selectedClass && <><span aria-hidden="true">›</span><button type="button" onClick={showStudents}>{selectedClass.name}</button></>}
        {selectedStudent && <><span aria-hidden="true">›</span><span aria-current="page">{selectedStudent.display_name}</span></>}
      </nav>

      {!selectedClass ? (
        dashboard.classes.length ? (
          <div className="teacher-class-grid">
            {dashboard.classes.map((classroom) => {
              const students = dashboard.students.filter((student) => student.class_id === classroom.id);
              const latestScores = students.map((student) => latestAttemptByStudent.get(student.id)).filter(Boolean);
              const classAverage = averageAttemptScore(latestScores);
              return (
                <button className="teacher-class-card" key={classroom.id} type="button" onClick={() => { setClassId(classroom.id); setStudentId(null); }}>
                  <span className="teacher-class-icon" aria-hidden="true">📚</span>
                  <span className="teacher-class-copy"><strong>{classroom.name}</strong><small>{students.length} student{students.length === 1 ? '' : 's'}</small></span>
                  <span className="teacher-class-average">{classAverage === null ? '—' : `${classAverage}%`}<small>latest average</small></span>
                  <span className="principal-directory-arrow" aria-hidden="true">›</span>
                </button>
              );
            })}
          </div>
        ) : <EmptyState>Add a demo class to get started.</EmptyState>
      ) : selectedStudent ? (
        <TeacherStudentProgress
          student={selectedStudent}
          className={selectedClass.name}
          attempts={selectedStudentAttempts}
          activities={dashboard.activities}
        />
      ) : (
        <div className="panel-block">
          <h3 className="teacher-student-list-heading">Students in {selectedClass.name}</h3>
          {classStudents.length ? (
            <div className="student-grid">
              {classStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  className={selectedClass.name || classById.get(student.class_id)?.name}
                  latestAttempt={latestAttemptByStudent.get(student.id)}
                  onSaveScore={onSaveScore}
                  saving={savingScoreFor === student.id}
                  onStartPractice={onStartPractice}
                  onCreateLogin={onCreateLogin}
                  onViewProgress={setStudentId}
                />
              ))}
            </div>
          ) : <EmptyState>There are no students in this class yet.</EmptyState>}
        </div>
      )}
    </section>
  );
}

function PrincipalDashboard({ dashboard, latestAttemptByStudent }) {
  const [teacherId, setTeacherId] = useState(null);
  const [classId, setClassId] = useState(null);
  const [studentId, setStudentId] = useState(null);

  const selectedTeacher = dashboard.teachers.find((teacher) => teacher.id === teacherId) ?? null;
  const teacherClasses = selectedTeacher
    ? dashboard.classes.filter((classroom) => classroom.teacher_id === selectedTeacher.id)
    : [];
  const selectedClass = teacherClasses.find((classroom) => classroom.id === classId) ?? null;
  const classStudents = selectedClass
    ? dashboard.students.filter((student) => student.class_id === selectedClass.id)
    : [];
  const selectedStudent = classStudents.find((student) => student.id === studentId) ?? null;
  const studentAttempts = selectedStudent
    ? dashboard.attempts.filter((attempt) => attempt.student_id === selectedStudent.id)
    : [];
  const latestStudentAttempt = studentAttempts[0] ?? null;

  function studentsForTeacher(teacher) {
    const teacherClassIds = new Set(
      dashboard.classes.filter((classroom) => classroom.teacher_id === teacher.id).map((classroom) => classroom.id),
    );
    return dashboard.students.filter((student) => teacherClassIds.has(student.class_id));
  }

  function latestScoresForStudents(students) {
    return students
      .map((student) => latestAttemptByStudent.get(student.id))
      .filter(Boolean);
  }

  function chooseTeacher(id) {
    setTeacherId(id);
    setClassId(null);
    setStudentId(null);
  }

  function chooseClass(id) {
    setClassId(id);
    setStudentId(null);
  }

  function showSchool() {
    setTeacherId(null);
    setClassId(null);
    setStudentId(null);
  }

  function showTeacher() {
    setClassId(null);
    setStudentId(null);
  }

  function showClass() {
    setStudentId(null);
  }

  const schoolAverage = averageAttemptScore([...latestAttemptByStudent.values()]);
  const principalSectionTitle = selectedStudent
    ? `Progress for ${selectedStudent.display_name}`
    : selectedClass
      ? `${selectedClass.name} students`
      : selectedTeacher
        ? `${selectedTeacher.display_name}'s classes`
        : 'Teachers';

  return (
    <section className="dashboard-content" aria-labelledby="school-data-heading">
      <div className="section-heading">
        <div><p className="eyebrow">SCHOOL DIRECTORY</p><h2 id="school-data-heading">{principalSectionTitle}</h2></div>
        <span className="sticker-count">🏫 {dashboard.classes.length} classes</span>
      </div>

      <div className="stats-grid principal-overview-stats">
        <article className="stat-card"><span>Teachers</span><strong>{dashboard.teachers.length}</strong></article>
        <article className="stat-card"><span>Classes</span><strong>{dashboard.classes.length}</strong></article>
        <article className="stat-card"><span>Students</span><strong>{dashboard.students.length}</strong></article>
        <article className="stat-card"><span>School average</span><strong>{schoolAverage === null ? '—' : `${schoolAverage}%`}</strong></article>
      </div>

      <nav className="principal-breadcrumbs" aria-label="Principal dashboard location">
        <button type="button" onClick={showSchool}>School</button>
        {selectedTeacher && <><span aria-hidden="true">›</span><button type="button" onClick={showTeacher}>{selectedTeacher.display_name}</button></>}
        {selectedClass && <><span aria-hidden="true">›</span><button type="button" onClick={showClass}>{selectedClass.name}</button></>}
        {selectedStudent && <><span aria-hidden="true">›</span><span aria-current="page">{selectedStudent.display_name}</span></>}
      </nav>

      {!selectedTeacher ? (
        <div className="panel-block">
          {dashboard.teachers.length ? (
            <div className="principal-directory-grid">
              {dashboard.teachers.map((teacher) => {
                const classes = dashboard.classes.filter((classroom) => classroom.teacher_id === teacher.id);
                const students = studentsForTeacher(teacher);
                const average = averageAttemptScore(latestScoresForStudents(students));
                return (
                  <button className="principal-directory-card" key={teacher.id} type="button" onClick={() => chooseTeacher(teacher.id)}>
                    <span className="principal-directory-icon" aria-hidden="true">📖</span>
                    <span className="principal-directory-main">
                      <strong>{teacher.display_name || 'Teacher'}</strong>
                      <small>{classes.length} class{classes.length === 1 ? '' : 'es'} · {students.length} student{students.length === 1 ? '' : 's'}</small>
                    </span>
                    <span className="principal-directory-score">{average === null ? '—' : `${average}%`}</span>
                    <span className="principal-directory-arrow" aria-hidden="true">›</span>
                  </button>
                );
              })}
            </div>
          ) : <EmptyState>No teachers have been added to this school yet.</EmptyState>}
        </div>
      ) : !selectedClass ? (
        <div className="panel-block">
          {teacherClasses.length ? (
            <div className="principal-directory-grid">
              {teacherClasses.map((classroom) => {
                const students = dashboard.students.filter((student) => student.class_id === classroom.id);
                const average = averageAttemptScore(latestScoresForStudents(students));
                return (
                  <button className="principal-directory-card" key={classroom.id} type="button" onClick={() => chooseClass(classroom.id)}>
                    <span className="principal-directory-icon class-directory-icon" aria-hidden="true">🏫</span>
                    <span className="principal-directory-main">
                      <strong>{classroom.name}</strong>
                      <small>{students.length === 0 ? '0 students · No students enrolled yet' : `${students.length} student${students.length === 1 ? '' : 's'}`}</small>
                    </span>
                    <span className="principal-directory-score">{average === null ? '—' : `${average}%`}</span>
                    <span className="principal-directory-arrow" aria-hidden="true">›</span>
                  </button>
                );
              })}
            </div>
          ) : <EmptyState>This teacher does not have any classes yet.</EmptyState>}
        </div>
      ) : !selectedStudent ? (
        <div className="panel-block">
          {classStudents.length ? (
            <div className="principal-directory-grid">
              {classStudents.map((student) => {
                const latest = latestAttemptByStudent.get(student.id);
                return (
                  <button className="principal-directory-card" key={student.id} type="button" onClick={() => setStudentId(student.id)}>
                    <span className="principal-directory-icon student-directory-icon" aria-hidden="true">🧒</span>
                    <span className="principal-directory-main">
                      <strong>{student.display_name}</strong>
                      <small>{latest ? `Latest score ${scorePercent(latest)}%` : 'No scores recorded yet'}</small>
                    </span>
                    <span className="principal-directory-arrow" aria-hidden="true">›</span>
                  </button>
                );
              })}
            </div>
          ) : <EmptyState>No students enrolled yet.</EmptyState>}
        </div>
      ) : (
        <div className="principal-student-detail">
          <div className="principal-student-heading">
            <span className="principal-student-avatar" aria-hidden="true">🧒</span>
            <div><p className="eyebrow">STUDENT PROGRESS</p><h3>{selectedStudent.display_name}</h3><p>{selectedClass.name}</p></div>
          </div>
          <div className="principal-progress-grid">
            <article className="principal-progress-card"><span>Latest score</span><strong>{latestStudentAttempt ? `${scorePercent(latestStudentAttempt)}%` : '—'}</strong><small>{latestStudentAttempt ? new Date(latestStudentAttempt.completed_at).toLocaleDateString() : 'No activity yet'}</small></article>
            <article className="principal-progress-card"><span>Overall average</span><strong>{studentAttempts.length ? `${averageAttemptScore(studentAttempts)}%` : '—'}</strong><small>{studentAttempts.length} recorded attempt{studentAttempts.length === 1 ? '' : 's'}</small></article>
          </div>
          <section className="panel principal-attempts-panel" aria-labelledby="attempt-history-heading">
            <div className="section-heading"><div><p className="eyebrow">ACTIVITY HISTORY</p><h3 id="attempt-history-heading">Past attempts</h3></div></div>
            {studentAttempts.length ? (
              <ol className="principal-attempt-list">
                {studentAttempts.map((attempt) => (
                  <li key={attempt.id}>
                    <div><strong>{attempt.activity?.title || 'Literacy practice'}</strong><small>{new Date(attempt.completed_at).toLocaleString()}</small></div>
                    <span className="principal-attempt-score">{scorePercent(attempt)}%</span>
                    <small className="principal-attempt-count">{attempt.correct_count} of {attempt.question_count} correct</small>
                  </li>
                ))}
              </ol>
            ) : <EmptyState>No past activity attempts are available yet.</EmptyState>}
          </section>
        </div>
      )}
    </section>
  );
}

const practiceQuestions = [
  { word: 'happy', prompt: 'Which word means feeling glad?', choices: ['happy', 'sleepy', 'tiny'], answer: 'happy' },
  { word: 'jump', prompt: 'Which word means to spring up?', choices: ['read', 'jump', 'soft'], answer: 'jump' },
  { word: 'small', prompt: 'Which word means little in size?', choices: ['small', 'loud', 'kind'], answer: 'small' },
  { word: 'read', prompt: 'Which word means to look at words in a book?', choices: ['play', 'read', 'walk'], answer: 'read' },
  { word: 'big', prompt: 'Which word means large in size?', choices: ['big', 'quiet', 'fast'], answer: 'big' },
];

function StudentPracticeMode({ student, onExit, onSaveAttempt }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saveStarted, setSaveStarted] = useState(false);
  const complete = questionIndex >= practiceQuestions.length;
  const question = practiceQuestions[questionIndex];

  function hearWord() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(question.word));
  }

  function chooseAnswer(choice) {
    if (selectedChoice) return;
    setSelectedChoice(choice);
    const nextCorrectCount = correctCount + (choice === question.answer ? 1 : 0);
    if (choice === question.answer) setCorrectCount(nextCorrectCount);
  }

  async function continueActivity() {
    if (questionIndex + 1 < practiceQuestions.length) {
      setQuestionIndex((index) => index + 1);
      setSelectedChoice('');
      return;
    }

    setQuestionIndex(practiceQuestions.length);
    if (saveStarted) return;
    setSaveStarted(true);
    setSaving(true);
    const result = await onSaveAttempt(student, correctCount);
    setSaving(false);
    if (result) setSaved(true);
    else setSaveError('Your sticker is ready, but we could not save your score. Ask your teacher for help.');
  }

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  return (
    <main className="practice-page" aria-label="Student practice">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="practice-topbar">
        <span className="brand"><span className="brand-icon" aria-hidden="true">📚</span> Little Book Club</span>
        <button className="sign-out-button" type="button" onClick={onExit}>Exit Practice</button>
      </header>
      <section className="practice-card skip-target" id="main-content" tabIndex={-1} aria-live="polite">
        <p className="eyebrow">YOUR READING PRACTICE</p>
        <h1>Hello, {student.display_name}!</h1>
        {!complete ? (
          <>
            <p className="practice-progress">Word {questionIndex + 1} of {practiceQuestions.length} · ⭐ {correctCount} correct</p>
            <div className="practice-word" aria-label={`The word is ${question.word}`}>{question.word}</div>
            <button className="hear-word-button" type="button" onClick={hearWord}>🔊 Hear word</button>
            <h2>{question.prompt}</h2>
            <div className="practice-choices">
              {question.choices.map((choice) => {
                const isChosen = selectedChoice === choice;
                const isCorrect = selectedChoice && choice === question.answer;
                return (
                  <button
                    key={choice}
                    className={`practice-choice${isChosen && isCorrect ? ' correct' : ''}${isChosen && !isCorrect ? ' incorrect' : ''}`}
                    type="button"
                    onClick={() => chooseAnswer(choice)}
                    disabled={Boolean(selectedChoice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
            {selectedChoice && (
              <>
                <p className={`practice-feedback ${selectedChoice === question.answer ? 'correct-text' : 'try-again-text'}`} role="status">
                  {selectedChoice === question.answer ? 'That’s right! Great reading! 🌟' : `Good try! The answer is ${question.answer}.`}
                </p>
                <button className="start-button practice-next" type="button" onClick={continueActivity}>
                  {questionIndex + 1 === practiceQuestions.length ? 'Finish and get sticker' : 'Next word'}
                </button>
              </>
            )}
          </>
        ) : (
          <div className="practice-finished">
            <div className="sticker-reward" aria-label="You earned a star sticker">🌟</div>
            <h2>You did it, {student.display_name}!</h2>
            <p>You got {correctCount} out of {practiceQuestions.length} words right.</p>
            <p className="earned-sticker">You earned a star sticker! ⭐</p>
            {saving && <p role="status">Saving your score…</p>}
            {saved && <p className="correct-text" role="status">Your score is saved. Nice work!</p>}
            {saveError && <p className="form-message error-message" role="alert">{saveError}</p>}
            <button className="start-button practice-next" type="button" onClick={onExit}>Back to teacher</button>
          </div>
        )}
      </section>
      <AppFooter />
    </main>
  );
}

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [booting, setBooting] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [dashboardError, setDashboardError] = useState('');
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardVersion, setDashboardVersion] = useState(0);
  const [dashboard, setDashboard] = useState({ classes: [], students: [], attempts: [], activities: [], teachers: [] });
  const [savingClass, setSavingClass] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [savingScoreFor, setSavingScoreFor] = useState('');
  const [practiceStudent, setPracticeStudent] = useState(null);
  const [loginPortal, setLoginPortal] = useState(null);
  const [studentHome, setStudentHome] = useState(null);
  const [authCheckPending, setAuthCheckPending] = useState(false);
  const [portalBlocked, setPortalBlocked] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setBooting(false);
      return undefined;
    }

    let active = true;

    async function loadProfile(userId) {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, school_id, display_name, role')
        .eq('id', userId)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setProfileError('We could not load your school profile. Please try signing in again.');
        setProfile(null);
      } else if (!data) {
        setProfileError('This account is not assigned a student, teacher, or principal profile yet. Ask your administrator for help.');
        setProfile(null);
      } else {
        let nextStudentHome = null;
        if (data.role === 'student') {
          const { data: student, error: studentError } = await supabase
            .from('students')
            .select('id, display_name, username, avatar, class_id, school_id')
            .eq('auth_user_id', userId)
            .maybeSingle();
          if (!active) return;
          if (studentError || !student || student.school_id !== data.school_id) {
            setProfileError('This student account is not linked to a student record. Ask your teacher for help.');
            setProfile(null);
            setStudentHome(null);
            setBooting(false);
            return;
          }
          const { data: classroom, error: classError } = await supabase
            .from('classes')
            .select('id, name')
            .eq('id', student.class_id)
            .maybeSingle();
          if (!active) return;
          if (classError || !classroom) {
            setProfileError('We could not load your class. Ask your teacher for help.');
            setProfile(null);
            setStudentHome(null);
            setBooting(false);
            return;
          }
          const { data: questAttempts, error: questAttemptsError } = await supabase
            .from('activity_attempts')
            .select('id, activity_id, correct_count, question_count, completed_at')
            .eq('student_id', student.id)
            .eq('school_id', student.school_id)
            .in('activity_id', studentQuestActivityIds)
            .order('completed_at', { ascending: false });
          if (!active) return;
          nextStudentHome = {
            student,
            className: classroom.name,
            questAttempts: questAttemptsError ? [] : questAttempts ?? [],
          };
        }
        setProfileError('');
        setStudentHome(nextStudentHome);
        setProfile(data);
      }
      setBooting(false);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setStudentHome(null);
      setProfileError('');
      setActionError('');
      setActionNotice('');
      if (!nextSession) {
        setBooting(false);
        return;
      }
      setBooting(true);
      window.setTimeout(() => {
        if (active) void loadProfile(nextSession.user.id);
      }, 0);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setProfileError('We could not restore your session. Please sign in again.');
        setBooting(false);
        return;
      }
      setSession(data.session);
      if (data.session) void loadProfile(data.session.user.id);
      else setBooting(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !profile || !session || profile.role === 'student') return undefined;
    let active = true;

    async function loadDashboard() {
      setDashboardLoading(true);
      setDashboardError('');
      const classesQuery = supabase
        .from('classes')
        .select('id, name, teacher_id')
        .order('name');
      const studentsQuery = supabase
        .from('students')
        .select('id, display_name, class_id, username, auth_user_id')
        .order('display_name');
      const attemptsQuery = supabase
        .from('activity_attempts')
        .select('id, student_id, activity_id, correct_count, question_count, completed_at, activity:activities(title)')
        .order('completed_at', { ascending: false });
      const activitiesQuery = supabase
        .from('activities')
        .select('id, title, activity_type')
        .in('id', readingQuestActivityIds);

      if (profile.role === 'teacher') classesQuery.eq('teacher_id', session.user.id);
      if (profile.role === 'admin') {
        classesQuery.eq('school_id', profile.school_id);
        studentsQuery.eq('school_id', profile.school_id);
        attemptsQuery.eq('school_id', profile.school_id);
      }

      const requests = [classesQuery, studentsQuery, attemptsQuery];
      if (profile.role === 'teacher') requests.push(activitiesQuery);
      if (profile.role === 'admin') {
        requests.push(
          supabase.from('profiles')
            .select('id, display_name')
            .eq('school_id', profile.school_id)
            .eq('role', 'teacher')
            .order('display_name'),
        );
      }

      const results = await Promise.all(requests);
      if (!active) return;
      const failedRequest = results.find((result) => result.error);
      if (failedRequest) {
        setDashboardError('We could not load the school data. Check that the Supabase setup SQL has been run.');
        setDashboardLoading(false);
        return;
      }
      setDashboard({
        classes: results[0].data ?? [],
        students: results[1].data ?? [],
        attempts: results[2].data ?? [],
        activities: profile.role === 'teacher' ? results[3].data ?? [] : [],
        teachers: profile.role === 'admin' ? results[3].data ?? [] : [],
      });
      setDashboardLoading(false);
    }

    void loadDashboard();
    return () => { active = false; };
  }, [profile, session, dashboardVersion]);

  const classById = useMemo(
    () => new Map(dashboard.classes.map((classroom) => [classroom.id, classroom])),
    [dashboard.classes],
  );

  const latestAttemptByStudent = useMemo(() => {
    const attempts = new Map();
    for (const attempt of dashboard.attempts) {
      if (!attempts.has(attempt.student_id)) attempts.set(attempt.student_id, attempt);
    }
    return attempts;
  }, [dashboard.attempts]);

  const reloadDashboard = useCallback(() => setDashboardVersion((version) => version + 1), []);

  function portalName(role) {
    return role === 'admin' ? 'Principal' : role === 'student' ? 'Student' : 'Teacher';
  }

  async function handleLogin(event, expectedRole) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoginLoading(true);
    setAuthCheckPending(true);
    setPortalBlocked(false);
    setLoginError('');
    setAuthNotice('');
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
      });
      if (error) {
        setLoginError('Sign-in failed. Check your email and password, then try again.');
      } else if (data.user) {
        const { data: signedInProfile, error: profileLookupError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();
        if (profileLookupError || !signedInProfile) {
          const { error: signOutError } = await supabase.auth.signOut();
          setLoginError('We could not verify this account. Please contact your school administrator.');
          if (signOutError) setPortalBlocked(true);
        } else if (signedInProfile.role !== expectedRole) {
          const correctPortal = portalName(signedInProfile.role);
          const { error: signOutError } = await supabase.auth.signOut();
          setLoginError(`This is a ${correctPortal} account. Please use ${correctPortal} sign-in.`);
          if (signOutError) setPortalBlocked(true);
        }
      } else {
        setLoginError('Sign-in failed. Check your email and password, then try again.');
      }
    } catch {
      setLoginError('Sign-in could not be completed. Please try again.');
    } finally {
      setLoginLoading(false);
      setAuthCheckPending(false);
    }
  }

  async function handleStudentLogin(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') || '').trim().toLowerCase();
    const pin = String(form.get('pin') || '');
    setLoginLoading(true);
    setLoginError('');
    setAuthNotice('');

    const { data, error } = await supabase.functions.invoke('student-login', {
      body: { username, pin },
    });
    if (error) {
      const status = error.context?.status;
      setLoginError(status === 429
        ? 'Too many tries. Please wait a little, then try again.'
        : status >= 500
          ? 'Student sign-in is temporarily unavailable. Please try again soon.'
          : 'Username or PIN is incorrect. Please try again.');
      setLoginLoading(false);
      return;
    }

    const accessToken = data?.session?.access_token;
    const refreshToken = data?.session?.refresh_token;
    if (!accessToken || !refreshToken) {
      setLoginError('Username or PIN is incorrect. Please try again.');
      setLoginLoading(false);
      return;
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (sessionError) {
      setLoginError('Username or PIN is incorrect. Please try again.');
      setLoginLoading(false);
      return;
    }

    const userId = sessionData.session?.user?.id;
    const { data: studentProfile, error: verificationError } = await supabase
      .from('profiles')
      .select('id, role')
      .eq('id', userId)
      .maybeSingle();
    if (!userId || verificationError || studentProfile?.role !== 'student') {
      await supabase.auth.signOut();
      setLoginError('This account is not set up for Student sign-in. Ask your teacher for help.');
    }
    setLoginLoading(false);
  }

  async function handleSignUp(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoginLoading(true);
    setLoginError('');
    setAuthNotice('');
    const { data, error } = await supabase.auth.signUp({
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    });
    if (error) {
      setLoginError(error.message || 'We could not create your account. Please try again.');
    } else if (data.session) {
      setAuthNotice('Your teacher account was created. You are now signed in.');
    } else {
      setAuthNotice('Your teacher account was created. Check your email for a confirmation link, then sign in.');
      event.currentTarget.reset();
    }
    setLoginLoading(false);
  }

  async function handleSignOut() {
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    if (error) setActionError('We could not sign out. Please try again.');
    else {
      setLoginPortal(null);
      setStudentHome(null);
      setPortalBlocked(false);
    }
    setSigningOut(false);
  }

  async function handleCreateClass(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const name = String(form.get('className')).trim();
    if (!name || !profile || !session) return;
    setSavingClass(true);
    setActionError('');
    setActionNotice('');
    const { error } = await supabase.from('classes').insert({
      name,
      school_id: profile.school_id,
      teacher_id: session.user.id,
    });
    setSavingClass(false);
    if (error) setActionError('We could not save the class. Check your database setup and try again.');
    else {
      formElement.reset();
      setActionNotice('Your demo class was added.');
      reloadDashboard();
    }
  }

  async function handleCreateStudent(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const displayName = String(form.get('displayName')).trim();
    const classId = String(form.get('classId'));
    const username = String(form.get('username')).trim().toLowerCase();
    const pin = String(form.get('pin'));
    if (!displayName || !classId || !profile) return;
    setSavingStudent(true);
    setActionError('');
    setActionNotice('');
    const { data: student, error } = await supabase.from('students').insert({
      display_name: displayName,
      class_id: classId,
      school_id: profile.school_id,
    }).select('id').single();
    if (error || !student) {
      setSavingStudent(false);
      setActionError('We could not save the student. Check your class and database setup, then try again.');
      return;
    }

    let loginResult;
    try {
      loginResult = await handleCreateStudentLogin(student.id, username, pin);
    } catch {
      loginResult = { error: 'The account service did not confirm the result. Check the student card before retrying.' };
    }
    setSavingStudent(false);
    formElement.reset();
    if (loginResult.error) {
      setActionError(`${displayName} was added, but we could not confirm the login: ${loginResult.error} Check the student card below; only choose Create Login if it does not already show an account.`);
      reloadDashboard();
    } else {
      setActionNotice(`${displayName} and the student login were created successfully.`);
    }
  }

  async function handleCreateStudentLogin(studentId, username, pin) {
    const { data, error } = await supabase.functions.invoke('student-account', {
      body: { studentId, username, pin },
    });

    if (error) {
      let message = '';
      try {
        const response = error.context;
        if (response && typeof response.clone === 'function') {
          const payload = await response.clone().json();
          if (typeof payload?.error === 'string') message = payload.error;
        }
      } catch {
        // Keep the fallback message if the function response was not JSON.
      }
      if (!message && error.context?.status === 409) {
        message = 'That username is already in use. Choose another one.';
      }
      return { error: message || 'We could not create this login. Please try again.' };
    }
    if (typeof data?.error === 'string') return { error: data.error };

    reloadDashboard();
    return { username: data?.username || username };
  }

  async function handleSaveScore(studentId, score) {
    if (!profile || !session) return;
    setSavingScoreFor(studentId);
    setActionError('');
    setActionNotice('');
    const { error } = await supabase.from('activity_attempts').insert({
      school_id: profile.school_id,
      student_id: studentId,
      recorded_by: session.user.id,
      correct_count: score,
      question_count: 100,
    });
    setSavingScoreFor('');
    if (error) setActionError('We could not save the score. Check your database setup and try again.');
    else {
      setActionNotice('Literacy score saved.');
      reloadDashboard();
    }
  }

  async function handleSavePracticeAttempt(student, correctCount) {
    if (!profile || !session) return false;
    const { error } = await supabase.from('activity_attempts').insert({
      school_id: profile.school_id,
      student_id: student.id,
      recorded_by: session.user.id,
      correct_count: correctCount,
      question_count: practiceQuestions.length,
    });
    if (error) return false;
    reloadDashboard();
    return true;
  }

  async function handleSaveForestAttempt(payload) {
    const { data, error } = await supabase.functions.invoke('whispering-forest-attempt', {
      body: payload,
    });
    if (error || typeof data?.correct_count !== 'number' || typeof data?.stars_earned !== 'number') {
      const status = error?.context?.status;
      return {
        error: status === 401
          ? 'Your sign-in expired. Please sign out and sign in again.'
          : 'We could not save this Reading Quest round yet. Please try again.',
      };
    }
    return data;
  }

  if (!supabase) {
    return (
      <main className="page-shell">
        <AppHeader />
        <section className="notice-panel skip-target" id="main-content" tabIndex={-1} role="alert">
          <h1>Supabase setup needed</h1>
          <p>Add the project URL and anon key to your local environment file, then restart Vite.</p>
        </section>
      </main>
    );
  }

  if (booting || authCheckPending) {
    return <main className="page-shell"><AppHeader session={session} /><p className="loading-state skip-target" id="main-content" tabIndex={-1}>Opening your reading space…</p></main>;
  }

  if (!session) {
    return (
      <main className="page-shell">
        <AppHeader />
        {!loginPortal ? (
          <PortalPicker
            error={loginError}
            onSelect={(portal) => { setLoginPortal(portal); setLoginError(''); setAuthNotice(''); }}
          />
        ) : loginPortal === 'student' ? (
          <StudentLoginPanel
            onBack={() => setLoginPortal(null)}
            onSubmit={handleStudentLogin}
            loading={loginLoading}
            error={loginError || profileError}
          />
        ) : (
          <LoginPanel
            portal={loginPortal}
            onBack={() => setLoginPortal(null)}
            onSubmit={(event) => handleLogin(event, loginPortal)}
            onSignUp={handleSignUp}
            loading={loginLoading}
            error={loginError || profileError}
            notice={authNotice}
          />
        )}
        <AppFooter />
      </main>
    );
  }

  if (portalBlocked) {
    return (
      <main className="page-shell">
        <AppHeader session={session} onSignOut={handleSignOut} signingOut={signingOut} />
        <section className="notice-panel skip-target" id="main-content" tabIndex={-1} role="alert">
          <h1>Use the correct sign-in</h1>
          <p>{loginError || 'We could not close this session. Sign out before choosing another portal.'}</p>
          <button className="start-button" type="button" onClick={handleSignOut} disabled={signingOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </section>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="page-shell">
        <AppHeader session={session} onSignOut={handleSignOut} signingOut={signingOut} />
        <section className="notice-panel skip-target" id="main-content" tabIndex={-1} role="status">
          <span className="form-icon" aria-hidden="true">🪴</span>
          <h1>One more setup step</h1>
          <p>{profileError || 'This account needs a school role before it can open a dashboard.'}</p>
          <p className="form-hint">A trusted administrator must assign the teacher or admin role in Supabase.</p>
        </section>
      </main>
    );
  }

  const isAdmin = profile.role === 'admin';
  if (profile.role === 'student') {
    if (!studentHome) {
      return <main className="page-shell"><AppHeader session={session} role="student" onSignOut={handleSignOut} signingOut={signingOut} /><p className="loading-state skip-target" id="main-content" tabIndex={-1}>Opening your reading space…</p></main>;
    }
    return (
      <ReadingQuestHome
        profile={profile}
        student={studentHome.student}
        className={studentHome.className}
        questAttempts={studentHome.questAttempts}
        onSaveAttempt={handleSaveForestAttempt}
        onSignOut={handleSignOut}
        signingOut={signingOut}
      />
    );
  }
  if (practiceStudent && !isAdmin) {
    return (
      <StudentPracticeMode
        student={practiceStudent}
        onExit={() => setPracticeStudent(null)}
        onSaveAttempt={handleSavePracticeAttempt}
      />
    );
  }
  return (
    <main className="page-shell">
      <AppHeader session={session} role={profile.role} onSignOut={handleSignOut} signingOut={signingOut} />
      <section className="dashboard-hero skip-target" id="main-content" tabIndex={-1} aria-labelledby="dashboard-heading">
        <div>
          <p className="eyebrow">{isAdmin ? 'SCHOOL OVERVIEW' : 'YOUR READING ROOM'}</p>
          <h1 id="dashboard-heading">{isAdmin ? 'A school full of readers!' : `Welcome, ${profile.display_name}!`}</h1>
          <p className="hero-description">
            {isAdmin
              ? 'See how students and classrooms across your school are growing.'
              : 'Every practice moment helps your students grow into confident readers.'}
          </p>
        </div>
        <div className="dashboard-hero-art" aria-hidden="true">{isAdmin ? '🏫' : '📕'}<span>✦</span></div>
      </section>

      {actionError && <p className="form-message error-message" role="alert">{actionError}</p>}
      {actionNotice && <p className="form-message success-message" role="status">{actionNotice}</p>}
      {dashboardError && <p className="form-message error-message" role="alert">{dashboardError}</p>}

      {isAdmin ? (
        dashboardLoading ? <p className="loading-state">Loading school directory…</p> : (
          <PrincipalDashboard dashboard={dashboard} latestAttemptByStudent={latestAttemptByStudent} />
        )
      ) : (
        <div className="teacher-dashboard-shell">
          <div className="teacher-tools-grid">
            <form className="panel form-panel" onSubmit={handleCreateClass}>
              <p className="eyebrow">GET STARTED</p>
              <h2>Add a demo class</h2>
              <label className="field-label" htmlFor="class-name">Class name</label>
              <div className="inline-form-row">
                <input id="class-name" name="className" type="text" maxLength="80" placeholder="Reading Rockets" required />
                <button className="small-button" type="submit" disabled={savingClass}>
                  {savingClass ? 'Adding…' : 'Add class'}
                </button>
              </div>
            </form>

            <form className="panel form-panel" onSubmit={handleCreateStudent}>
              <p className="eyebrow">FICTIONAL DATA ONLY</p>
              <h2>Create student account</h2>
              <label className="field-label" htmlFor="student-name">Student display name</label>
              <input id="student-name" name="displayName" type="text" maxLength="60" placeholder="Reader One" required />
              <label className="field-label" htmlFor="student-class">Class</label>
              <select id="student-class" name="classId" required disabled={!dashboard.classes.length} defaultValue="">
                <option value="" disabled>{dashboard.classes.length ? 'Choose a class' : 'Add a class first'}</option>
                {dashboard.classes.map((classroom) => <option key={classroom.id} value={classroom.id}>{classroom.name}</option>)}
              </select>
              <label className="field-label" htmlFor="new-student-username">Student username</label>
              <input
                id="new-student-username"
                name="username"
                type="text"
                autoComplete="off"
                autoCapitalize="none"
                minLength="3"
                maxLength="20"
                pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,19}"
                title="Use 3–20 letters, numbers, underscores, or hyphens. Start with a letter or number."
                required
              />
              <label className="field-label" htmlFor="new-student-pin">PIN (6–12 digits)</label>
              <input
                id="new-student-pin"
                name="pin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                minLength="6"
                maxLength="12"
                pattern="[0-9]{6,12}"
                required
              />
              <p className="form-hint">The PIN is sent securely to the account service and is not saved in the student record.</p>
              <button className="small-button" type="submit" disabled={savingStudent || !dashboard.classes.length}>
                {savingStudent ? 'Creating account…' : 'Create student account'}
              </button>
            </form>
          </div>

          {dashboardLoading ? <p className="loading-state">Loading your classes…</p> : (
            <TeacherDashboard
              dashboard={dashboard}
              classById={classById}
              latestAttemptByStudent={latestAttemptByStudent}
              onSaveScore={handleSaveScore}
              savingScoreFor={savingScoreFor}
              onStartPractice={setPracticeStudent}
              onCreateLogin={handleCreateStudentLogin}
            />
          )}
        </div>
      )}

      <AppFooter />
      <SiteAssistant />
    </main>
  );
}

export default App;
