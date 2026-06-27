import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import UserProfile from '../components/UserProfile';

describe('UserProfile', () => {
  it('renders the user name with correct test id', () => {
    render(<UserProfile user={{ name: 'Sailu Rao', email: 'sailu@example.com' }} />);
    expect(screen.getByTestId('user-name')).toHaveTextContent('Sailu Rao');
  });

  it('renders the user email with correct test id', () => {
    render(<UserProfile user={{ name: 'Sailu Rao', email: 'sailu@example.com' }} />);
    expect(screen.getByTestId('user-email')).toHaveTextContent('sailu@example.com');
  });

  it('renders nothing when user is not provided', () => {
    const { container } = render(<UserProfile user={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
