import { PublicShell } from '@/components/site/PublicShell';
import { Landing } from '@/components/site/Landing';

// Content comes from the database (published version), so render per request.
export const dynamic = 'force-dynamic';

export default function HomePage() {
  return <PublicShell onLanding>{(data) => <Landing data={data} />}</PublicShell>;
}
