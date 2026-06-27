import useSWR, { mutate as globalMutate } from 'swr';
import { useState } from 'react';
import Dashboard from '../../components/Dashboard';

const fetcher = (url) => fetch(url).then((res) => {
  if (!res.ok) throw new Error(`Failed to fetch ${url}`);
  return res.json();
});

export default function SWRDashboard() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: user, error: userError, isLoading: userLoading } = useSWR('/api/user', fetcher);

  // Dependent query: SWR will not fetch while the key is null.
  const postsKey = user ? '/api/posts' : null;
  const { data: posts, error: postsError, isLoading: postsLoading } = useSWR(postsKey, fetcher);

  const handleCreate = async (title) => {
    setIsSubmitting(true);
    try {
      await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      // SWR has no built-in mutation hook: revalidate the key manually.
      await globalMutate('/api/posts');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    await fetch(`/api/posts/${id}`, { method: 'DELETE' });
    await globalMutate('/api/posts');
  };

  return (
    <Dashboard
      title="SWR Dashboard"
      user={user}
      posts={posts}
      isLoading={userLoading || postsLoading}
      isError={!!userError || !!postsError}
      errorMessage={userError?.message || postsError?.message}
      onCreate={handleCreate}
      onDelete={handleDelete}
      isSubmitting={isSubmitting}
    />
  );
}
