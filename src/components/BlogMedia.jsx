function getYouTubeEmbedUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v') || '';
      } else if (/^\/(embed|shorts)\//.test(url.pathname)) {
        videoId = url.pathname.split('/')[2] || '';
      }
    }

    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export default function BlogMedia({ images = [], videos = [], title = 'Blog' }) {
  const hasImages = Array.isArray(images) && images.length > 0;
  const hasVideos = Array.isArray(videos) && videos.length > 0;

  if (!hasImages && !hasVideos) return null;

  return (
    <div className="blog-media">
      {hasImages && (
        <div className="image-gallery">
          {images.map((imageUrl, index) => (
            <img
              key={`${imageUrl}-${index}`}
              src={imageUrl}
              alt={`${title} — image ${index + 1}`}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.alt = 'Image could not be loaded';
                event.currentTarget.classList.add('media-load-error');
              }}
            />
          ))}
        </div>
      )}

      {hasVideos && (
        <div className="video-gallery">
          {videos.map((videoUrl, index) => {
            const embedUrl = getYouTubeEmbedUrl(videoUrl);

            return (
              <div className="video-frame" key={`${videoUrl}-${index}`}>
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title={`${title} — video ${index + 1}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                ) : (
                  <video controls preload="metadata">
                    <source src={videoUrl} />
                    Your browser does not support the video element.
                  </video>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
