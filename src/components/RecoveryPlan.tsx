import React, { useState } from 'react';
import { Upload, Heart, MessageCircle, Calendar, ShieldAlert, Loader2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { getTherapistResponse, getClosureResponse, getRoutineResponse, getBrutalHonestyResponse } from '../lib/gemini';

export default function RecoveryPlan() {
  const [text, setText] = useState('');
  const [images, setImages] = useState<{ file: File; data: string; mimeType: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    therapist?: string;
    closure?: string;
    routine?: string;
    honesty?: string;
  }>({});

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const data = base64.split(',')[1];
        setImages(prev => [...prev, { file, data, mimeType: file.type }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!text && images.length === 0) return;

    setLoading(true);
    setResults({});

    try {
      const imgData = images.map(img => ({ mimeType: img.mimeType, data: img.data }));
      
      const [therapist, closure, routine, honesty] = await Promise.all([
        getTherapistResponse(text, imgData),
        getClosureResponse(text, imgData),
        getRoutineResponse(text, imgData),
        getBrutalHonestyResponse(text, imgData)
      ]);

      setResults({
        therapist,
        closure,
        routine,
        honesty
      });
    } catch (error: any) {
      console.error('Error generating plan:', error);
      alert('Failed to generate recovery plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Share Your Feelings</h2>
          <textarea
            className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
            placeholder="How are you feeling? What happened? Tell us your story..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Upload Chat Screenshots</h2>
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="mx-auto h-8 w-8 text-slate-400 mb-2" />
            <p className="text-sm text-slate-600">Click or drag to upload screenshots</p>
          </div>
          
          {images.length > 0 && (
            <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <div key={idx} className="relative flex-shrink-0">
                  <img src={`data:${img.mimeType};base64,${img.data}`} alt="upload" className="h-16 w-16 object-cover rounded-lg border border-slate-200" />
                  <button
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleSubmit}
          disabled={loading || (!text && images.length === 0)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Consulting the Squad...
            </>
          ) : (
            <>
              <Heart className="w-5 h-5" />
              Get Recovery Plan
            </>
          )}
        </button>
      </div>

      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <ResultCard
            title="Emotional Support"
            icon={<Heart className="w-5 h-5 text-rose-500" />}
            content={results.therapist}
            color="border-rose-100 bg-rose-50/30"
          />
          <ResultCard
            title="Finding Closure"
            icon={<MessageCircle className="w-5 h-5 text-blue-500" />}
            content={results.closure}
            color="border-blue-100 bg-blue-50/30"
          />
          <ResultCard
            title="Your Recovery Plan"
            icon={<Calendar className="w-5 h-5 text-emerald-500" />}
            content={results.routine}
            color="border-emerald-100 bg-emerald-50/30"
          />
          <ResultCard
            title="Honest Perspective"
            icon={<ShieldAlert className="w-5 h-5 text-amber-500" />}
            content={results.honesty}
            color="border-amber-100 bg-amber-50/30"
          />
        </div>
      )}
    </div>
  );
}

function ResultCard({ title, icon, content, color }: { title: string; icon: React.ReactNode; content?: string; color: string }) {
  if (!content) return null;
  return (
    <div className={`p-6 rounded-2xl border ${color}`}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-semibold text-slate-900">{title}</h3>
      </div>
      <div className="prose prose-sm prose-slate max-w-none">
        <Markdown>{content}</Markdown>
      </div>
    </div>
  );
}
