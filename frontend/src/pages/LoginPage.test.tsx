import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import LoginPage from './LoginPage';

const createMockStore = () => {
  return configureStore({
    reducer: {
      auth: (state = { user: null, accessToken: null, refreshToken: null, isAuthenticated: false, loading: false, error: null }, action: any) => state,
    },
  });
};

describe('LoginPage', () => {
  it('renders login form', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
  });

  it('shows link to register page', () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('Sign up')).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(
      <Provider store={createMockStore()}>
        <BrowserRouter>
          <LoginPage />
        </BrowserRouter>
      </Provider>
    );

    const submitButton = screen.getByText('Sign In');
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Email')).toBeRequired();
    });
  });
});
