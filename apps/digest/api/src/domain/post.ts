export type Post = {
  url: string;
  title: string;
  summary: string | null;
  publishedAt: Date | null;
};

/** The newest posts first, each once, and those without a date last. */
export const newest = (posts: Post[], limit: number) =>
  [...new Map(posts.map((post) => [post.url, post])).values()]
    .toSorted((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
    .slice(0, limit);
