import { useState } from 'react';

export default function CreatePostForm({ onCreate, isSubmitting }) {
  const [title, setTitle] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) return;
    onCreate(title.trim());
    setTitle('');
  };

  return (
    <div className="create-post-form">
      <input
        type="text"
        data-testid="create-post-input"
        placeholder="New post title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <button
        type="button"
        data-testid="create-post-btn"
        onClick={handleSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Creating...' : 'Create Post'}
      </button>
    </div>
  );
}
