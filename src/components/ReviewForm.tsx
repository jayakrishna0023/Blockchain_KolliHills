import { useState } from 'react';
import toast from 'react-hot-toast';

interface ReviewFormProps {
  farmerId: string;
  onNewReview?: (rev: StoredReview[]) => void;
}

interface StoredReview {
  rating: number;
  text: string;
  title?: string;
  created_at: string;
}

export default function ReviewForm({ farmerId, onNewReview }: ReviewFormProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const storageKey = `farmer_reviews:${farmerId}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) { toast.error('Enter a review message'); return; }
    setSubmitting(true);
    try {
      const entry: StoredReview = { rating, text: text.trim(), title: title.trim() || undefined, created_at: new Date().toISOString() };
      const prevRaw = localStorage.getItem(storageKey);
      const list: StoredReview[] = prevRaw ? JSON.parse(prevRaw) : [];
      list.unshift(entry);
      localStorage.setItem(storageKey, JSON.stringify(list));
      setText(''); setTitle(''); setRating(5);
      toast.success('Review added');
      onNewReview?.(list);
    } catch {
      toast.error('Failed to save review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" aria-label="Submit review for farmer">
      <div>
        <label className="block text-sm font-semibold text-emerald-900 mb-1">Rating</label>
        <select value={rating} onChange={e => setRating(parseInt(e.target.value))} className="select border-emerald-300" aria-label="Rating 1 to 5">
          {[5,4,3,2,1].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-semibold text-emerald-900 mb-1">Title (optional)</label>
        <input value={title} onChange={e => setTitle(e.target.value)} className="input w-full border-emerald-300" placeholder="e.g., Excellent quality" />
      </div>
      <div>
        <label className="block text-sm font-semibold text-emerald-900 mb-1">Review *</label>
        <textarea value={text} onChange={e => setText(e.target.value)} className="input w-full h-28 border-emerald-300" placeholder="Share your experience" required />
      </div>
      <button disabled={submitting} type="submit" className="btn btn-md bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50">
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}
