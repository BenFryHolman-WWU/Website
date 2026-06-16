import { useState, useEffect } from 'react';
import './Blog.css';

function formatDate(iso) {
  const [year, month, day] = iso.split('-');
  const d = new Date(Number(year), Number(month) - 1, Number(day));
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function ChevronDown() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function PostCard({ post }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="blog-post-card">
      <div className="blog-post-header">
        <h2>{post.title}</h2>
        <div className="blog-post-meta">
          <span>{formatDate(post.date)}</span>
          {post.readTime && <span>{post.readTime}</span>}
          {post.tags?.map(tag => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>
      </div>

      <div className="blog-post-abstract">
        <p>{post.excerpt}</p>
      </div>

      {post.body && (
        <div className="blog-post-footer">
          <button
            className="blog-details-btn"
            onClick={() => setOpen(o => !o)}
          >
            {open ? 'Show less' : 'Read more'}
            <span className={`blog-chevron${open ? ' blog-chevron-open' : ''}`}>
              <ChevronDown />
            </span>
          </button>

          {open && (
            <div className="blog-post-body">
              {post.body.split(/\n\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('/posts.json')
      .then(r => r.json())
      .then(loaded => {
        loaded.sort((a, b) => b.date.localeCompare(a.date));
        setPosts(loaded);
      });
  }, []);

  return (
    <main className="page">
      <h1 className="page-title">Blog</h1>
      <p className="page-subtitle">Sports, software, and whatever else is on my mind.</p>

      {posts.length === 0 ? (
        <div className="blog-empty">No posts yet.</div>
      ) : (
        <div className="blog-list">
          {posts.map((post) => (
            <PostCard key={post.title} post={post} />
          ))}
        </div>
      )}
    </main>
  );
}
