const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

async function extractTextFromBuffer(buffer, mimetype) {
  try {
    let text = '';
    let html = '';

    if (mimetype.includes('pdf')) {
      const data = await pdfParse(buffer);
      text = data.text;
      // Since PDF doesn't easily convert to simple HTML, we'll use a basic text-to-html conversion for the AI
      html = text.split('\n').map(line => `<p>${line}</p>`).join('');
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || mimetype === 'application/msword') {
      const result = await mammoth.extractRawText({ buffer: buffer });
      text = result.value;
      
      const htmlResult = await mammoth.convertToHtml({ buffer: buffer });
      html = htmlResult.value;
    } else {
      throw new Error('Unsupported file format');
    }

    return { text, html };
  } catch (error) {
    console.error('Error extracting text:', error);
    throw error;
  }
}

function parseSections(text) {
  // Simple heuristic based section extraction
  const sections = {
    skills: '',
    experience: '',
    projects: '',
    education: '',
    summary: '',
    unclassified: ''
  };

  const lines = text.split('\n').map(line => line.trim());
  let currentSection = 'unclassified';
  
  const sectionKeywords = {
    skills: /^(skills|technical skills|core competencies|technologies)$/i,
    experience: /^(experience|work experience|professional experience|employment history)$/i,
    projects: /^(projects|personal projects|academic projects)$/i,
    education: /^(education|academic background)$/i,
    summary: /^(summary|professional summary|profile|about me)$/i
  };

  for (const line of lines) {
    if (!line) continue;
    
    // Check if the line is a section header
    let isHeader = false;
    // We assume section headers are relatively short
    if (line.length < 50) {
      for (const [section, regex] of Object.entries(sectionKeywords)) {
        if (regex.test(line)) {
          currentSection = section;
          isHeader = true;
          break;
        }
      }
    }
    
    if (!isHeader) {
      sections[currentSection] += line + '\n';
    }
  }

  return sections;
}

module.exports = { extractTextFromBuffer, parseSections };
