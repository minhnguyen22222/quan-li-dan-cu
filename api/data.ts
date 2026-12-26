import { neon } from '@neondatabase/serverless';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { SharedDataPayload } from '../src/utils/sharedData.ts';

const DEFAULT_LEADER_PIN = '2102';
const sql = neon(process.env.POSTGRES_URL || '');

const isSharedDataPayload = (value: unknown): value is SharedDataPayload => {
  if (!value || typeof value !== 'object') return false;

  const data = value as Record<string, unknown>;
  return (
    Array.isArray(data.households) &&
    Array.isArray(data.residents) &&
    Array.isArray(data.changes) &&
    Array.isArray(data.transactions) &&
    Array.isArray(data.announcements) &&
    Array.isArray(data.citizenAccounts) &&
    !!data.villageConfig &&
    typeof data.villageConfig === 'object'
  );
};

const setCorsHeaders = (request: VercelRequest, response: VercelResponse) => {
  const origin = request.headers.origin;
  const allowedOrigins = [
    'https://xom-so-public.vercel.app',
    'http://localhost:3000',
    process.env.PUBLIC_APP_ORIGIN
  ].filter((value): value is string => Boolean(value));

  if (origin && allowedOrigins.includes(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
  }

  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
};

export default async function handler(request: VercelRequest, response: VercelResponse) {
  setCorsHeaders(request, response);

  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS xomso_shared_data (
        id TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    if (request.method === 'GET') {
      const rows = await sql`
        SELECT payload
        FROM xomso_shared_data
        WHERE id = 'main'
        LIMIT 1
      `;
      const payload = rows[0]?.payload;

      if (!isSharedDataPayload(payload)) {
        response.status(404).json({ error: 'Chưa có dữ liệu chung.' });
        return;
      }

      response.status(200).json(payload);
      return;
    }

    if (request.method === 'POST') {
      const body = request.body as unknown;
      if (!body || typeof body !== 'object') {
        response.status(400).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
        return;
      }

      const value = body as Record<string, unknown>;
      const leaderPin = value.leaderPin;
      const data = value.data;
      const expectedPin = process.env.LEADER_PIN || DEFAULT_LEADER_PIN;

      if (typeof leaderPin !== 'string' || leaderPin !== expectedPin) {
        response.status(401).json({ error: 'Mã PIN Trưởng xóm không đúng.' });
        return;
      }

      if (!isSharedDataPayload(data)) {
        response.status(400).json({ error: 'Dữ liệu chung không hợp lệ.' });
        return;
      }

      await sql`
        INSERT INTO xomso_shared_data (id, payload)
        VALUES ('main', ${JSON.stringify(data)}::jsonb)
        ON CONFLICT (id)
        DO UPDATE SET
          payload = EXCLUDED.payload,
          updated_at = NOW()
      `;

      response.status(200).json({ success: true });
      return;
    }

    response.setHeader('Allow', 'GET, POST, OPTIONS');
    response.status(405).json({ error: 'Phương thức không được hỗ trợ.' });
  } catch (error) {
    console.error('Shared data API error:', error);
    response.status(500).json({ error: 'Không thể xử lý dữ liệu chung.' });
  }
}
