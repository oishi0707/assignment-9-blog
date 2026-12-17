import { countWords, formatDate } from '../utils/blogUtils.js';

export default function BlogCard({ blog, onView, onEdit, onDelete, isDeleting }) {
  const previewText = (blog.content || '').replace(/\s+/g, ' ').trim();
  const imagePreview = Array.isArray(blog.imageUrls) ? blog.imageUrls[0] : null;
  const hasVideo = Array.isArray(blog.videoUrls) && blog.videoUrls.length > 0;

  return (
    <article className="blog-card">
      {imagePreview ? (
        <button className="card-image-button" type="button" onClick={onView} aria-label={`Open ${blog.title}`}>
          <img src={imagePreview} alt="" loading="lazy" />
          <span className="image-overlay-label">Read story ↗</span>
        </button>
      ) : (
        <button className="card-image-placeholder" type="button" onClick={onView} aria-label={`Open ${blog.title}`}>
          <span className="placeholder-mark">✳</span>
          <span>INKDROP JOURNAL</span>
          {hasVideo && <span className="placeholder-video">▶ Video included</span>}
        </button>
      )}

      <div className="blog-card-body">
        <div className="blog-card-meta">
          <span>{formatDate(blog.createdAt)}</span>
          <span className="meta-dot">·</span>
          <span>{countWords(blog.content)} words</span>
        </div>

        <button className="blog-card-title-button" type="button" onClick={onView}>
          <h3>{blog.title}</h3>
        </button>
        <p className="blog-card-preview">
          {previewText.length > 145 ? `${previewText.slice(0, 145).trim()}…` : previewText}
        </p>
        <div className="blog-card-footer">
          <div className="author-chip">
            <span className="author-avatar">{(blog.author || '?').charAt(0).toUpperCase()}</span>
            <span>{blog.author || 'Unknown author'}</span>
          </div>
          <div className="card-actions">
            <button className="text-action" type="button" onClick={onEdit}>Edit</button>
            <button className="text-action danger-action" type="button" onClick={onDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
