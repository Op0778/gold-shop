import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { getBlogBySlug } from '../data/blogData';
import BlogContent from '../components/BlogContent';
import '../styles/blog.css';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const post = getBlogBySlug(slug);
  const articleRef = useRef(null);
  const [imgFailed, setImgFailed] = useState(false);

  useLayoutEffect(() => {
    if (!post) return undefined;
    const container = articleRef.current;
    if (!container) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.blog-article__reveal', {
        opacity: 0,
        y: 16,
        duration: 0.72,
        ease: 'power2.out',
        stagger: 0.08,
        clearProps: 'opacity,transform',
      });
    }, container);

    return () => ctx.revert();
  }, [post]);

  if (!post) {
    return (
      <main className="blog-page">
        <div className="blog-container blog-container--narrow">
          <div className="blog-empty blog-not-found" role="status">
            <span className="blog-empty__diamond" aria-hidden="true" />
            <h1 className="blog-not-found__title">Article Not Found</h1>
            <p className="blog-empty__text">
              The blog article you requested could not be found.
            </p>
            <Link to="/blog" className="blog-back-btn">
              <span aria-hidden="true">&larr;</span>
              <span>Back to Blog</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main ref={articleRef} className="blog-page blog-detail-page">
      <div className="blog-container blog-container--narrow">
        <div className="blog-article__top blog-article__reveal">
          <Link to="/blog" className="blog-back-link">
            <span aria-hidden="true">&larr;</span>
            <span>Back to Blog</span>
          </Link>
        </div>

        <article className="blog-article">
          <header className="blog-article__header blog-article__reveal">
            <div className="blog-article__meta">
              {post.category && (
                <span className="blog-article__category">{post.category}</span>
              )}
              {post.category && post.publishedDate && (
                <span className="blog-article__dot" aria-hidden="true">
                  ·
                </span>
              )}
              {post.publishedDate && (
                <time className="blog-article__date">{post.publishedDate}</time>
              )}
            </div>

            <h1 className="blog-article__title">{post.title}</h1>

            <span className="blog-article__rule" aria-hidden="true" />
          </header>

          {post.image && !imgFailed && (
            <figure className="blog-article__figure blog-article__reveal">
              <img
                src={post.image}
                alt={post.title}
                className="blog-article__img"
                onError={() => setImgFailed(true)}
              />
            </figure>
          )}

          <div className="blog-article__reveal">
            <BlogContent content={post.content} />
          </div>

          <footer className="blog-article__footer blog-article__reveal">
            <span className="blog-article__footer-rule" aria-hidden="true" />
            <Link to="/blog" className="blog-back-btn">
              <span aria-hidden="true">&larr;</span>
              <span>Back to Blog</span>
            </Link>
          </footer>
        </article>
      </div>
    </main>
  );
}
