# Migration Guide: useEffect → React Query

This guide walks a developer currently fetching data with `useEffect` + `fetch`
through migrating to TanStack Query (React Query), step by step, highlighting
the benefit gained at each stage.

## Step 1: Remove manual loading/error state

**Before:**
```jsx
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  fetch('/api/user')
    .then(r => r.json())
    .then(setData)
    .catch(e => setError(e.message))
    .finally(() => setLoading(false));
}, []);
```

**After:**
```jsx
const { data, isLoading, error } = useQuery({
  queryKey: ['user'],
  queryFn: () => fetch('/api/user').then(r => r.json()),
});
```

**Benefit:** All three pieces of state (`data`, `loading`, `error`) and the
fetch lifecycle are handled internally. No `useState` triplets to keep in
sync, no risk of forgetting to reset `loading` in a `finally` block.

## Step 2: Remove manual cleanup / race-condition guards

The `useEffect` version needs an `AbortController` and an `isCancelled` flag
to avoid setting state after unmount or after a newer request has started.
React Query cancels and de-duplicates requests internally based on the
`queryKey`, so this boilerplate disappears entirely.

**Benefit:** Eliminates an entire class of memory-leak and race-condition
bugs without writing any extra code.

## Step 3: Add caching for free

By default, React Query caches results per `queryKey`. Multiple components
that call `useQuery({ queryKey: ['user'] })` share the same cache entry and
trigger only one network request, whereas the `useEffect` version would
issue one request per mounted component.

**Benefit:** Automatic request de-duplication and instant re-renders from
cache on remount, with zero extra implementation.

## Step 4: Convert dependent fetches to dependent queries

**Before:** nested `.then()` / sequential `await` calls inside one `useEffect`.

**After:**
```jsx
const userQuery = useQuery({ queryKey: ['user'], queryFn: fetchUser });
const postsQuery = useQuery({
  queryKey: ['posts'],
  queryFn: fetchPosts,
  enabled: !!userQuery.data?.id,
});
```

**Benefit:** The dependency between the two requests becomes declarative
(the `enabled` flag) instead of being expressed as imperative control flow.

## Step 5: Replace manual refetch-after-mutation with `useMutation` + cache invalidation

**Before:** after a successful `POST`, manually call the same fetch function
used in `useEffect` again to refresh the list.

**After:**
```jsx
const createMutation = useMutation({
  mutationFn: createPost,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
});
```

**Benefit:** Cache invalidation is one line, and React Query handles
re-fetching, retrying, and loading state for the mutation itself
(`createMutation.isPending`).

## Step 6: Add optimistic updates

**After:**
```jsx
const createMutation = useMutation({
  mutationFn: createPost,
  onMutate: async (title) => {
    await queryClient.cancelQueries({ queryKey: ['posts'] });
    const previousPosts = queryClient.getQueryData(['posts']);
    queryClient.setQueryData(['posts'], (old = []) => [...old, { id: 'temp', title }]);
    return { previousPosts };
  },
  onError: (_err, _vars, context) => {
    queryClient.setQueryData(['posts'], context.previousPosts);
  },
});
```

**Benefit:** The UI updates instantly, before the network round-trip
completes, with an automatic rollback path on failure. Replicating this
correctly by hand in the `useEffect` version would require manually
snapshotting and restoring state — error-prone and verbose.

## Summary of gains

| Concern | useEffect | React Query |
|---|---|---|
| Loading/error state | Manual `useState` | Built-in |
| Cleanup / race conditions | Manual `AbortController` + flag | Automatic |
| Caching / de-duplication | None (custom code needed) | Built-in |
| Dependent fetches | Imperative `await` chaining | Declarative `enabled` flag |
| Refetch after mutation | Manual refetch call | `invalidateQueries` |
| Optimistic updates | Hand-rolled snapshot/rollback | `onMutate` / `onError` lifecycle |
| Refetch on window focus | None (custom code needed) | Built-in |
