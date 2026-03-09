import React, { useState } from 'react';
import { Image as ImageIcon, Loader2, Download } from 'lucide-react';
import { generateFutureVision } from '../lib/gemini';

export default function FutureVision() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    
    setLoading(true);
    setError(null);
    try {
      const url = await generateFutureVision(prompt);
      setImageUrl(url);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to generate image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="text-center mb-8">
          <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <ImageIcon className="w-8 h-8 text-indigo-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Visualize Your Future</h2>
          <p className="text-slate-500 mt-2">Generate images with Nano Banana powered app. Describe your ideal future self or a peaceful place to inspire your recovery.</p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">What do you want to see?</label>
            <textarea
              className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
              placeholder="A peaceful cabin in the woods with a warm fire, highly detailed, cinematic lighting..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating Vision...
              </>
            ) : (
              <>
                <ImageIcon className="w-5 h-5" />
                Generate Image with Nano Banana
              </>
            )}
          </button>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm text-center">
              {error}
            </div>
          )}
        </div>
      </div>

      {imageUrl && (
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 overflow-hidden group relative">
          <img src={imageUrl} alt="Generated vision" className="w-full h-auto rounded-2xl" />
          <a
            href={imageUrl}
            download="future-vision.png"
            className="absolute top-8 right-8 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
            title="Download Image"
          >
            <Download className="w-5 h-5 text-slate-700" />
          </a>
        </div>
      )}
    </div>
  );
}
