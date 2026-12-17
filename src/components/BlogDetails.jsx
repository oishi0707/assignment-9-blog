import BlogMedia from './BlogMedia.jsx';
import { countWords, formatDate } from '../utils/blogUtils.js';

export default function BlogDetails({ blog, onClose, onEdit, onDelete, isDeleting }) {
  if (!blog) return null;

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <section
        className="details-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="details-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="details-toolbar">
          <span className="eyebrow">BLOG READER</span>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close blog">×</button>
        </div>

        <div className="details-content">
          <div className="details-meta">
            <span>{formatDate(blog.createdAt)}</span>
            <span>·</span>
            <span>{countWords(blog.content)} words</span>
          </div>
          <h2 id="details-title">{blog.title}</h2>
          <p className="details-author">Written by <strong>{blog.author}</strong></p>

          <BlogMedia images={blog.imageUrls || []} videos={blog.videoUrls || []} title={blog.title} />

          <div className="full-blog-content">
            {(blog.content || '').split(/\n\s*\n/).map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="details-footer">
          <button className="button button-secondary" type="button" onClick={onClose}>Close</button>
          <div className="details-actions">
            <button className="button button-secondary" type="button" onClick={onEdit}>Edit blog</button>
            <button className="button button-danger" type="button" onClick={onDelete} disabled={isDeleting}>
              {isDeleting ? 'Deleting…' : 'Delete blog'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
