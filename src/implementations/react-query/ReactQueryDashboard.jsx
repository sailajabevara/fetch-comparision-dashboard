import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Dashboard from '../../components/Dashboard';

async function fetchUser() {
  const res = await fetch('/api/user');
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

async function fetchPosts() {
  const res = await fetch('/api/posts');
  if (!res.ok) throw new Error('Failed to fetch posts');
  return res.json();
}

async function createPost(title) {
  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) throw new Error('Failed to create post');
  return res.json();
}

async function deletePost(id) {
  const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete post');
  return res.json();
}

export default function ReactQueryDashboard() {
  const queryClient = useQueryClient();

  const userQuery = useQuery({
    queryKey: ['user'],
    queryFn: fetchUser,
    staleTime: 1000 * 30, // 30s, per task guidance
  });

  // Dependent query: only runs once the user id is available.
  const postsQuery = useQuery({
    queryKey: ['posts'],
    queryFn: fetchPosts,
    enabled: !!userQuery.data?.id,
    staleTime: 1000 * 30,
    retry: 2, // up to 3 attempts total, matches results.json schema
  });

  const createMutation = useMutation({
    mutationFn: createPost,
    onMutate: async (title) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] });
      const previousPosts = queryClient.getQueryData(['posts']);
      const optimisticPost = { id: `temp-${Date.now()}`, title, userId: userQuery.data?.id };
      queryClient.setQueryData(['posts'], (old = []) => [...old, optimisticPost]);
      return { previousPosts };
    },
    onError: (_err, _title, context) => {
      // Roll back to the previous cache state if the mutation fails.
      if (context?.previousPosts) {
        queryClient.setQueryData(['posts'], context.previousPosts);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const isLoading = userQuery.isLoading || (userQuery.data && postsQuery.isLoading);
  const isError = userQuery.isError || postsQuery.isError;
  const errorMessage = userQuery.error?.message || postsQuery.error?.message;

  return (
    <Dashboard
      title="React Query Dashboard"
      user={userQuery.data}
      posts={postsQuery.data}
      isLoading={isLoading}
      isError={isError}
      errorMessage={errorMessage}
      onCreate={(title) => createMutation.mutate(title)}
      onDelete={(id) => deleteMutation.mutate(id)}
      isSubmitting={createMutation.isPending}
    />
  );
}
