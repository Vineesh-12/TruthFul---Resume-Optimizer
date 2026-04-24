# TruthFul — Resume Optimizer 🚀

An industry-standard ATS Resume Optimizer that enforces strict truthfulness by preventing hallucinated skills and preserving the user's original resume template.

**🔗 [Live Demo](https://truth-ful-resume-optimizer.vercel.app/)**

![Project Preview](frontend/src/assets/hero.png)

## 🌟 Key Features

- **AI-Driven Keyword Extraction**: Uses Google Gemini AI to analyze Job Descriptions (JD) and extract critical keywords.
- **Semantic Matching**: Accurately matches resume content against JD requirements.
- **Truthfulness Engine**: Prevents AI from hallucinating skills. It only suggests improvements based on your actual experience.
- **Template Preservation**: Optimizes the content while maintaining your original resume's formatting and HTML structure.
- **Authenticity Checker**: Cross-references suggested skills with your project and experience history.
- **Multi-Format Export**: Download your optimized resume as **DOCX** or **PDF**.

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, Multer, Mongoose.
- **AI Engine**: Google Gemini AI (Generative AI).
- **Document Processing**: Mammoth (Docx to HTML), HTML-to-DOCX, HTML-PDF-Node.

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (Local or Atlas)
- Google Gemini API Key

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Vineesh-12/TruthFul---Resume-Optimizer.git
   cd TruthFul---Resume-Optimizer
   ```

2. **Setup Backend**:
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   GEMINI_API_KEY=your_gemini_api_key_here
   MONGO_URI=your_mongodb_uri_here
   ```

3. **Setup Frontend**:
   ```bash
   cd ../frontend
   npm install
   ```
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

### Running Locally

- **Start Backend**: `cd backend && npm run dev`
- **Start Frontend**: `cd frontend && npm run dev`

## 📦 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel.
2. Set the **Root Directory** to `frontend`.
3. Set Environment Variable: `VITE_API_URL` (pointing to your deployed backend).

### Backend (Vercel/Render)
The backend is configured for Vercel Serverless Functions.
1. Set the **Root Directory** to `backend`.
2. Add Environment Variables: `GEMINI_API_KEY`, `MONGO_URI`.

---

Built with ❤️ by [Vineesh](https://github.com/Vineesh-12)
