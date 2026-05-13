import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchFeed } from '../store/slices/postSlice';
import CreatePost from '../components/posts/CreatePost';
import PostCard from '../components/posts/PostCard';
import { Loader2 } from 'lucide-react';

export default function FeedPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { feed, loading, pagination } = useSelector((state: RootState) => state.posts);

  useEffect(() => {
    dispatch(fetchFeed(1));
  }, [dispatch]);

  if (loading && feed.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div>
      <CreatePost />

      {feed.length === 0 ? (
        <div className="text-center py-20 text-gray-500 dark:text-gray-400">
          <p className="text-lg font-medium">No posts yet</p>
          <p className="mt-1">Be the first to share something!</p>
        </div>
      ) : (
        <>
          {feed.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}

          {pagination && pagination.page < pagination.pages && (
            <div className="text-center py-4">
              <button
                onClick={() => dispatch(fetchFeed(pagination.page + 1))}
                className="btn-secondary"
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
