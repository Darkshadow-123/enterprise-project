import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './store/slices/authSlice';
import App from './App';

const createMockStore = (initialState: any) => {
  return configureStore({
    reducer: { auth: authReducer },
    preloadedState: initialState,
  });
};

describe('App Routing', () => {
  it('renders login page for unauthenticated users', () => {
    const store = createMockStore({
      auth: {
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('SocialHub')).toBeInTheDocument();
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
  });

  it('redirects authenticated users away from login', () => {
    const store = createMockStore({
      auth: {
        user: { _id: '1', username: 'test', email: 'test@test.com', displayName: 'Test', role: 'user', isVerified: true, isActive: true, createdAt: '', updatedAt: '' },
        accessToken: 'token',
        refreshToken: 'refresh',
        isAuthenticated: true,
        loading: false,
        error: null,
      },
    });

    render(
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.queryByText('Sign in to your account')).not.toBeInTheDocument();
  });
});
