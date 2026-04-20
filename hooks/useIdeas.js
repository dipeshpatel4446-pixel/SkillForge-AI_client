import { useState, useCallback } from 'react';
import { ideasAPI } from '../lib/api';
import toast from 'react-hot-toast';

export function useIdeas() {
  const [ideas, setIdeas]         = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const [savedIds, setSavedIds]   = useState(new Set());
  const [marketData, setMarketData] = useState(null);

  // ─── Generate ──────────────────────────────────────────────────────────────
  const generate = useCallback(async (params) => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await ideasAPI.generate(params);
      if (data.success) {
        setIdeas(data.ideas || []);
        setMarketData(data.marketInsights || null);
        return data;
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate ideas';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Toggle Save ───────────────────────────────────────────────────────────
  const toggleSave = useCallback(async (idea) => {
    const id = idea.dbId || idea.id || 'new';
    const isSaved = savedIds.has(idea.id);

    // Optimistic UI
    setSavedIds((prev) => {
      const next = new Set(prev);
      isSaved ? next.delete(idea.id) : next.add(idea.id);
      return next;
    });

    try {
      await ideasAPI.save(id, idea);
      toast.success(isSaved ? 'Removed from saved' : '✨ Idea saved!');
    } catch (err) {
      // Revert
      setSavedIds((prev) => {
        const next = new Set(prev);
        isSaved ? next.add(idea.id) : next.delete(idea.id);
        return next;
      });
      if (err.response?.status === 401) {
        toast.error('Please login to save ideas');
      } else {
        toast.error('Failed to save idea');
      }
    }
  }, [savedIds]);

  // ─── Load saved ────────────────────────────────────────────────────────────
  const loadSaved = useCallback(async () => {
    try {
      const { data } = await ideasAPI.getSaved();
      if (data.success) {
        setSavedIds(new Set(data.ideas.map((i) => i._id || i.id)));
        return data.ideas;
      }
    } catch (_) {}
    return [];
  }, []);

  return {
    ideas,
    loading,
    error,
    savedIds,
    marketData,
    generate,
    toggleSave,
    loadSaved,
    setIdeas,
  };
}