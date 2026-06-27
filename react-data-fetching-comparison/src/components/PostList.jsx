export default function PostList({ posts, onDelete }) {
  if (!posts) return null;
  return (
    <ul className="post-list" data-testid="posts-list">
      {posts.map((post) => (
        <li key={post.id} data-testid={`post-item-${post.id}`}>
          <span>{post.title}</span>
          <button
            type="button"
            data-testid={`delete-post-btn-${post.id}`}
            onClick={() => onDelete(post.id)}
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
