import { useState } from 'react';
import { Link } from 'react-router-dom';
import { userApi } from '../services/api';
import { UserProfile } from '../types';
import { Search, Loader2, User } from 'lucide-react';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const response = await userApi.search(query);
      setResults(response.data.data.users);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">Search</h1>

      <div className="flex space-x-2 mb-6">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Search users..."
          className="flex-1 input-field"
        />
        <button onClick={handleSearch} disabled={loading} className="btn-primary">
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Search className="w-5 h-5" />
          )}
        </button>
      </div>

      {results.length > 0 ? (
        <div className="space-y-3">
          {results.map((profile) => (
            <Link
              key={profile.userId}
              to={`/profile/${profile.userId}`}
              className="card p-4 flex items-center space-x-3 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-semibold">
                  {profile.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">{profile.displayName}</p>
                {profile.bio && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{profile.bio}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : query && !loading ? (
        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
          <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No users found for "{query}"</p>
        </div>
      ) : null}
    </div>
  );
}
