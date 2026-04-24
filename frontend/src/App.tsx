import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, ArrowRight, Activity, Shield, Code, Target } from 'lucide-react';
import axios from 'axios';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedResult, setOptimizedResult] = useState<any>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setIsUploading(true);
    setErrorMessage(null);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('jdText', jdText);
      
      const response = await axios.post('http://localhost:5001/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      console.log('Upload success:', response.data);
      setUploadSuccess(true);
      setTimeout(() => {
        setUploadSuccess(false);
        setAnalysisResult(response.data);
        setOptimizedResult(null); // Reset optimization on new upload
      }, 1000); // 1s delay to show success icon
    } catch (error: any) {
      console.error('Error uploading file:', error);
      setErrorMessage(error.response?.data?.error || error.message || 'Failed to upload resume');
    } finally {
      setIsUploading(false);
    }
  };

  const handleOptimize = async () => {
    if (!analysisResult) return;
    
    setIsOptimizing(true);
    try {
      // Pass the HTML and JD keywords to the optimizer
      const response = await axios.post('http://localhost:5001/api/optimize', {
        html: analysisResult.html,
        experienceText: analysisResult.sections.experience,
        projectsText: analysisResult.sections.projects,
        jdKeywords: analysisResult.jdKeywords, // Send all JD keywords
        skillsList: analysisResult.match.matched 
      });
      
      setOptimizedResult(response.data);
    } catch (error) {
      console.error('Error optimizing:', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleDownloadDocx = async () => {
    if (!analysisResult || !optimizedResult) return;
    
    try {
      const response = await axios.post('http://localhost:5001/api/download-docx', {
        html: optimizedResult.optimizedHtml,
        filename: file?.name || 'Resume'
      }, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Optimized_${file?.name ? file.name.replace('.pdf', '.docx') : 'Resume.docx'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading DOCX:', error);
      setErrorMessage('Failed to generate DOCX file.');
    }
  };

  const handleDownloadPdf = async () => {
    if (!analysisResult || !optimizedResult) return;
    
    try {
      const response = await axios.post('http://localhost:5001/api/download-pdf', {
        html: optimizedResult.optimizedHtml,
        filename: file?.name || 'Resume'
      }, {
        responseType: 'blob'
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Optimized_${file?.name ? file.name.replace('.docx', '.pdf') : 'Resume.pdf'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setErrorMessage('Failed to generate PDF file.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-purple-500/30 overflow-x-hidden">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/20 blur-[120px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 border-b border-white/10 bg-slate-950/50 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <Activity className="text-white w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              Truthful ATS
            </span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          </div>
          <button className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/5 text-sm font-medium transition-all backdrop-blur-sm">
            Login
          </button>
        </div>
      </nav>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-8">
                <Shield className="w-4 h-4" /> The only AI that doesn't hallucinate skills
              </span>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-8 leading-[1.1]">
                Optimize your resume for ATS <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">
                  without losing the truth.
                </span>
              </h1>
              <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12">
                We improve your existing skills and format without ever adding fake data. Preserve your original template while perfectly aligning with the job description.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Main Content Area */}
        {!analysisResult ? (
        <section className="px-6 pb-32">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6"
          >
            {/* Resume Upload Card */}
            <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 backdrop-blur-xl flex flex-col items-center justify-center text-center group hover:bg-slate-900/80 transition-all shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                <FileText className="w-10 h-10 text-purple-400" />
              </div>
              <h3 className="text-2xl font-semibold mb-2">Upload Resume</h3>
              <p className="text-slate-400 text-sm mb-8 max-w-[250px]">
                Upload your current resume in PDF or DOCX format. We'll keep your exact template.
              </p>
              
              <div className="w-full relative">
                <input
                  type="file"
                  id="resume-upload"
                  className="hidden"
                  accept=".pdf,.docx"
                  onChange={handleFileChange}
                />
                <label 
                  htmlFor="resume-upload"
                  className="flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium cursor-pointer transition-all shadow-lg shadow-purple-500/25"
                >
                  <Upload className="w-5 h-5" />
                  {file ? file.name : 'Select File'}
                </label>
              </div>
            </div>

            {/* Job Description Card */}
            <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 backdrop-blur-xl flex flex-col relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                    <Target className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold">Job Description</h3>
                    <p className="text-slate-400 text-sm">Paste the target role details</p>
                  </div>
                </div>
                
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  placeholder="Paste the job description here..."
                  className="w-full flex-grow min-h-[150px] bg-slate-950/50 border border-white/10 rounded-xl p-4 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 resize-none transition-all"
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="md:col-span-2 rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center justify-between backdrop-blur-md">
              <div className="flex items-center gap-3 text-sm text-slate-400 ml-2">
                <AlertCircle className="w-4 h-4" />
                <span>Max file size: 5MB</span>
              </div>
              
              <button 
                onClick={handleUpload}
                disabled={!file || !jdText || isUploading}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-white text-black font-semibold hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <span className="flex items-center gap-2">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                      <Activity className="w-5 h-5" />
                    </motion.div>
                    Processing...
                  </span>
                ) : uploadSuccess ? (
                  <span className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" /> Success
                  </span>
                ) : (
                  <>
                    Analyze & Optimize <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
            {errorMessage && (
              <div className="md:col-span-2 mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center justify-center gap-2">
                <AlertCircle className="w-4 h-4" />
                {errorMessage}
              </div>
            )}
          </motion.div>
        </section>
        ) : (
        <section className="px-6 pb-32">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-5xl mx-auto"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold">Resume Analyzer Dashboard</h2>
              <button 
                onClick={() => setAnalysisResult(null)}
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Upload New Resume
              </button>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* ATS Score Panel */}
              <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 flex flex-col items-center justify-center backdrop-blur-xl">
                <div className="relative w-32 h-32 flex items-center justify-center mb-4">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-800" />
                    <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="377" strokeDashoffset={377 - (377 * (analysisResult.match?.score || 0)) / 100} className={`transition-all duration-1000 ${analysisResult.match?.score > 70 ? 'text-green-500' : analysisResult.match?.score > 40 ? 'text-yellow-500' : 'text-red-500'}`} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold">{analysisResult.match?.score || 0}%</span>
                  </div>
                </div>
                <span className="text-slate-400 font-medium">Overall Match Score</span>
              </div>

              {/* Matched Keywords */}
              <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 col-span-2 backdrop-blur-xl">
                <h3 className="text-xl font-semibold mb-4 text-green-400 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5"/> Matched Keywords
                </h3>
                <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
                  {analysisResult.match?.matched?.length > 0 ? (
                    analysisResult.match.matched.map((kw: string) => (
                      <span key={kw} className="px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20 text-green-300 text-sm">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 text-sm">No exact keywords matched.</span>
                  )}
                </div>
              </div>

              {/* Missing Keywords */}
              <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 col-span-3 backdrop-blur-xl">
                <h3 className="text-xl font-semibold mb-4 text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5"/> Skill Gap Advisor (Missing Keywords)
                </h3>
                <div className="flex flex-wrap gap-2">
                  {analysisResult.match?.missing?.length > 0 ? (
                    analysisResult.match.missing.map((kw: string) => (
                      <span key={kw} className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 text-sm">Perfect match! No keywords missing.</span>
                  )}
                </div>
              </div>

              {/* Optimizer Action */}
              <div className="col-span-3 mt-4 flex items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-purple-900/40 to-blue-900/40 border border-purple-500/30">
                <div>
                  <h4 className="text-lg font-semibold text-white mb-1">Ready to optimize?</h4>
                  <p className="text-slate-400 text-sm max-w-xl">
                    Our AI will completely rewrite your resume to naturally incorporate missing keywords without adding fake skills.
                  </p>
                </div>
                <button 
                  onClick={handleOptimize}
                  disabled={isOptimizing}
                  className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-slate-200 transition-colors flex items-center gap-2 shadow-lg shadow-white/10 disabled:opacity-50"
                >
                  {isOptimizing ? (
                    <><Activity className="w-5 h-5 animate-spin" /> Optimizing...</>
                  ) : (
                    <><Code className="w-5 h-5" /> Optimize Full Resume</>
                  )}
                </button>
              </div>
            </div>

            {/* AI Diff Viewer & Authenticity (Phase 8 & 9) */}
            {optimizedResult && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 grid md:grid-cols-2 gap-6"
              >
                {/* Diff Viewer */}
                <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 backdrop-blur-xl md:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                      <FileText className="w-6 h-6 text-blue-400" /> Full Resume Rewritten (Preserving Template)
                    </h3>
                    <div className="flex gap-3">
                      <button 
                        onClick={handleDownloadPdf}
                        className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-medium shadow-lg shadow-red-500/25 flex items-center gap-2 text-sm"
                      >
                        Download PDF
                      </button>
                      <button 
                        onClick={handleDownloadDocx}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-lg shadow-blue-500/25 flex items-center gap-2 text-sm"
                      >
                        Download DOCX
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Original */}
                    <div className="rounded-xl bg-red-500/5 border border-red-500/10 p-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                      <div className="text-xs font-bold text-red-400 mb-2 uppercase tracking-wider">Original HTML</div>
                      <div 
                        className="text-sm text-slate-300 font-sans prose prose-invert max-w-none"
                        dangerouslySetInnerHTML={{ __html: analysisResult.html || 'No HTML available.' }}
                      />
                    </div>
                    {/* Optimized */}
                    <div className="rounded-xl bg-green-500/5 border border-green-500/10 p-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                      <div className="text-xs font-bold text-green-400 mb-2 uppercase tracking-wider">Optimized HTML</div>
                      <div 
                        className="text-sm text-white font-sans prose prose-invert max-w-none"
                        dangerouslySetInnerHTML={{ __html: optimizedResult.optimizedHtml || 'Failed to generate HTML.' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Skill Authenticity Checker */}
                <div className="rounded-3xl bg-slate-900/50 border border-white/10 p-8 backdrop-blur-xl md:col-span-2">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Shield className="w-6 h-6 text-purple-400" /> Skill Authenticity Check
                  </h3>
                  <p className="text-sm text-slate-400 mb-6">
                    We verified your matched skills against your experience and projects to ensure no false claims.
                  </p>
                  
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {Array.isArray(optimizedResult.authenticityCheck) && optimizedResult.authenticityCheck.map((check: any, idx: number) => (
                      <div key={idx} className={`p-4 rounded-xl border ${check.status === 'verified' ? 'bg-green-500/5 border-green-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                        <div className="font-semibold mb-1 flex items-center justify-between">
                          {check.skill}
                          {check.status === 'verified' ? <CheckCircle className="w-4 h-4 text-green-400" /> : <AlertCircle className="w-4 h-4 text-yellow-400" />}
                        </div>
                        <div className="text-xs text-slate-400 mt-2 line-clamp-2" title={check.evidence}>
                          {check.evidence}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </motion.div>
        </section>
        )}

        {/* Value Props */}
        <section className="px-6 py-20 bg-slate-950 border-t border-white/5">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Why Truthful ATS?</h2>
              <p className="text-slate-400">Industry standard resume optimization, minus the hallucination.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Shield className="w-6 h-6 text-purple-400" />,
                  title: "Strict Constraint AI",
                  desc: "We only rewrite and reorder existing skills. Zero fabricated experience added to your profile."
                },
                {
                  icon: <Code className="w-6 h-6 text-blue-400" />,
                  title: "Template Preservation",
                  desc: "Your original PDF/DOCX formatting remains completely untouched. We only update the content."
                },
                {
                  icon: <Activity className="w-6 h-6 text-green-400" />,
                  title: "Diff Viewer Analysis",
                  desc: "Transparently see exactly what changed, line by line, before downloading the final version."
                }
              ].map((prop, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center mb-6">
                    {prop.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{prop.title}</h3>
                  <p className="text-slate-400 leading-relaxed text-sm">
                    {prop.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
