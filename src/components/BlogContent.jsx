export default function BlogContent({ content = [] }) {
  if (!Array.isArray(content) || content.length === 0) return null;

  return (
    <div className="blog-article__content">
      {content.map((block, idx) => {
        if (typeof block === 'string') {
          return (
            <p key={idx} className="blog-article__paragraph">
              {block}
            </p>
          );
        }

        if (block?.type === 'heading' && block.text) {
          return (
            <h2 key={idx} className="blog-article__subheading">
              {block.text}
            </h2>
          );
        }

        if (block?.text) {
          return (
            <p key={idx} className="blog-article__paragraph">
              {block.text}
            </p>
          );
        }

        return null;
      })}
    </div>
  );
}
