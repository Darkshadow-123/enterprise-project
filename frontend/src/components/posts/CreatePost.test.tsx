import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import CreatePost from './CreatePost';

const createMockStore = () => {
  return configureStore({
    reducer: {
      auth: (state = { user: { displayName: 'Test User', _id: '1' }, isAuthenticated: true, loading: false, error: null, accessToken: null, refreshToken: null }, action: any) => state,
      posts: (state = { feed: [], posts: [], currentPost: null, trending: [], pagination: null, loading: false, error: null }, action: any) => state,
    },
  });
};

describe('CreatePost Component', () => {
  it('renders the post creation textarea', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <CreatePost />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByPlaceholderText("What's on your mind?")).toBeInTheDocument();
  });

  it('shows action buttons when textarea is focused', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <CreatePost />
        </BrowserRouter>
      </Provider>
    );

    const textarea = screen.getByPlaceholderText("What's on your mind?");
    fireEvent.change(textarea, { target: { value: 'Hello' } });

    expect(screen.getByText('Post')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });
});
