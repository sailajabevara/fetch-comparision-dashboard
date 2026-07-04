# Screenshots

This directory should contain Network-tab screenshots captured while running
the app locally (`docker-compose up` then open http://localhost:3000),
covering:

1. `deduplication-useeffect.png` / `deduplication-react-query.png` /
   `deduplication-swr.png` — Network tab showing the number of `GET /api/user`
   requests fired when three components request the same data.
2. `retry-useeffect.png` / `retry-react-query.png` / `retry-swr.png` —
   Network tab showing the `/api/posts` request failing twice (500) and
   succeeding on the third attempt (set `SIMULATE_RETRY_FAILURE=1` as an env
   var to force the handler to fail the first two attempts).

Capture these from your own browser session per the Benchmarking Protocol in
the task description, since they must reflect an actual live run rather than
a generated image. The filenames above are the expected naming convention
referenced in `results.json` and the README.
