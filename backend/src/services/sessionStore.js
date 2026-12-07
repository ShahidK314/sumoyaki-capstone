import crypto from 'node:crypto';

export function createInMemorySessionStore({ ttlHours = 12, nowFn = () => Date.now() } = {}) {
  const sessions = new Map();
  const ttlMs = Math.max(1, Number(ttlHours) || 12) * 3600 * 1000;

  return {
    async createSession(admin) {
      if (!admin || !admin.id) {
        throw new Error('Data admin tidak valid untuk pembuatan sesi.');
      }
      const now = nowFn();
      if (sessions.size > 100) {
        for (const [sid, entry] of sessions.entries()) {
          if (new Date(entry.expiresAt).getTime() <= now) {
            sessions.delete(sid);
          }
        }
      }
      const sessionId = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(now + ttlMs).toISOString();
      sessions.set(sessionId, {
        admin: {
          id: admin.id,
          name: admin.name,
        },
        expiresAt,
      });
      return { sessionId, expiresAt };
    },

    async getSession(sessionId) {
      if (!sessionId || typeof sessionId !== 'string') {
        return null;
      }
      const entry = sessions.get(sessionId);
      if (!entry) {
        return null;
      }
      if (new Date(entry.expiresAt).getTime() <= nowFn()) {
        sessions.delete(sessionId);
        return null;
      }
      return entry;
    },

    async deleteSession(sessionId) {
      if (!sessionId || typeof sessionId !== 'string') {
        return false;
      }
      return sessions.delete(sessionId);
    },
  };
}
