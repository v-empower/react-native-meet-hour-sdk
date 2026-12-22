/**
 * @jest-environment node
 *
 * Live smoke test against a real MeetHour account. Skipped unless MEETHOUR_CLIENT_ID,
 * MEETHOUR_CLIENT_SECRET, MEETHOUR_USERNAME and MEETHOUR_PASSWORD are set (environment or an
 * uncommitted .env file). MEETHOUR_BASE_URL is optional.
 */
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

import { MeetHourClient } from '../services/apiServices';

const envFile = join(__dirname, '..', '..', '.env');

if (existsSync(envFile)) {
  readFileSync(envFile, 'utf8')
    .split(/\r?\n/)
    .forEach((line) => {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);

      if (m && process.env[m[1]] === undefined) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    });
}

const {
  MEETHOUR_BASE_URL,
  MEETHOUR_CLIENT_ID,
  MEETHOUR_CLIENT_SECRET,
  MEETHOUR_PASSWORD,
  MEETHOUR_USERNAME,
} = process.env;
const hasCreds = Boolean(
  MEETHOUR_CLIENT_ID &&
    MEETHOUR_CLIENT_SECRET &&
    MEETHOUR_USERNAME &&
    MEETHOUR_PASSWORD
);

(hasCreds ? describe : describe.skip)('live smoke test', () => {
  it('logs in and reads account data', async () => {
    const client = new MeetHourClient({
      baseUrl: MEETHOUR_BASE_URL || undefined,
      clientId: MEETHOUR_CLIENT_ID,
      clientSecret: MEETHOUR_CLIENT_SECRET,
    });

    await client.login({
      password: String(MEETHOUR_PASSWORD),
      username: String(MEETHOUR_USERNAME),
    });
    expect(client.accessToken).toBeTruthy();
    await expect(client.getTimezones()).resolves.toBeTruthy();
    await expect(
      client.upcomingMeetings({ limit: 1, page: 1 })
    ).resolves.toBeTruthy();
  });
});
