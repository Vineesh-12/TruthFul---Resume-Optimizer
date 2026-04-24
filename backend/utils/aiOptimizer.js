const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini client
// Note: Requires GEMINI_API_KEY in .env
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function extractJDKeywords(jdText) {
  if (!jdText || jdText.trim() === '') return [];
  
  const systemPrompt = `You are an expert ATS (Applicant Tracking System) Keyword Extractor.
Extract the most important technical skills, soft skills, tools, and methodologies from the following Job Description.
CRITICAL CONSTRAINTS:
1. Extract INDIVIDUAL, concise keywords (e.g., 'React', 'Python', 'Agile', 'REST APIs', 'Leadership').
2. DO NOT extract long phrases, full sentences, or grammatical fragments (e.g., avoid "understanding of sql databases").
3. Keep each keyword under 3 words.
4. Return a JSON array of strings containing the exact ATS-friendly keywords. Only valid JSON. No markdown fences.`;

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        systemInstruction: systemPrompt 
    });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: jdText }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      }
    });

    let text = result.response.text();
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : Object.values(parsed)[0];
  } catch (error) {
    console.error('Gemini API Error in JD extraction:', error);
    return [];
  }
}

async function optimizeFullResume(resumeHtml, jdKeywords) {
  if (!resumeHtml || resumeHtml.trim() === '') {
    return resumeHtml;
  }

  const systemPrompt = `
You are a strict ATS Resume Optimizer. Your ONLY job is to rewrite the user's resume HTML to better align with the job description keywords provided, while strictly preserving the EXACT HTML structure.

STRICT CONSTRAINTS (NO HALLUCINATION):
1. Do NOT add any new technical skills, tools, or metrics that are not already present or strongly implied by the original text. THIS IS MANDATORY.
2. You must NATURALLY INCORPORATE the provided ATS keywords into the experience bullets and summary, but ONLY if the user's existing experience supports it.
3. Preserve the exact HTML tags, classes, and structure of the original input. DO NOT change the layout.
4. You may REWRITE and REORDER sentences to highlight relevant skills. Use strong action verbs.
5. Do NOT invent job titles, companies, or dates.
6. Return ONLY the rewritten HTML string. No markdown fences.
`;

  const userPrompt = `
Job Description Keywords:
${jdKeywords.join(', ')}

Original Resume HTML:
${resumeHtml}

Rewrite the HTML applying the strict constraints.
`;

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        systemInstruction: systemPrompt 
    });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.2,
      }
    });

    let text = result.response.text();
    // Clean up markdown fences if Gemini still returns them
    text = text.replace(/^```html/i, '').replace(/^```/i, '').replace(/```$/i, '').trim();
    return text;
  } catch (error) {
    console.error('Gemini API Error in optimization:', error);
    return resumeHtml;
  }
}

async function checkSkillAuthenticity(skillsList, experienceText, projectsText) {
  // Phase 9 Feature: Skill authenticity checker
  const systemPrompt = `
You are a Skill Authenticity Checker.
For each skill in the provided skills list, check if there is evidence for it in the Experience or Projects text.

Return a JSON array of objects with this exact structure:
[
  { "skill": "React", "status": "verified", "evidence": "Used React in Project X" },
  { "skill": "Python", "status": "unverified", "evidence": "No mention in experience or projects" }
]
Only return valid JSON. Do not return markdown formatting.
`;

  const userPrompt = `
Skills List: ${skillsList.join(', ')}

Experience Text:
${experienceText}

Projects Text:
${projectsText}
`;

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        systemInstruction: systemPrompt
    });
    
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: "application/json",
      }
    });
    
    let text = result.response.text();
    try {
        const parsed = JSON.parse(text);
        // Ensure it's an array, if wrapped in an object like { skills: [...] }
        return Array.isArray(parsed) ? parsed : Object.values(parsed)[0];
    } catch(e) {
        return [];
    }

  } catch (error) {
    console.error('Gemini API Error in authenticity check:', error);
    return [];
  }
}

module.exports = { extractJDKeywords, optimizeFullResume, checkSkillAuthenticity };
