"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import ReactMarkdown from 'react-markdown';

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [fileId, setFileId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"slides" | "markdown">("slides");
  const [showRawMd, setShowRawMd] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setTaskId(null);
    setFileId(null);
    setStatus(null);
    setPreviewContent(null);
    setThumbnails([]);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API_URL}/api/upload`, formData);
      setTaskId(response.data.task_id);
      setFileId(response.data.file_id);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Upload failed");
      setLoading(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (taskId && status !== "SUCCESS" && status !== "FAILURE") {
      interval = setInterval(async () => {
        try {
          const response = await axios.get(`${API_URL}/api/status/${taskId}`);
          
          if (response.data.status === "SUCCESS") {
            const result = response.data.result;
            if (result && result.status === "completed") {
              setLoading(false);
              fetchPreview(fileId!);
              setStatus("SUCCESS");
              clearInterval(interval);
            } else if (result && result.status === "failed") {
              setError("Processing failed: " + (result.error || "Unknown error"));
              setLoading(false);
              setStatus("FAILURE");
              clearInterval(interval);
            }
          } else if (response.data.status === "FAILURE") {
            setError("Task execution failed");
            setLoading(false);
            setStatus("FAILURE");
            clearInterval(interval);
          }
        } catch (err) {
          console.error("Status check failed", err);
        }
      }, 2000);
    }

    return () => clearInterval(interval);
  }, [taskId, status, fileId]);

  const fetchPreview = async (id: string) => {
    try {
      const response = await axios.get(`${API_URL}/api/preview/${id}`);
      setPreviewContent(response.data.content);
      setThumbnails(response.data.thumbnails || []);
      if (response.data.thumbnails && response.data.thumbnails.length > 0) {
        setActiveTab("slides");
      } else {
        setActiveTab("markdown");
      }
    } catch (err) {
      console.error("Failed to fetch preview", err);
    }
  };

  const download = (format: string) => {
    if (!fileId) return;
    window.open(`${API_URL}/api/download/${fileId}?format=${format}`, "_blank");
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-8 bg-gray-50 font-sans">
      <div className="z-10 w-full max-w-7xl">
        <header className="text-center mb-10">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500 mb-2">CVDeck</h1>
          <p className="text-gray-500 font-medium tracking-tight">AI-Powered CV to Presentation Transformer</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Control Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Control Panel</h2>
              
              {!taskId || status === "FAILURE" ? (
                <div className="space-y-4">
                  <label className="group flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/30 transition-all">
                    <div className="flex flex-col items-center justify-center text-center px-4">
                      <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                      </div>
                      <p className="text-sm font-semibold text-gray-700">Drop your CV here</p>
                      <p className="text-xs text-gray-400 mt-1">PDF or DOCX (max 10MB)</p>
                    </div>
                    <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.docx" />
                  </label>
                  
                  {file && (
                    <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                      <div className="bg-white p-2 shadow-sm rounded border border-gray-100 text-xs font-bold text-gray-500 uppercase">
                        {file.name.split('.').pop()}
                      </div>
                      <p className="text-sm text-gray-600 font-medium truncate flex-1">{file.name}</p>
                    </div>
                  )}

                  <button
                    onClick={handleUpload}
                    disabled={!file || loading}
                    className="w-full bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-700 disabled:bg-gray-300 shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                        Processing...
                      </>
                    ) : "Generate Slides"}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="text-center w-full">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Task Progress</span>
                      <span className={`text-xs font-black ${status === "SUCCESS" ? "text-green-600" : "text-indigo-600"}`}>
                        {status || "QUEUED"}
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div className={`bg-indigo-600 h-3 rounded-full transition-all duration-500 ${status !== "SUCCESS" ? "animate-pulse" : "w-full"}`}></div>
                    </div>
                  </div>

                  {status === "SUCCESS" && (
                    <div className="space-y-3">
                      <button
                        onClick={() => download("pptx")}
                        className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        Download PPTX
                      </button>
                      <button
                        onClick={() => download("md")}
                        className="w-full bg-slate-800 text-white py-3 rounded-xl font-bold hover:bg-slate-900 shadow-lg shadow-slate-200 transition-all flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                        Download Markdown
                      </button>
                      <button
                        onClick={() => { setTaskId(null); setFile(null); setStatus(null); setPreviewContent(null); setThumbnails([]); }}
                        className="w-full text-indigo-600 font-bold py-2 text-sm hover:bg-indigo-50 rounded-lg transition-all"
                      >
                        ← Restart Process
                      </button>
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="mt-6 p-4 bg-red-50 text-red-700 border border-red-100 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Preview Area */}
          <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col min-h-[600px] overflow-hidden">
            <div className="flex items-center justify-between border-b px-6 bg-gray-50/50">
              <div className="flex">
                <button
                  onClick={() => setActiveTab("slides")}
                  className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === "slides" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400 hover:text-gray-600"}`}
                >
                  SLIDE PREVIEW
                </button>
                <button
                  onClick={() => setActiveTab("markdown")}
                  className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === "markdown" ? "border-indigo-600 text-indigo-600" : "border-transparent text-gray-400 hover:text-gray-600"}`}
                >
                  MARKDOWN CONTENT
                </button>
              </div>
              
              {activeTab === "markdown" && previewContent && (
                <button 
                  onClick={() => setShowRawMd(!showRawMd)}
                  className="text-[10px] font-black uppercase tracking-tighter bg-gray-200 text-gray-600 px-2 py-1 rounded hover:bg-gray-300"
                >
                  {showRawMd ? "View Rendered" : "View Source"}
                </button>
              )}
            </div>

            <div className="flex-1 p-8 overflow-y-auto">
              {activeTab === "slides" ? (
                <div className="space-y-8">
                  {thumbnails.length > 0 ? (
                    thumbnails.map((thumb, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-black">
                            {index + 1}
                          </span>
                          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Slide {index + 1}</span>
                        </div>
                        <div className="border-4 border-gray-100 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow cursor-zoom-in">
                          <img 
                            src={`${API_URL}/api/thumbnail/${thumb}`} 
                            alt={`Slide ${index + 1}`}
                            className="w-full h-auto"
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <EmptyPreview message="Generate slides to see the visual preview here." />
                  )}
                </div>
              ) : (
                <div className="h-full">
                  {previewContent ? (
                    showRawMd ? (
                      <textarea
                        readOnly
                        className="w-full h-[500px] p-6 font-mono text-sm bg-gray-900 text-gray-300 rounded-xl border-none focus:ring-0"
                        value={previewContent}
                      />
                    ) : (
                      <div className="prose prose-indigo max-w-none markdown-preview">
                        <ReactMarkdown>
                          {previewContent}
                        </ReactMarkdown>
                      </div>
                    )
                  ) : (
                    <EmptyPreview message="Markdown content will appear here after parsing." />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        .markdown-preview h1 { font-size: 2rem; font-weight: 800; margin-top: 2rem; color: #4f46e5; border-bottom: 2px solid #f3f4f6; padding-bottom: 0.5rem; }
        .markdown-preview ul { list-style-type: disc; padding-left: 1.5rem; margin-top: 1rem; margin-bottom: 2rem; }
        .markdown-preview li { margin-bottom: 0.75rem; color: #4b5563; font-weight: 500; }
        .markdown-preview p { color: #9ca3af; font-size: 0.875rem; }
      `}</style>
    </main>
  );
}

function EmptyPreview({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center py-20">
      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 00-2 2z"></path></svg>
      </div>
      <p className="text-gray-400 font-medium max-w-[200px] mx-auto">{message}</p>
    </div>
  );
}
