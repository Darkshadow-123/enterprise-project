import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import PostCard from './PostCard';

const mockPost = {
  _id: '1',
  authorId: 'user1',
  content: 'Hello world! #test',
  media: [],
  hashtags: ['test'],
  mentions: [],
  likesCount: 5,
  commentsCount: 3,
  sharesCount: 1,
  isEdited: false,
  visibility: 'public' as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const createMockStore = () => {
  return configureStore({
    reducer: {
      posts: (state = { feed: [], posts: [], currentPost: null, trending: [], pagination: null, loading: false, error: null }, action: any) => state,
    },
  });
};

describe('PostCard Component', () => {
  it('renders post content', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <PostCard post={mockPost} />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('Hello world! #test')).toBeInTheDocument();
  });

  it('renders hashtags', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <PostCard post={mockPost} />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('#test')).toBeInTheDocument();
  });

  it('renders like and comment counts', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <PostCard post={mockPost} />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
