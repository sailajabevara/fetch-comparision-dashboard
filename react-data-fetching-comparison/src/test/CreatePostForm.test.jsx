import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import CreatePostForm from '../components/CreatePostForm';

describe('CreatePostForm', () => {
  it('renders the input and button with correct test ids', () => {
    render(<CreatePostForm onCreate={() => {}} />);
    expect(screen.getByTestId('create-post-input')).toBeInTheDocument();
    expect(screen.getByTestId('create-post-btn')).toBeInTheDocument();
  });

  it('calls onCreate with the trimmed title when submitted', async () => {
    const onCreate = vi.fn();
    render(<CreatePostForm onCreate={onCreate} />);
    await userEvent.type(screen.getByTestId('create-post-input'), '  New Post  ');
    await userEvent.click(screen.getByTestId('create-post-btn'));
    expect(onCreate).toHaveBeenCalledWith('New Post');
  });

  it('clears the input after a successful submission', async () => {
    render(<CreatePostForm onCreate={() => {}} />);
    const input = screen.getByTestId('create-post-input');
    await userEvent.type(input, 'Some title');
    await userEvent.click(screen.getByTestId('create-post-btn'));
    expect(input).toHaveValue('');
  });

  it('does not call onCreate when the title is empty', async () => {
    const onCreate = vi.fn();
    render(<CreatePostForm onCreate={onCreate} />);
    await userEvent.click(screen.getByTestId('create-post-btn'));
    expect(onCreate).not.toHaveBeenCalled();
  });
});
