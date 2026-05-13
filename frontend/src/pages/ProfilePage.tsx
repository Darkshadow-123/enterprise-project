import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { UserProfile } from '../types';
import { userApi, postApi } from '../services/api';
import PostCard from '../components/posts/PostCard';
import { Post } from '../types';
import { MapPin, Link as LinkIcon, Calendar, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function ProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  const isOwnProfile = currentUser?._id === userId;

  useEffect(() => {
    if (!userId) return;
    loadProfile();
    loadPosts();
  }, [userId]);

  const loadProfile = async () => {
    try {
      const response = await userApi.getProfile(userId!);
      setProfile(response.data.data);
      setIsFollowing(response.data.data.isFollowing || false);
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const loadPosts = async () => {
    try {
      const response = await postApi.getUserPosts(userId!);
      setPosts(response.data.data.posts);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      if (isFollowing) {
        await userApi.unfollow(userId!);
        setIsFollowing(false);
      } else {
        await userApi.follow(userId!);
        setIsFollowing(true);
      }
    } catch (error) {
      console.error('Failed to toggle follow:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p className="text-lg">User not found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="card overflow-hidden mb-6">
        <div className="h-32 bg-gradient-to-r from-primary-400 to-primary-600" />
        <div className="px-6 pb-6">
          <div className="flex items-end -mt-12 mb-4">
            <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full p-1">
              <div className="w-full h-full bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                <span className="text-2xl text-primary-600 font-bold">
                  {profile.displayName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{profile.displayName}</h1>
              {profile.bio && <p className="text-gray-600 dark:text-gray-400 mt-1">{profile.bio}</p>}
              <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
                {profile.location && (
                  <span className="flex items-center space-x-1"><MapPin className="w-4 h-4" /><span>{profile.location}</span></span>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-1 text-primary-500 hover:underline">
                    <LinkIcon className="w-4 h-4" /><span>Website</span>
                  </a>
                )}
                <span className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {format(new Date(profile.createdAt), 'MMM yyyy')}</span>
                </span>
              </div>
            </div>

            {!isOwnProfile && (
              <button
                onClick={handleFollow}
                className={isFollowing ? 'btn-secondary' : 'btn-primary'}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )}
          </div>

          <div className="flex items-center space-x-6 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="text-center">
              <p className="font-bold text-gray-900 dark:text-gray-100">{profile.postsCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Posts</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900 dark:text-gray-100">{profile.followersCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Followers</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-gray-900 dark:text-gray-100">{profile.followingCount}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Following</p>
            </div>
          </div>
        </div>
      </div>

      <div>
        {posts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No posts yet</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post._id} post={post} />)
        )}
      </div>
    </div>
  );
}
