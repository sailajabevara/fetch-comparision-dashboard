import { useEffect, useState, useCallback } from 'react';
import Dashboard from '../../components/Dashboard';

export default function UseEffectDashboard() {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchPosts = useCallback(async (signal) => {
    const res = await fetch('/api/posts', { signal });
    if (!res.ok) throw new Error('Failed to fetch posts');
    return res.json();
  }, []);

  // Dependent fetch: load user first, then posts. Manual cleanup prevents
  // setting state on an unmounted component / race conditions.
  useEffect(() => {
    let isCancelled = false;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const userRes = await fetch('/api/user', { signal: controller.signal });
        if (!userRes.ok) throw new Error('Failed to fetch user');
        const userData = await userRes.json();
        if (isCancelled) return;
        setUser(userData);

        const postsData = await fetchPosts(controller.signal);
        if (isCancelled) return;
        setPosts(postsData);
      } catch (err) {
        if (!isCancelled && err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    load();

    return () => {
      isCancelled = true;
      controller.abort();
    };
  }, [fetchPosts]);

  const refetchPosts = useCallback(async () => {
    try {
      const postsData = await fetchPosts();
      setPosts(postsData);
    } catch (err) {
      setError(err.message);
    }
  }, [fetchPosts]);

  const handleCreate = async (title) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error('Failed to create post');
      // No optimistic update available here: manually refetch the full list.
      await refetchPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete post');
      await refetchPosts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Dashboard
      title="useEffect Dashboard"
      user={user}
      posts={posts}
      isLoading={loading}
      isError={!!error}
      errorMessage={error}
      onCreate={handleCreate}
      onDelete={handleDelete}
      isSubmitting={isSubmitting}
    />
  );
}
