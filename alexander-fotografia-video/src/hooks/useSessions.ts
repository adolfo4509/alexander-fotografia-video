'use client';

import { useEffect, useState } from 'react';
import { createSession, getSessions, Session } from '@/services/sessions';

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const data = await getSessions();
      setSessions(data);
      setLoading(false);
    })();
  }, []);

  const addSession = async (clientName: string, date: string) => {
    await createSession({ clientName, date });
    const data = await getSessions();
    setSessions(data);
  };

  const refreshSessions = async () => {
    const data = await getSessions();
    setSessions(data);
  };

  return { sessions, loading, addSession, refreshSessions };
}
