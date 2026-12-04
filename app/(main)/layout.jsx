'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '#/lib/authToken';

// Everything under (main) needs a signed-in admin. The token lives in sessionStorage, so it can
// only be checked in the browser; render nothing until that check passes.
export default function MainLayout({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (getToken()) setReady(true);
    else router.replace('/login');
  }, [router]);

  return ready ? children : null;
}
