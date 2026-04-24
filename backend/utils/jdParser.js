const nlp = require('compromise');
const natural = require('natural');

// Common stop words to filter out
const stopWords = new Set([
  'the', 'and', 'or', 'a', 'an', 'in', 'on', 'with', 'to', 'for', 'of', 'as', 
  'by', 'at', 'from', 'about', 'we', 'you', 'they', 'our', 'your', 'their',
  'is', 'are', 'was', 'were', 'will', 'would', 'should', 'can', 'could',
  'have', 'has', 'had', 'do', 'does', 'did', 'be', 'been', 'being', 'this',
  'that', 'these', 'those', 'it', 'its', 'not', 'no', 'only', 'all', 'any',
  'some', 'many', 'much', 'more', 'most', 'other', 'another', 'such', 'what',
  'which', 'who', 'whom', 'whose', 'where', 'when', 'why', 'how', 'experience',
  'skills', 'requirements', 'required', 'preferred', 'years', 'looking', 'job'
]);

// A basic dictionary of tech skills (can be expanded)
const techSkillsDictionary = new Set([
  'react', 'reactjs', 'node', 'nodejs', 'javascript', 'js', 'typescript', 'ts',
  'python', 'java', 'c++', 'c#', 'c', 'ruby', 'php', 'go', 'golang', 'rust',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'k8s', 'sql', 'mysql',
  'postgresql', 'postgres', 'nosql', 'mongodb', 'mongo', 'redis', 'express',
  'expressjs', 'css', 'html', 'git', 'github', 'gitlab', 'agile', 'scrum',
  'api', 'rest', 'restful', 'graphql', 'ci/cd', 'cicd', 'jenkins', 'terraform',
  'linux', 'unix', 'bash', 'shell', 'machine learning', 'ml', 'ai', 'data science'
]);

function extractKeywords(text) {
  if (!text) return [];

  // Clean text: lower case, remove punctuation except for common tech symbols like #, +, /
  let cleanText = text.toLowerCase();
  cleanText = cleanText.replace(/[^a-z0-9+#\/\-\s]/g, ' ');
  
  // Use natural tokenizer
  const tokenizer = new natural.WordTokenizer();
  const tokens = tokenizer.tokenize(cleanText);
  
  const keywords = new Set();
  
  // 1. Dictionary Matching (Direct match)
  const words = cleanText.split(/\s+/);
  words.forEach(word => {
    if (techSkillsDictionary.has(word)) {
      keywords.add(word);
    }
  });
  
  // Check for multi-word skills
  techSkillsDictionary.forEach(skill => {
    if (skill.includes(' ') && cleanText.includes(skill)) {
      keywords.add(skill);
    }
  });

  // 2. NLP Noun Extraction (Using Compromise)
  // Re-run on original casing for better NLP entity extraction
  const doc = nlp(text);
  const nouns = doc.nouns().out('array');
  
  nouns.forEach(noun => {
    const cleanNoun = noun.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanNoun.length > 2 && !stopWords.has(cleanNoun)) {
      // Add if it's not a stop word and seems significant
      keywords.add(cleanNoun);
    }
  });

  // Return unique keywords as an array
  return Array.from(keywords);
}

module.exports = { extractKeywords };
