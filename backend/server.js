const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const multer = require('multer');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

const { extractTextFromBuffer, parseSections } = require('./utils/parser');
const { calculateMatch } = require('./utils/matcher');
const { extractJDKeywords, optimizeFullResume, checkSkillAuthenticity } = require('./utils/aiOptimizer');
const HTMLtoDOCX = require('html-to-docx');
const html_to_pdf = require('html-pdf-node');

app.post('/api/download-pdf', async (req, res) => {
  try {
    const { html, filename } = req.body;
    
    if (!html) {
      return res.status(400).json({ error: 'No HTML provided' });
    }
    
    // Add basic styling for PDF so it looks like a resume
    const styledHtml = `
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; line-height: 1.5; color: #333; }
        h1, h2, h3 { color: #222; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px; }
        p, li { font-size: 14px; }
        .resume-container { max-width: 800px; margin: 0 auto; }
      </style>
      <div class="resume-container">${html}</div>
    `;

    let options = { format: 'A4', margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' } };
    let file = { content: styledHtml };
    
    html_to_pdf.generatePdf(file, options).then(pdfBuffer => {
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=Optimized_${filename ? filename.replace('.docx', '.pdf') : 'Resume.pdf'}`);
      res.send(pdfBuffer);
    });
  } catch (error) {
    console.error('PDF generation error:', error);
    res.status(500).json({ error: 'Failed to generate PDF file' });
  }
});

app.post('/api/upload', upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  try {
    const jdText = req.body.jdText || '';
    
    // Phase 2: Resume Parser
    const extractedData = await extractTextFromBuffer(req.file.buffer, req.file.mimetype);
    const text = extractedData.text;
    const html = extractedData.html;
    const sections = parseSections(text);
    
    // Extract keywords from JD using AI
    let jdKeywords = [];
    let matchResults = { matched: [], missing: [], score: 0 };
    if (jdText) {
      jdKeywords = await extractJDKeywords(jdText);
      matchResults = calculateMatch(text, jdKeywords);
    }
    
    // Return processed data to frontend
    res.json({
      message: 'File processed successfully',
      filename: req.file.originalname,
      sections: sections,
      html: html, // We need this to preserve template in DOCX
      jdKeywords: jdKeywords,
      match: matchResults,
      jdReceived: !!jdText
    });
  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ error: 'Failed to process resume file' });
  }
});

app.post('/api/optimize', async (req, res) => {
  try {
    const { html, experienceText, projectsText, jdKeywords, skillsList } = req.body;
    
    // Phase 5: Optimize Full HTML Resume
    const optimizedHtml = await optimizeFullResume(html, jdKeywords);
    
    // Phase 9: Skill Authenticity Check
    const authenticityCheck = await checkSkillAuthenticity(skillsList, experienceText, projectsText);
    
    res.json({
      optimizedHtml,
      authenticityCheck
    });
  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({ error: 'Failed to optimize resume sections' });
  }
});

app.post('/api/download-docx', async (req, res) => {
  try {
    const { html, filename } = req.body;
    
    if (!html) {
      return res.status(400).json({ error: 'No HTML provided' });
    }
    
    // Generate DOCX buffer from HTML
    const fileBuffer = await HTMLtoDOCX(html, null, {
      table: { row: { cantSplit: true } },
      footer: true,
      pageNumber: true,
    });
    
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename=Optimized_${filename || 'Resume.docx'}`);
    res.send(fileBuffer);
  } catch (error) {
    console.error('DOCX generation error:', error);
    res.status(500).json({ error: 'Failed to generate DOCX file' });
  }
});

const http = require('http');
const server = http.createServer(app);

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

server.on('error', (err) => {
  console.error('Server error:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Prevent Node from exiting just in case
setInterval(() => {}, 1000 * 60 * 60);
