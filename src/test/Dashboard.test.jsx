import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Dashboard from '../components/Dashboard';

describe('Dashboard', () => {
  it('shows the loading indicator when isLoading is true', () => {
    render(<Dashboard title="Test" isLoading errorMessage={null} />);
    expect(screen.getByTestId('loading-indicator')).toBeInTheDocument();
  });

  it('shows the error message when isError is true', () => {
    render(<Dashboard title="Test" isError errorMessage="Network failure" />);
    expect(screen.getByTestId('error-message')).toHaveTextContent('Network failure');
  });

  it('shows user and posts when data has loaded successfully', () => {
    render(
      <Dashboard
        title="Test"
        user={{ name: 'Sailu Rao', email: 'sailu@example.com' }}
        posts={[{ id: 1, title: 'Hello world' }]}
        onCreate={() => {}}
        onDelete={() => {}}
      />
    );
    expect(screen.getByTestId('user-name')).toHaveTextContent('Sailu Rao');
    expect(screen.getByTestId('posts-list')).toBeInTheDocument();
  });
});
