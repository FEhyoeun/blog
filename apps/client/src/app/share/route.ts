import { shareImage } from './image';

export const dynamic = 'force-static';

export function GET() {
  return shareImage();
}
