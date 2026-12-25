import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { BLOG_POSTS } from '../data/blogData';
import BlogGrid from '../components/BlogGrid';
import '../styles/blog.css';

export default function BlogPage() {
  const pageRef = useRef(null);

  useLayoutEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.blog-fade', {
        opacity: 0,
        y: 18,
        duration: 0.75,
        ease: 'power2.out',
        stagger: 0.08,
        clearProps: 'opacity,transform',
      });
    }, page);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={pageRef} className="blog-page">
      <div className="blog-container">
        <header className="blog-header blog-fade">
          <p className="blog-header__label">Journal</p>
          <h1 className="blog-header__title">Blog</h1>
          <div className="blog-header__ornament" aria-hidden="true">
            <span className="blog-header__line" />
            <span className="blog-header__diamond" />
            <span className="blog-header__line" />
          </div>
        </header>

        <section className="blog-listing blog-fade" aria-label="Blog articles">
          <BlogGrid posts={BLOG_POSTS} />
        </section>
      </div>
    </main>
  );
}
