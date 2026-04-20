import Head from 'next/head';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ideasAPI } from '../lib/api';
import IdeaCard from '../components/features/IdeaCard';
import { LoadingSpinner } from '../components/ui/Card';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-hot-toast';

export default function CommunityPage() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('recent'); // 'recent' or 'top'

  const fetchCommunityIdeas = async (sortOption = 'recent') => {
    setLoading(true);
    try {
      const { data } = await ideasAPI.getCommunityIdeas({ sort: sortOption, limit: 50 });
      if (data.success) {
        setIdeas(data.ideas);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load community ideas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunityIdeas(sort);
  }, [sort]);

  const handleUpvote = async (idea) => {
    if (!user) {
      toast.error('Please login to upvote ideas!');
      return;
    }
    
    // Optimistic UI update
    setIdeas(prev => prev.map(i => {
      if (i._id === idea._id) {
        const isCurrentlyUpvoted = i.upvotes?.includes(user?.id);
        const newUpvotes = isCurrentlyUpvoted 
          ? i.upvotes.filter(id => id !== user?.id) 
          : [...(i.upvotes || []), user?.id];
        return { ...i, upvotes: newUpvotes };
      }
      return i;
    }));

    try {
      const { data } = await ideasAPI.toggleUpvote(idea._id);
      if (!data.success) {
        throw new Error('Failed');
      }
    } catch (err) {
      // Revert if failed
      fetchCommunityIdeas(sort);
      toast.error('Failed to upvote');
    }
  };

  return (
    <>
      <Head>
        <title>Community Feed — SkillForge</title>
      </Head>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-glass2 text-sm text-accent3 font-medium mb-4">
            <span>🌍</span> Explore Public Ideas
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-extrabold mb-4">
            Community <span className="grad-text">Feed</span>
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Discover and upvote the best AI-generated startup and freelance ideas from the SkillForge community.
          </p>
        </motion.div>

        {/* Filters / Sort */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex glass rounded-2xl p-1">
            <button
              onClick={() => setSort('recent')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                sort === 'recent' ? 'bg-surface shadow text-white' : 'text-muted hover:text-white'
              }`}
            >
              🕒 Latest Ideas
            </button>
            <button
              onClick={() => setSort('top')}
              className={`px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                sort === 'top' ? 'bg-surface shadow text-brand-300' : 'text-muted hover:text-white'
              }`}
            >
              🔥 Top Upvoted
            </button>
          </div>
        </div>

        {/* Ideas Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <LoadingSpinner size={40} />
          </div>
        ) : (
          <>
            {ideas.length === 0 ? (
              <div className="text-center py-20 glass rounded-3xl">
                <div className="text-4xl mb-4">🌱</div>
                <h3 className="font-display font-bold text-xl mb-2">No Ideas Yet</h3>
                <p className="text-muted">Be the first to publish an idea to the community!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ideas.map((idea, index) => {
                   const isUpvoted = user && idea.upvotes && idea.upvotes.includes(user.id);
                   const upvoteCount = idea.upvotes ? idea.upvotes.length : 0;
                   return (
                     <div key={idea._id} className="flex flex-col gap-2">
                       <IdeaCard 
                         idea={idea} 
                         index={index}
                         showSave={false}
                         showUpvote={true}
                         isUpvoted={isUpvoted}
                         upvoteCount={upvoteCount}
                         onUpvote={handleUpvote}
                       />
                       {/* Created by attribution */}
                       <div className="px-2 text-xs flex items-center justify-between text-muted">
                         <span>By: {idea.userId?.name?.split(' ')[0] || 'Anonymous'}</span>
                         <span>{new Date(idea.createdAt).toLocaleDateString()}</span>
                       </div>
                     </div>
                   );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
