import { Badge, Card } from "@/components/ui";
import type { YoutubeResource } from "@/types/subject";

interface YoutubeCardProps {
  resource: YoutubeResource;
}

const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const ALLOWED_THUMBNAIL_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
]);

function parseYoutubeDisplay(href?: string): {
  kind: "video" | "playlist" | "resource";
  videoId: string | null;
} {
  if (!href) {
    return { kind: "resource", videoId: null };
  }

  let parsed: URL;
  try {
    parsed = new URL(href);
  } catch {
    return { kind: "resource", videoId: null };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return { kind: "resource", videoId: null };
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_THUMBNAIL_HOSTS.has(host)) {
    return { kind: "resource", videoId: null };
  }

  if (host === "youtu.be") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length === 1 && YOUTUBE_VIDEO_ID_PATTERN.test(segments[0])) {
      return { kind: "video", videoId: segments[0] };
    }
    return { kind: "resource", videoId: null };
  }

  if (parsed.pathname === "/playlist") {
    return { kind: "playlist", videoId: null };
  }

  if (parsed.pathname === "/watch") {
    const videoId = parsed.searchParams.get("v");
    if (videoId && YOUTUBE_VIDEO_ID_PATTERN.test(videoId)) {
      return { kind: "video", videoId };
    }
    return { kind: "resource", videoId: null };
  }

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (
    segments.length === 2 &&
    (segments[0] === "embed" ||
      segments[0] === "shorts" ||
      segments[0] === "live") &&
    YOUTUBE_VIDEO_ID_PATTERN.test(segments[1])
  ) {
    return { kind: "video", videoId: segments[1] };
  }

  return { kind: "resource", videoId: null };
}

export function YoutubeCard({ resource }: YoutubeCardProps) {
  const { kind, videoId } = parseYoutubeDisplay(resource.href);

  return (
    <Card
      interactive
      className="group relative flex h-full items-start gap-3.5 p-4 sm:gap-4"
    >
      {/* Compact fixed-width 16:9 thumbnail */}
      <div className="relative aspect-video w-[112px] shrink-0 overflow-hidden rounded-lg border border-border bg-surface-subtle sm:w-[168px]">
        {videoId ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt={`Video thumbnail for ${resource.title}`}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-foreground/15"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/90 text-white shadow-xs transition group-hover:bg-primary">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="ml-0.5 h-3.5 w-3.5"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </span>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-accent/60 text-primary">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M22 12s0-4.5-.6-6.4a2.5 2.5 0 0 0-1.8-1.8C17.7 3.2 12 3.2 12 3.2s-5.7 0-7.6.6a2.5 2.5 0 0 0-1.8 1.8C2 7.5 2 12 2 12s0 4.5.6 6.4a2.5 2.5 0 0 0 1.8 1.8c1.9.6 7.6.6 7.6.6s5.7 0 7.6-.6a2.5 2.5 0 0 0 1.8-1.8C22 16.5 22 12 22 12ZM10 15V9l5 3-5 3Z" />
            </svg>
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              {kind === "playlist" ? "Playlist" : "Video"}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="accent">
              {kind === "playlist" ? "Playlist" : "Video"}
            </Badge>
            {resource.unitNumber && (
              <Badge variant="neutral">Unit {resource.unitNumber}</Badge>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-foreground sm:text-base">
            {resource.href ? (
              <a
                href={resource.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch ${resource.title} on YouTube`}
                className="rounded-sm after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary group-hover:text-primary"
              >
                {resource.title}
              </a>
            ) : (
              resource.title
            )}
          </h3>

          {resource.channel && (
            <p className="mt-0.5 truncate text-xs font-medium text-primary">
              {resource.channel}
            </p>
          )}

          {resource.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">
              {resource.description}
            </p>
          )}
        </div>

        <div className="mt-2.5 pt-1 text-xs">
          {resource.href ? (
            <span
              aria-hidden="true"
              className="inline-flex items-center gap-1 font-semibold text-primary group-hover:underline group-hover:underline-offset-4"
            >
              <span>Watch on YouTube</span>
              <span>↗</span>
            </span>
          ) : (
            <span className="font-medium text-muted">Not yet linked</span>
          )}
        </div>
      </div>
    </Card>
  );
}
