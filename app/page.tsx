import { MarketingSite } from '@/components/site/MarketingSite';
import { getContext } from '@/lib/auth';

export default async function HomePage() {
  const { user, isAdmin } = await getContext();
  const accountHref = !user ? '/login' : isAdmin ? '/admin' : '/dashboard';
  return <MarketingSite signedIn={Boolean(user)} accountHref={accountHref} />;
}
