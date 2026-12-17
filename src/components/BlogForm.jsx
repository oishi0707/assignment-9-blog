import { useEffect, useState } from 'react';
import {
  countWords,
  isValidWebUrl,
  MAX_WORDS,
  splitLinesIntoUrls,
} from '../utils/blogUtils.js';

const emptyForm = {
  title: '',
  author: '',
  content: '',
  imageUrlsText: '',
  videoUrlsText: '',
};

function convertBlogToForm(blog) {
  if (!blog) return emptyForm;

  return {
    title: blog.title || '',
    author: blog.author || '',
    content: blog.content || '',
    imageUrlsText: Array.isArray(blog.imageUrls) ? blog.imageUrls.join('\n') : '',
    videoUrlsText: Array.isArray(blog.videoUrls) ? blog.videoUrls.join('\n') : '',
  };
}

export default function BlogForm({
  initialBlog,
  onSubmit,
  onCancel,
  isSaving,
}) {
  const [formData, setFormData] = useState(() => convertBlogToForm(initialBlog));
  const [validationError, setValidationError] = useState('');
  const wordCount = countWords(formData.content);
  const isEditing = Boolean(initialBlog);

  useEffect(() => {
    setFormData(convertBlogToForm(initialBlog));
    setValidationError('');
  }, [initialBlog]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (validationError) setValidationError('');
  }

  function handleFormSubmit(event) {
    event.preventDefault();

    const title = formData.title.trim();
    const author = formData.author.trim();
    const content = formData.content.trim();

    if (!title || !author || !content) {
      setValidationError('Please fill in the title, author name and blog content.');
      return;
    }

    if (countWords(content) > MAX_WORDS) {
      setValidationError(`Your blog content has more than ${MAX_WORDS} words. Please shorten it.`);
      return;
    }

    const imageUrls = splitLinesIntoUrls(formData.imageUrlsText);
    const videoUrls = splitLinesIntoUrls(formData.videoUrlsText);
    const invalidImageUrl = imageUrls.find((url) => !isValidWebUrl(url));
    const invalidVideoUrl = videoUrls.find((url) => !isValidWebUrl(url));

    if (invalidImageUrl) {
      setValidationError(`This image URL is not valid: ${invalidImageUrl}`);
      return;
    }

    if (invalidVideoUrl) {
      setValidationError(`This video URL is not valid: ${invalidVideoUrl}`);
      return;
    }

    onSubmit({
      title,
      author,
      content,
      imageUrls,
      videoUrls,
    });
  }

  return (
    <section className="form-panel" aria-labelledby="form-heading">
      <div className="form-heading-row">
        <div>
          <p className="eyebrow">{isEditing ? 'UPDATE YOUR STORY' : 'SHARE SOMETHING'} </p>
          <h2 id="form-heading">{isEditing ? 'Edit blog post' : 'Create a new blog'}</h2>
          <p className="muted-copy">Write your post, add media links, and publish it to your blog.</p>
        </div>
        <button className="icon-button" type="button" onClick={onCancel} aria-label="Close form">
          ×
        </button>
      </div>

      <form className="blog-form" onSubmit={handleFormSubmit}>
        <div className="form-grid-two">
          <label className="field-group">
            <span>Blog title <span className="required-mark">*</span></span>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Give your blog a title"
              maxLength={120}
              required
            />
          </label>

          <label className="field-group">
            <span>Author name <span className="required-mark">*</span></span>
            <input
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
              placeholder="Your name"
              maxLength={60}
              required
            />
          </label>
        </div>

        <label className="field-group">
          <span className="field-label-row">
            <span>Blog content <span className="required-mark">*</span></span>
            <span className={wordCount > MAX_WORDS ? 'word-count over-limit' : 'word-count'}>
              {wordCount} / {MAX_WORDS} words
            </span>
          </span>
          <textarea
            name="content"
            value={formData.content}
            onChange={handleChange}
            placeholder="Start writing your blog here..."
            rows={8}
            required
          />
          <span className="field-hint">Maximum 1,000 words. The count updates as you type.</span>
        </label>

        <div className="form-grid-two">
          <label className="field-group">
            <span>Image URLs <span className="optional-label">(optional)</span></span>
            <textarea
              name="imageUrlsText"
              value={formData.imageUrlsText}
              onChange={handleChange}
              placeholder={'Paste an image URL\nOne URL per line'}
              rows={3}
            />
            <span className="field-hint">Use publicly accessible image links. Add one URL per line.</span>
          </label>

          <label className="field-group">
            <span>Video URLs <span className="optional-label">(optional)</span></span>
            <textarea
              name="videoUrlsText"
              value={formData.videoUrlsText}
              onChange={handleChange}
              placeholder={'Paste a YouTube or video URL\nOne URL per line'}
              rows={3}
            />
            <span className="field-hint">YouTube links and direct video links (MP4/WebM) are supported.</span>
          </label>
        </div>

        {validationError && <p className="inline-error" role="alert">{validationError}</p>}

        <div className="form-actions">
          <button className="button button-secondary" type="button" onClick={onCancel} disabled={isSaving}>
            Cancel
          </button>
          <button className="button button-primary" type="submit" disabled={isSaving || wordCount > MAX_WORDS}>
            {isSaving ? 'Saving...' : isEditing ? 'Save changes' : 'Publish blog'}
          </button>
        </div>
      </form>
    </section>
  );
}
