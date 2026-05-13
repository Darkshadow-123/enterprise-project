import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store';
import { createNewPost } from '../../store/slices/postSlice';
import { Image, X } from 'lucide-react';

export default function CreatePost() {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [content, setContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;

    const hashtags = content.match(/#\w+/g)?.map(t => t.toLowerCase()) || [];

    await dispatch(createNewPost({
      content: content.trim(),
      hashtags,
      visibility: 'public',
    }) as any);

    setContent('');
    setIsExpanded(false);
  };

  return (
    <div className="card p-4 mb-6">
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-600 font-semibold">
            {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </span>
        </div>
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (!isExpanded) setIsExpanded(true);
            }}
            placeholder="What's on your mind?"
            className="w-full resize-none bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 min-h-[40px]"
            rows={isExpanded ? 3 : 1}
          />

          {isExpanded && (
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
              <div className="flex space-x-2">
                <button className="p-2 text-gray-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
                  <Image className="w-5 h-5" />
                </button>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    setContent('');
                    setIsExpanded(false);
                  }}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={!content.trim()}
                  className="btn-primary text-sm"
                >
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
