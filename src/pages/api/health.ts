import type { APIRoute } from 'astro';
import { getContactSettings, getDbInfo } from '../../lib/db';

export const GET: APIRoute = async () => {
  try {
    await getContactSettings();
    return Response.json({ ok: true, db: getDbInfo().label });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : 'Database connection failed' },
      { status: 500 },
    );
  }
};
