import React, { useState, useEffect } from 'react';
import { Smile, Frown, Meh, Heart, TrendingUp, History, Loader2, Save } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const MOODS = [
  { score: 1, icon: Frown, color: 'text-red-500', label: 'Terrible' },
  { score: 2, icon: Meh, color: 'text-orange-500', label: 'Bad' },
  { score: 3, icon: Meh, color: 'text-yellow-500', label: 'Okay' },
  { score: 4, icon: Smile, color: 'text-emerald-500', label: 'Good' },
  { score: 5, icon: Heart, color: 'text-rose-500', label: 'Great' },
];

export default function MoodTracker() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mood');
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Failed to fetch logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSave = async () => {
    if (selectedMood === null) return;
    setSaving(true);
    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood_score: selectedMood, note }),
      });
      if (res.ok) {
        setSelectedMood(null);
        setNote('');
        fetchLogs();
      }
    } catch (err) {
      console.error("Failed to save mood", err);
    } finally {
      setSaving(false);
    }
  };

  const chartData = logs.map(log => ({
    time: new Date(log.timestamp).toLocaleDateString(),
    score: log.mood_score,
  }));

  return (
    <div className="space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <Smile className="w-6 h-6 text-indigo-600" />
          How are you feeling today?
        </h2>
        
        <div className="grid grid-cols-5 gap-4 mb-8">
          {MOODS.map((mood) => {
            const Icon = mood.icon;
            return (
              <button
                key={mood.score}
                onClick={() => setSelectedMood(mood.score)}
                className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${
                  selectedMood === mood.score
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-slate-100 hover:border-slate-200 bg-slate-50'
                }`}
              >
                <Icon className={`w-8 h-8 mb-2 ${mood.color}`} />
                <span className="text-xs font-medium text-slate-600">{mood.label}</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-4">
          <textarea
            className="w-full h-24 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
            placeholder="Any thoughts or notes for today? (Optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            onClick={handleSave}
            disabled={saving || selectedMood === null}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-medium shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            Log Mood
          </button>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            Recovery Progress
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  domain={[1, 5]} 
                  ticks={[1, 2, 3, 4, 5]} 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="#4f46e5" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {logs.length > 0 && (
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <History className="w-6 h-6 text-indigo-600" />
            Recent Logs
          </h2>
          <div className="space-y-4">
            {logs.slice().reverse().slice(0, 5).map((log) => {
              const mood = MOODS.find(m => m.score === log.mood_score);
              const Icon = mood?.icon;
              return (
                <div key={log.id} className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="bg-white p-2 rounded-xl shadow-sm">
                    {Icon && <Icon className={`w-6 h-6 ${mood?.color}`} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {mood?.label}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {log.note && <p className="text-sm text-slate-600 mt-1">{log.note}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
