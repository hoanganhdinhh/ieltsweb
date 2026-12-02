import { db } from '../../firebase';
import { addDoc, collection } from 'firebase/firestore';
import { canSeedQuestions } from './questionSeed';

const BRAINSTORM_TOPICS = [
  {
    id: 1,
    question: 'Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer.',
    type: 'Discussion',
    duration: 45,
    options: [
      { id: 'a1', text: 'Universities should focus on practical skills to reduce graduate unemployment rates.', type: 'agree_workplace', isCorrect: true },
      { id: 'a2', text: 'Companies prefer hiring candidates who require minimal onboarding training.', type: 'agree_workplace', isCorrect: true },
      { id: 'a3', text: 'Pure academic research drives long-term human innovation and philosophical growth.', type: 'agree_knowledge', isCorrect: true },
      { id: 'a4', text: 'Studying history or philosophy helps students develop critical thinking, not just job skills.', type: 'agree_knowledge', isCorrect: true },
      { id: 'w1', text: 'University students should spend more time playing sports to stay healthy.', type: 'wrong', isCorrect: false },
      { id: 'w2', text: 'Online degrees are becoming cheaper than traditional on-campus degrees.', type: 'wrong', isCorrect: false }
    ],
    requiredCorrectCount: 4
  },
  {
    id: 2,
    question: 'International tourism has become a huge industry in the world. Some people think that the problems caused by international tourism outweigh the benefits.',
    type: 'Advantages vs Disadvantages',
    duration: 35,
    options: [
      { id: 'b1', text: 'Tourism boosts local economies and creates jobs in hospitality and transport.', type: 'benefit', isCorrect: true },
      { id: 'b2', text: 'Cultural exchange promotes global understanding and tolerance between countries.', type: 'benefit', isCorrect: true },
      { id: 'b3', text: 'Mass tourism leads to environmental degradation and destruction of natural habitats.', type: 'problem', isCorrect: true },
      { id: 'b4', text: 'Commercialization can erode traditional customs and local cultures.', type: 'problem', isCorrect: true },
      { id: 'w3', text: 'Learning a foreign language is essential before traveling abroad.', type: 'wrong', isCorrect: false },
      { id: 'w4', text: 'Passports should be made digital to speed up airport security checks.', type: 'wrong', isCorrect: false }
    ],
    requiredCorrectCount: 4
  }
];

export const seedQuestions = async () => {
  const questionsRef = collection(db, 'BrainstormBlinkGame');
  if (!(await canSeedQuestions('BrainstormBlinkGame'))) return;

  for (const topic of BRAINSTORM_TOPICS) {
    await addDoc(questionsRef, topic);
  }
};