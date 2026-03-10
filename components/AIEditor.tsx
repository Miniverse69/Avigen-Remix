
import React, { useState, useRef } from 'react';
import { editImageWithGemini } from '../services/geminiService';

const AIEditor: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!sourceImage || !prompt) return;

    setIsProcessing(true);
    setError(null);
    try {
      const result = await editImageWithGemini(sourceImage, 'image/png', prompt);
      setEditedImage(result);
    } catch (err: any) {
      setError(err.message || "Failed to process image. Please check your API Key and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-emerald-600 rounded-2xl p-8 text-white shadow-xl shadow-emerald-100 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1 space-y-4">
          <h3 className="text-2xl font-bold">AI Visual Assistant</h3>
          <p className="text-emerald-100">
            Document your birds like a pro. Use AI to fix lighting, add filters, or remove messy backgrounds from your cage photos.
          </p>
          {!sourceImage && (
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="bg-white text-emerald-700 px-6 py-3 rounded-xl font-bold hover:bg-emerald-50 transition-colors shadow-lg"
            >
              Upload Bird Photo
            </button>
          )}
        </div>
        <div className="hidden md:block w-32 h-32 opacity-20">
            <svg fill="currentColor" viewBox="0 0 24 24"><path d="M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
        </div>
      </div>

      <input 
        type="file" 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />

      {sourceImage && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="font-semibold text-slate-700">Source Photo</h4>
              <button 
                onClick={() => { setSourceImage(null); setEditedImage(null); setPrompt(''); }}
                className="text-xs text-red-500 hover:underline"
              >
                Clear
              </button>
            </div>
            <div className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center">
              <img src={sourceImage} className="w-full h-full object-cover" alt="Source" />
            </div>
          </div>

          <div className="space-y-4 flex flex-col">
             <div className="flex justify-between items-center">
              <h4 className="font-semibold text-slate-700">AI Enhancement</h4>
              {editedImage && <span className="text-xs text-emerald-600 font-bold uppercase">Ready</span>}
            </div>
            <div className="flex-1 aspect-square rounded-2xl border-2 border-dashed border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center relative">
              {isProcessing ? (
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-sm font-medium text-slate-500 animate-pulse">Gemini is editing your photo...</p>
                </div>
              ) : editedImage ? (
                <img src={editedImage} className="w-full h-full object-cover animate-in fade-in duration-700" alt="Result" />
              ) : (
                <div className="text-center p-8 text-slate-400">
                  <svg className="w-12 h-12 mx-auto mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <p className="text-sm">Enter instructions below to see the magic</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {sourceImage && (
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-4">
          <label className="block text-sm font-semibold text-slate-700">What would you like to change?</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'Madikan foto ini lebih cerah dan fokus ke mata burung'"
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
            />
            <button 
              disabled={isProcessing || !prompt}
              onClick={handleEdit}
              className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-lg ${
                isProcessing || !prompt ? 'bg-slate-300 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
              }`}
            >
              Generate
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {["Make it retro", "HDR look", "Blur background", "Enhance details"].map((suggestion) => (
              <button 
                key={suggestion}
                onClick={() => setPrompt(suggestion)}
                className="text-xs bg-slate-50 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-colors"
              >
                + {suggestion}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100 flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              {error}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AIEditor;
