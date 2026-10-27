'use client';
import { useObservable } from 'dexie-react-hooks';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { db } from '@/lib/db';

// Only rendered when NEXT_PUBLIC_DEXIE_CLOUD_URL is set.
export function SyncCard() {
  const user = useObservable(db.cloud.currentUser);
  const email = user?.isLoggedIn ? user.email : null;
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>Sync</CardTitle>
        <CardDescription>{email ? `Signed in as ${email}` : 'Sign in to keep your data in sync across devices.'}</CardDescription>
      </CardHeader>
      <CardContent>
        {email
          ? <Button variant="outline" onClick={() => db.cloud.logout()}>Sign out</Button>
          : <Button variant="outline" onClick={() => db.cloud.login()}>Sign in to sync</Button>}
      </CardContent>
    </Card>
  );
}
