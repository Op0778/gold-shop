import BlogCard from './BlogCard';

export default function BlogGrid({ posts = [] }) {
  if (!Array.isArray(posts) || posts.length === 0) {
    return (
      <div className="blog-empty" role="status">
        <span className="blog-empty__diamond" aria-hidden="true" />
        <p className="blog-empty__text">No articles are available yet.</p>
      </div>
    );
  }

  return (
    <div className="blog-grid">
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} />
      ))}
    </div>
  );
}
