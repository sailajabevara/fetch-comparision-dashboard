import UserProfile from './UserProfile';
import PostList from './PostList';
import CreatePostForm from './CreatePostForm';

export default function Dashboard({
  title,
  user,
  posts,
  isLoading,
  isError,
  errorMessage,
  onCreate,
  onDelete,
  isSubmitting,
}) {
  return (
    <div className="dashboard">
      <h1>{title}</h1>

      {isLoading && <p data-testid="loading-indicator">Loading...</p>}

      {isError && (
        <p data-testid="error-message">
          {errorMessage || 'Something went wrong while fetching data.'}
        </p>
      )}

      {!isLoading && !isError && (
        <>
          <UserProfile user={user} />
          <CreatePostForm onCreate={onCreate} isSubmitting={isSubmitting} />
          <PostList posts={posts} onDelete={onDelete} />
        </>
      )}
    </div>
  );
}
