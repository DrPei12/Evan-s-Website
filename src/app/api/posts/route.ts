import { getBlogPosts } from '@/lib/blog';

export function GET() {
  return Response.json({ posts: getBlogPosts() });
}
