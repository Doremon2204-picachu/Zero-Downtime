import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axios from 'axios';
import Login from '../Login';

jest.mock('axios');

describe('Frontend Test: Login Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('shows a loading state when clicking the Login button while request is pending', async () => {
    let resolveRequest;
    axios.post.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        })
    );

    const onAuthSuccess = jest.fn();
    render(<Login onAuthSuccess={onAuthSuccess} />);

    await userEvent.type(screen.getByLabelText(/email/i), 'juan@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'Password123');
    await userEvent.click(screen.getByRole('button', { name: /^login$/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/signing you in/i);
    expect(screen.getByRole('button', { name: /logging in/i })).toBeDisabled();

    resolveRequest({
      data: {
        token: 'fake-jwt-token',
        user: { id: 1, name: 'Juan', email: 'juan@example.com' },
      },
    });

    await waitFor(() => {
      expect(onAuthSuccess).toHaveBeenCalledWith({
        token: 'fake-jwt-token',
        user: { id: 1, name: 'Juan', email: 'juan@example.com' },
      });
    });
  });

  test('displays an error message when the mocked login API fails', async () => {
    axios.post.mockRejectedValueOnce({
      response: {
        data: { error: 'Invalid email or password' },
      },
    });

    render(<Login onAuthSuccess={jest.fn()} />);

    await userEvent.type(screen.getByLabelText(/email/i), 'wrong@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'WrongPass1');
    await userEvent.click(screen.getByRole('button', { name: /^login$/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Invalid email or password');
  });
});
