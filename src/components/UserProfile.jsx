export default function UserProfile({ user }) {
  if (!user) return null;
  return (
    <div className="user-profile">
      <h2 data-testid="user-name">{user.name}</h2>
      <p data-testid="user-email">{user.email}</p>
    </div>
  );
}
