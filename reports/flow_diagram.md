# Request Lifecycle Flow Diagrams

These diagrams illustrate the dependent query flow (fetch user → then fetch
posts) for each of the three implementations.

## useEffect (manual)

```mermaid
sequenceDiagram
    participant C as Component
    participant E as useEffect
    participant M as MSW

    C->>E: mount
    E->>E: setLoading(true)
    E->>M: GET /api/user
    M-->>E: 200 user data
    E->>M: GET /api/posts
    M-->>E: 200 posts data
    E->>E: setUser, setPosts
    E->>E: setLoading(false)
    E->>C: re-render with data
```

Every step is explicit and imperative. Cleanup/cancellation must be coded by
hand (`AbortController`, `isCancelled` flag).

## React Query

```mermaid
sequenceDiagram
    participant C as Component
    participant Q as React Query Cache
    participant M as MSW

    C->>Q: useQuery(['user'])
    Q->>M: GET /api/user
    M-->>Q: 200 user data
    Q-->>C: user data, isLoading=false

    C->>Q: useQuery(['posts'], enabled=!!user.id)
    Q->>M: GET /api/posts
    M-->>Q: 200 posts data
    Q-->>C: posts data, isLoading=false
```

The `enabled` flag declaratively gates the second query; React Query manages
caching, retries, and background refetching automatically.

## SWR

```mermaid
sequenceDiagram
    participant C as Component
    participant S as SWR Cache
    participant M as MSW

    C->>S: useSWR('/api/user', fetcher)
    S->>M: GET /api/user
    M-->>S: 200 user data
    S-->>C: user data

    C->>S: useSWR(user ? '/api/posts' : null, fetcher)
    Note over S: key is null until user resolves
    S->>M: GET /api/posts
    M-->>S: 200 posts data
    S-->>C: posts data
```

SWR achieves the same dependent-fetch behavior by conditionally passing
`null` as the key until the dependency (`user`) is available.
