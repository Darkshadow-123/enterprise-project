import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { formatDistanceToNow } from 'date-fns';
import { Heart, MessageCircle, Share2, Trash2 } from 'lucide-react';
import { Post } from '../../types';
import { likePostThunk, unlikePostThunk } from '../../store/slices/postSlice';
import { postApi } from '../../services/api';

interface PostCardProps {
  post: Post;
  onDelete?: (postId: string) => void;
}

export default function PostCard({ post, onDelete }: PostCardProps) {
  const dispatch = useDispatch();
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleLike = async () => {
    if (isLiked) {
      setIsLiked(false);
      setLikesCount(prev => Math.max(0, prev - 1));
      await dispatch(unlikePostThunk(post._id) as any);
    } else {
      setIsLiked(true);
      setLikesCount(prev => prev + 1);
      await dispatch(likePostThunk(post._id) as any);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    try {
      await postApi.addComment(post._id, commentText);
      setCommentText('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  return (
    <div className="card p-4 mb-4 animate-fade-in">
      <div className="flex items-start space-x-3">
        <Link to={`/profile/${post.authorId}`}>
          <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold">
              {post.authorId?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <Link to={`/profile/${post.authorId}`} className="font-medium text-gray-900 dark:text-gray-100 hover:underline">
                User
              </Link>
              <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </span>
            </div>
            {onDelete && (
              <button onClick={() => onDelete(post._id)} className="text-gray-400 hover:text-red-500">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="mt-2 text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{post.content}</p>

          {post.hashtags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {post.hashtags.map((tag) => (
                <span key={tag} className="text-primary-500 text-sm hover:underline cursor-pointer">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center space-x-6 mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-1.5 text-sm transition-colors ${
                isLiked ? 'text-red-500' : 'text-gray-500 dark:text-gray-400 hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{post.commentsCount}</span>
            </button>

            <button className="flex items-center space-x-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 transition-colors">
              <Share2 className="w-4 h-4" />
              <span>{post.sharesCount || 0}</span>
            </button>
          </div>

          {showComments && (
            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment..."
                  className="flex-1 input-field text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                />
                <button onClick={handleComment} className="btn-primary text-sm px-3 py-1">
                  Post
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
