import { useEffect, useMemo, useState } from 'react';
import { createBlog, deleteBlog, fetchBlogs, updateBlog } from './api/blogApi.js';
import BlogCard from './components/BlogCard.jsx';
import BlogDetails from './components/BlogDetails.jsx';
import BlogForm from './components/BlogForm.jsx';
import { getErrorMessage } from './utils/blogUtils.js';

export default function App() {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingBlogId, setDeletingBlogId] = useState(null);

  async function loadBlogs() {
    setIsLoading(true);
    setLoadError('');

    try {
      const data = await fetchBlogs();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(getErrorMessage(error, 'Unable to load blogs. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return blogs;

    return blogs.filter((blog) => {
      const searchableText = [blog.title, blog.author, blog.content]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return searchableText.includes(keyword);
    });
  }, [blogs, searchTerm]);

  function openCreateForm() {
    setEditingBlog(null);
    setActionError('');
    setIsFormOpen(true);
    setSelectedBlog(null);
  }

  function openEditForm(blog) {
    setEditingBlog(blog);
    setActionError('');
    setIsFormOpen(true);
    setSelectedBlog(null);
  }

  function closeForm() {
    if (isSaving) return;
    setIsFormOpen(false);
    setEditingBlog(null);
  }

  async function handleSaveBlog(formValues) {
    setIsSaving(true);
    setActionError('');

    try {
      const now = new Date().toISOString();

      if (editingBlog) {
        const updatedBlog = await updateBlog(editingBlog.id, {
          ...editingBlog,
          ...formValues,
          updatedAt: now,
        });
        setBlogs((currentBlogs) =>
          currentBlogs.map((blog) => (String(blog.id) === String(updatedBlog.id) ? updatedBlog : blog)),
        );
      } else {
        const newBlog = await createBlog({
          ...formValues,
          createdAt: now,
          updatedAt: now,
        });
        setBlogs((currentBlogs) => [newBlog, ...currentBlogs]);
      }

      setIsFormOpen(false);
      setEditingBlog(null);
    } catch (error) {
      setActionError(getErrorMessage(error, 'Unable to save this blog. Please try again.'));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteBlog(blog) {
    const confirmed = window.confirm(`Are you sure you want to delete "${blog.title}"?`);
    if (!confirmed) return;

    setDeletingBlogId(blog.id);
    setActionError('');

    try {
      await deleteBlog(blog.id);
      setBlogs((currentBlogs) => currentBlogs.filter((item) => String(item.id) !== String(blog.id)));
      setSelectedBlog((current) => (current && String(current.id) === String(blog.id) ? null : current));
    } catch (error) {
      setActionError(getErrorMessage(error, 'Unable to delete this blog. Please try again.'));
    } finally {
      setDeletingBlogId(null);
    }
  }

  const showingFilteredEmptyState = !isLoading && !loadError && blogs.length > 0 && filteredBlogs.length === 0;
  const showingAllEmptyState = !isLoading && !loadError && blogs.length === 0;

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Inkdrop home">
          <span className="brand-symbol">i.</span>
          <span>inkdrop<span className="brand-period">.</span></span>
        </a>
        <div className="header-right">
          <span className="header-caption">YOUR PERSONAL BLOG STUDIO</span>
          <span className="header-status"><span className="status-dot" /> LOCAL JOURNAL</span>
        </div>
      </header>

      <main id="top" className="main-container">
        <section className="hero-section">
          <div className="hero-copy">
            <p className="eyebrow">A SPACE FOR YOUR IDEAS</p>
            <h1>Stories worth<br /><em>sharing.</em></h1>
            <p className="hero-description">
              A little corner of the internet to write, collect and share what matters to you.
            </p>
          </div>
          <div className="hero-illustration" aria-hidden="true">
            <div className="paper-sheet paper-sheet-back" />
            <div className="paper-sheet paper-sheet-front">
              <span className="paper-kicker">NOTES FROM THE MIND</span>
              <span className="paper-line paper-line-long" />
              <span className="paper-line" />
              <span className="paper-line paper-line-short" />
              <span className="paper-scribble">✳</span>
            </div>
            <span className="hero-spark hero-spark-one">✳</span>
            <span className="hero-spark hero-spark-two">✦</span>
          </div>
        </section>

        <section className="workspace-section" aria-label="Blog management">
          <div className="section-heading-row">
            <div>
              <p className="eyebrow">THE COLLECTION</p>
              <h2>Your journal <span className="count-pill">{blogs.length}</span></h2>
            </div>
            <button className="button button-primary new-blog-button" type="button" onClick={openCreateForm}>
              <span className="plus-symbol">＋</span> New blog
            </button>
          </div>

          <div className="toolbar">
            <label className="search-box">
              <span className="search-icon" aria-hidden="true">⌕</span>
              <input
                type="search"
                placeholder="Search by title, author or keyword..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search blogs by title, author or keyword"
              />
              {searchTerm && (
                <button className="clear-search" type="button" onClick={() => setSearchTerm('')} aria-label="Clear search">×</button>
              )}
            </label>
            <span className="results-label">
              {searchTerm.trim() ? `${filteredBlogs.length} result${filteredBlogs.length === 1 ? '' : 's'}` : 'LATEST STORIES'}
            </span>
          </div>

          {actionError && (
            <div className="alert alert-error" role="alert">
              <span>{actionError}</span>
              <button type="button" onClick={() => setActionError('')} aria-label="Dismiss error">×</button>
            </div>
          )}

          {isFormOpen && (
            <BlogForm
              key={editingBlog ? `edit-${editingBlog.id}` : 'create-blog'}
              initialBlog={editingBlog}
              onSubmit={handleSaveBlog}
              onCancel={closeForm}
              isSaving={isSaving}
            />
          )}

          {isLoading ? (
            <div className="loading-state" role="status" aria-live="polite">
              <span className="loading-spinner" />
              <p>Gathering your stories...</p>
            </div>
          ) : loadError ? (
            <div className="state-panel error-state">
              <span className="state-icon">!</span>
              <h3>We couldn't load your blogs</h3>
              <p>{loadError}</p>
              <button className="button button-secondary" type="button" onClick={loadBlogs}>Try again</button>
            </div>
          ) : showingAllEmptyState ? (
            <div className="state-panel empty-state">
              <span className="state-icon">✳</span>
              <h3>Your journal is waiting for its first story.</h3>
              <p>Start writing your first blog post. It will appear here once published.</p>
              <button className="button button-primary" type="button" onClick={openCreateForm}>Create your first blog</button>
            </div>
          ) : showingFilteredEmptyState ? (
            <div className="state-panel empty-state search-empty-state">
              <span className="state-icon">⌕</span>
              <h3>No matching stories found</h3>
              <p>Try another keyword or clear your search to see all blogs.</p>
              <button className="button button-secondary" type="button" onClick={() => setSearchTerm('')}>Clear search</button>
            </div>
          ) : (
            <div className="blog-grid">
              {filteredBlogs.map((blog) => (
                <BlogCard
                  key={blog.id}
                  blog={blog}
                  onView={() => setSelectedBlog(blog)}
                  onEdit={() => openEditForm(blog)}
                  onDelete={() => handleDeleteBlog(blog)}
                  isDeleting={String(deletingBlogId) === String(blog.id)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <span>inkdrop<span className="brand-period">.</span></span>
        <span>Made for thoughts that deserve a place.</span>
        <span>REACT · AXIOS · JSON SERVER</span>
      </footer>

      {selectedBlog && (
        <BlogDetails
          blog={selectedBlog}
          onClose={() => setSelectedBlog(null)}
          onEdit={() => openEditForm(selectedBlog)}
          onDelete={() => handleDeleteBlog(selectedBlog)}
          isDeleting={String(deletingBlogId) === String(selectedBlog.id)}
        />
      )}
    </div>
  );
}
