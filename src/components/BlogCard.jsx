import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function BlogCard({ post }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article className="blog-card">
      <Link
        to={`/blog/${post.slug}`}
        className="blog-card__media"
        tabIndex={-1}
        aria-hidden="true"
      >
        {post.image && !imgFailed ? (
          <img
            src={post.image}
            alt=""
            loading="lazy"
            decoding="async"
            className="blog-card__img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="blog-card__placeholder">
            <span className="blog-card__placeholder-mark" aria-hidden="true" />
          </div>
        )}
      </Link>

      <div className="blog-card__body">
        <div className="blog-card__meta">
          {post.category && <span className="blog-card__category">{post.category}</span>}
          {post.publishedDate && (
            <time className="blog-card__date">{post.publishedDate}</time>
          )}
        </div>

        <h2 className="blog-card__title">
          <Link to={`/blog/${post.slug}`} className="blog-card__title-link">
            {post.title}
          </Link>
        </h2>

        {post.excerpt && <p className="blog-card__excerpt">{post.excerpt}</p>}

        <Link
          to={`/blog/${post.slug}`}
          className="blog-card__read-more"
          aria-label={`Read more: ${post.title}`}
        >
          <span>Read More</span>
          <span className="blog-card__arrow" aria-hidden="true">
            &rarr;
          </span>
        </Link>
      </div>
    </article>
  );
}
