import { http, HttpResponse, delay } from 'msw';

// In-memory "database" for posts so create/delete persist during a session.
let posts = [
  { id: 1, title: 'Welcome to the dashboard', userId: 1 },
  { id: 2, title: 'Comparing useEffect, React Query and SWR', userId: 1 },
  { id: 3, title: 'MSW makes mocking painless', userId: 1 },
];
let nextId = 4;

const user = {
  id: 1,
  name: 'Sailu Rao',
  email: 'sailu.rao@example.com',
};

// Used by the auto-retry benchmark: /api/posts fails the first two times
// then succeeds, so each implementation's retry behaviour can be observed.
let postsFetchAttempts = 0;

export const handlers = [
  // GET /api/user — simulate realistic network latency (~300ms)
  http.get('/api/user', async () => {
    await delay(300);
    return HttpResponse.json(user);
  }),

  // GET /api/posts — simulate latency, and fail twice before succeeding
  // so the retry/resilience benchmark can be exercised.
  http.get('/api/posts', async () => {
    await delay(300);
    postsFetchAttempts += 1;
    if (postsFetchAttempts <= 2 && process.env.SIMULATE_RETRY_FAILURE) {
      return HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
    return HttpResponse.json(posts);
  }),

  // POST /api/posts — create a new post
  http.post('/api/posts', async ({ request }) => {
    await delay(300);
    const body = await request.json();
    const newPost = { id: nextId++, title: body.title, userId: user.id };
    posts = [...posts, newPost];
    return HttpResponse.json(newPost, { status: 201 });
  }),

  // DELETE /api/posts/:id — delete a post
  http.delete('/api/posts/:id', async ({ params }) => {
    await delay(300);
    const { id } = params;
    posts = posts.filter((p) => String(p.id) !== String(id));
    return HttpResponse.json({ success: true });
  }),
];

// Exported for tests that need to reset/inspect mock state between runs.
export function resetMockData() {
  posts = [
    { id: 1, title: 'Welcome to the dashboard', userId: 1 },
    { id: 2, title: 'Comparing useEffect, React Query and SWR', userId: 1 },
    { id: 3, title: 'MSW makes mocking painless', userId: 1 },
  ];
  nextId = 4;
  postsFetchAttempts = 0;
}
