import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import PostList from '../components/PostList';

const posts = [
  { id: 1, title: 'First post' },
  { id: 2, title: 'Second post' },
];

describe('PostList', () => {
  it('renders the posts-list container', () => {
    render(<PostList posts={posts} onDelete={() => {}} />);
    expect(screen.getByTestId('posts-list')).toBeInTheDocument();
  });

  it('renders a post-item for each post', () => {
    render(<PostList posts={posts} onDelete={() => {}} />);
    expect(screen.getByTestId('post-item-1')).toHaveTextContent('First post');
    expect(screen.getByTestId('post-item-2')).toHaveTextContent('Second post');
  });

  it('renders a delete button for each post', () => {
    render(<PostList posts={posts} onDelete={() => {}} />);
    expect(screen.getByTestId('delete-post-btn-1')).toBeInTheDocument();
    expect(screen.getByTestId('delete-post-btn-2')).toBeInTheDocument();
  });

  it('calls onDelete with the correct id when delete is clicked', async () => {
    const onDelete = vi.fn();
    render(<PostList posts={posts} onDelete={onDelete} />);
    await userEvent.click(screen.getByTestId('delete-post-btn-2'));
    expect(onDelete).toHaveBeenCalledWith(2);
  });
});
