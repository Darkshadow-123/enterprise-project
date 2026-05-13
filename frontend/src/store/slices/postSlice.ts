import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Post, Pagination } from '../../types';
import { postApi } from '../../services/api';

interface PostState {
  posts: Post[];
  currentPost: Post | null;
  feed: Post[];
  trending: string[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
}

const initialState: PostState = {
  posts: [],
  currentPost: null,
  feed: [],
  trending: [],
  pagination: null,
  loading: false,
  error: null,
};

export const fetchFeed = createAsyncThunk(
  'posts/fetchFeed',
  async (page: number = 1, { rejectWithValue }) => {
    try {
      const response = await postApi.getFeed(page);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch feed');
    }
  }
);

export const fetchUserPosts = createAsyncThunk(
  'posts/fetchUserPosts',
  async ({ userId, page }: { userId: string; page?: number }, { rejectWithValue }) => {
    try {
      const response = await postApi.getUserPosts(userId, page);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch posts');
    }
  }
);

export const createNewPost = createAsyncThunk(
  'posts/createPost',
  async (data: { content: string; media?: any[]; hashtags?: string[]; visibility?: string }, { rejectWithValue }) => {
    try {
      const response = await postApi.createPost(data);
      return response.data.data.post;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create post');
    }
  }
);

export const likePostThunk = createAsyncThunk(
  'posts/likePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      await postApi.likePost(postId);
      return postId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to like post');
    }
  }
);

export const unlikePostThunk = createAsyncThunk(
  'posts/unlikePost',
  async (postId: string, { rejectWithValue }) => {
    try {
      await postApi.unlikePost(postId);
      return postId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to unlike post');
    }
  }
);

const postSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    clearCurrentPost(state) {
      state.currentPost = null;
    },
    addPost(state, action) {
      state.posts.unshift(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFeed.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.loading = false;
        state.feed = action.payload.posts;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchUserPosts.fulfilled, (state, action) => {
        state.posts = action.payload.posts;
        state.pagination = action.payload.pagination;
      })
      .addCase(createNewPost.fulfilled, (state, action) => {
        state.feed.unshift(action.payload);
      })
      .addCase(likePostThunk.fulfilled, (state, action) => {
        const post = state.feed.find(p => p._id === action.payload);
        if (post) post.likesCount += 1;
      })
      .addCase(unlikePostThunk.fulfilled, (state, action) => {
        const post = state.feed.find(p => p._id === action.payload);
        if (post && post.likesCount > 0) post.likesCount -= 1;
      });
  },
});

export const { clearCurrentPost, addPost } = postSlice.actions;
export default postSlice.reducer;
