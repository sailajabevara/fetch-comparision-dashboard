import { describe, it, expect } from 'vitest';

describe('Mock API handlers', () => {
  it('GET /api/user returns user data', async () => {
    const res = await fetch('/api/user');
    const data = await res.json();
    expect(res.ok).toBe(true);
    expect(data).toHaveProperty('id');
    expect(data).toHaveProperty('name');
    expect(data).toHaveProperty('email');
  });

  it('GET /api/posts returns an array of posts', async () => {
    const res = await fetch('/api/posts');
    const data = await res.json();
    expect(res.ok).toBe(true);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
  });

  it('POST /api/posts creates a new post', async () => {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Brand new post' }),
    });
    const data = await res.json();
    expect(res.status).toBe(201);
    expect(data.title).toBe('Brand new post');
  });

  it('DELETE /api/posts/:id deletes a post', async () => {
    const res = await fetch('/api/posts/1', { method: 'DELETE' });
    const data = await res.json();
    expect(res.ok).toBe(true);
    expect(data.success).toBe(true);
  });
});
