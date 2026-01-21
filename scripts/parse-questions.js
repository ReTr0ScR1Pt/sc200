import fs from 'fs';
import path from 'path';

const txtFiles = ['../sc1.txt', '../sc2.txt', '../sc3.txt', '../sc4.txt'];

// Categories based on SC-200 exam topics
const categories = {
  'Microsoft Defender for Cloud': [
    'defender for cloud', 'azure defender', 'security center', 'secure score',
    'regulatory compliance', 'security policy', 'security recommendation',
    'azure arc', 'workflow automation', 'logic app', 'security alert'
  ],
  'Microsoft Sentinel': [
    'sentinel', 'analytics rule', 'playbook', 'hunting', 'workbook',
    'kusto', 'kql', 'log analytics', 'ueba', 'entity behavior', 'watchlist',
    'automation rule', 'incident', 'data connector'
  ],
  'Microsoft 365 Defender': [
    '365 defender', 'microsoft 365', 'm365', 'defender for endpoint',
    'defender for office', 'defender for identity', 'advanced hunting',
    'device', 'email', 'threat', 'attack'
  ],
  'Microsoft Defender for Cloud Apps': [
    'cloud app', 'mcas', 'cloud discovery', 'app connector', 'anomaly detection',
    'impossible travel', 'session policy', 'access policy', 'oauth app'
  ],
  'Microsoft Defender for Identity': [
    'defender for identity', 'ata', 'domain controller', 'lateral movement',
    'reconnaissance', 'dcsync', 'identity'
  ]
};

function categorizeQuestion(questionText) {
  const lowerText = questionText.toLowerCase();

  for (const [category, keywords] of Object.entries(categories)) {
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        return category;
      }
    }
  }
  return 'General';
}

function parseQuestions(content) {
  const questions = [];

  // Split by "Question: X" pattern
  const questionBlocks = content.split(/Question:\s*(\d+)/i);

  for (let i = 1; i < questionBlocks.length; i += 2) {
    const questionNum = parseInt(questionBlocks[i]);
    const block = questionBlocks[i + 1];

    if (!block) continue;

    // Extract answer
    const answerMatch = block.match(/Answer:\s*([A-Z,\s]+)/i);
    const answer = answerMatch ? answerMatch[1].trim() : '';

    // Extract explanation
    const explanationMatch = block.match(/Explanation:\s*([\s\S]*?)(?=Question:|$)/i);
    let explanation = explanationMatch ? explanationMatch[1].trim() : '';

    // Clean up explanation - remove trailing content
    explanation = explanation.replace(/Reference[s]?:[\s\S]*$/i, '').trim();

    // Extract question text (everything before Answer:)
    let questionText = block.split(/Answer:/i)[0];

    // Remove "NG" markers
    questionText = questionText.replace(/\nNG\n/g, '\n').trim();

    // Extract options (A., B., C., D., E.)
    const options = [];
    const optionMatches = questionText.match(/([A-E])[.\)]\s*([^\n]+)/g);
    if (optionMatches) {
      optionMatches.forEach(opt => {
        const match = opt.match(/([A-E])[.\)]\s*(.+)/);
        if (match) {
          options.push({ letter: match[1], text: match[2].trim() });
        }
      });
    }

    // Get question body (text before options)
    let questionBody = questionText;
    if (options.length > 0) {
      const firstOptionIndex = questionText.search(/[A-E][.\)]\s/);
      if (firstOptionIndex > 0) {
        questionBody = questionText.substring(0, firstOptionIndex).trim();
      }
    }

    const category = categorizeQuestion(questionText);

    questions.push({
      id: questionNum,
      question: questionBody,
      options,
      answer,
      explanation,
      category
    });
  }

  return questions;
}

// Main
const allQuestions = [];
const seenIds = new Set();

for (const file of txtFiles) {
  const filePath = path.join(process.cwd(), file);
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const questions = parseQuestions(content);

    for (const q of questions) {
      // Avoid duplicates
      const key = `${q.id}-${q.question.substring(0, 50)}`;
      if (!seenIds.has(key)) {
        seenIds.add(key);
        allQuestions.push(q);
      }
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message);
  }
}

// Sort by ID
allQuestions.sort((a, b) => a.id - b.id);

// Group by category
const byCategory = {};
for (const q of allQuestions) {
  if (!byCategory[q.category]) {
    byCategory[q.category] = [];
  }
  byCategory[q.category].push(q);
}

// Output
const output = {
  totalQuestions: allQuestions.length,
  categories: Object.keys(byCategory).map(name => ({
    name,
    count: byCategory[name].length
  })),
  questions: allQuestions
};

fs.writeFileSync(
  path.join(process.cwd(), 'src/lib/data/questions.json'),
  JSON.stringify(output, null, 2)
);

console.log(`Parsed ${allQuestions.length} questions`);
console.log('Categories:', Object.keys(byCategory).map(k => `${k}: ${byCategory[k].length}`).join(', '));
