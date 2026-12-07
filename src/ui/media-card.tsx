import type { ComponentProps } from 'react';

export function youtubeThumbnail(id: string) {
  return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
}

export function youtubeWatchUrl(id: string) {
  return 'https://www.youtube.com/watch?v=' + id;
}

export function youtubeEmbedUrl(id: string) {
  return 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
}

export function MediaGrid({
  columns = 2,
  children,
  ...props
}: ComponentProps<'div'> & { columns?: 2 | 4 }) {
  return (
    <div {...props} className="media-grid" data-columns={columns}>
      {children}
    </div>
  );
}

export function CoverImage({
  alt = '',
  loading = 'lazy',
  ...props
}: ComponentProps<'img'>) {
  return <img {...props} alt={alt} loading={loading} decoding="async" />;
}

export function VideoCover({
  id,
  width = 480,
  height = 360,
  ...props
}: Omit<ComponentProps<'img'>, 'id' | 'src'> & { id: string }) {
  return (
    <CoverImage
      {...props}
      width={width}
      height={height}
      src={youtubeThumbnail(id)}
    />
  );
}

export function MediaCard({
  image,
  priority = false,
  title,
  description,
  ...button
}: Omit<ComponentProps<'button'>, 'title' | 'children'> & {
  image?: string;
  priority?: boolean;
  title: string;
  description: string;
}) {
  return (
    <button {...button} type="button" className="media-card">
      <span className="media-card-cover">
        {image && (
          <CoverImage
            src={image}
            width={896}
            height={504}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
          />
        )}
      </span>
      <span className="media-card-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
    </button>
  );
}
