/**
 * @jest-environment node
 */
import ApiServices, { MeetHourClient } from '../services/apiServices';
import {
  MeetHourApiError,
  MeetHourNetworkError,
  MeetHourValidationError,
} from '../services/errors';

import { fakeTransport } from '../test-helpers/fakeTransport';

const ok = (data: object = { success: true }) => ({ data, status: 200 });

describe('MeetHourClient', () => {
  it('TC01 builds versioned URLs with Bearer token and JSON headers', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 'tok', transport });

    await client.viewMeeting({ meeting_id: 'abc' });

    const [req] = transport.calls;

    expect(req.method).toBe('POST');
    expect(req.url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/viewmeeting'
    );
    expect(req.headers.Authorization).toBe('Bearer tok');
    expect(req.headers.Accept).toBe('application/json');
    expect(req.headers['Content-Type']).toBe('application/json');
    expect(req.headers['User-Agent']).toBe('meethour-react-native-sdk/3.1.0');
    expect(req.body).toEqual({ meeting_id: 'abc' });
    expect(req.timeout).toBe(30000);
  });

  it('TC02 honours baseUrl, apiVersion and timeout per instance', async () => {
    const t1 = fakeTransport(ok());
    const t2 = fakeTransport(ok());

    await new MeetHourClient({
      apiVersion: 'v1.3',
      baseUrl: 'https://staging.example.test/',
      timeout: 5000,
      transport: t1,
    }).personalRoom();
    await new MeetHourClient({ transport: t2 }).personalRoom();

    expect(t1.calls[0].url).toBe(
      'https://staging.example.test/api/v1.3/meeting/personalroom'
    );
    expect(t1.calls[0].timeout).toBe(5000);
    expect(t2.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/personalroom'
    );
  });

  it('TC03 uses unversioned paths for oauth/token and api/v1.3', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.meetingAnalyticsV13({ meeting_id: 'm1' });
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.3/customer/meeting_analytics'
    );
  });

  it('TC04 login fills client credentials and grant type, and stores tokens', async () => {
    const transport = fakeTransport(
      ok({ access_token: 'AT', refresh_token: 'RT', token_type: 'Bearer' })
    );
    const client = new MeetHourClient({
      clientId: 'cid',
      clientSecret: 'secret',
      transport,
    });

    await client.login({ password: 'p', username: 'u@example.test' });

    expect(transport.calls[0].url).toBe('https://api.meethour.io/oauth/token');
    expect(transport.calls[0].headers.Authorization).toBeUndefined();
    expect(transport.calls[0].body).toEqual({
      client_id: 'cid',
      client_secret: 'secret',
      grant_type: 'password',
      password: 'p',
      username: 'u@example.test',
    });
    expect(client.accessToken).toBe('AT');
    expect(client.currentRefreshToken).toBe('RT');
  });

  it('TC05 refreshToken posts grant_type refresh_token with the stored refresh token', async () => {
    const transport = fakeTransport(
      ok({ access_token: 'AT2', refresh_token: 'RT2' })
    );
    const client = new MeetHourClient({
      clientId: 'cid',
      clientSecret: 's',
      refreshToken: 'RT1',
      transport,
    });

    await client.refreshToken();
    expect(transport.calls[0].body).toEqual({
      client_id: 'cid',
      client_secret: 's',
      grant_type: 'refresh_token',
      refresh_token: 'RT1',
    });
    expect(client.accessToken).toBe('AT2');
  });

  it('TC06 forgotPassword posts to /api/v1.2/forgotpassword', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({
      clientId: 'cid',
      clientSecret: 's',
      transport,
    });

    await client.auth.forgotPassword({ email: 'a@example.test' });
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/forgotpassword'
    );
    expect(transport.calls[0].body).toEqual({
      client_id: 'cid',
      client_secret: 's',
      email: 'a@example.test',
    });
  });

  it('TC07 completedMeetings uses meeting/completedmeetings', async () => {
    const transport = fakeTransport(ok());

    await new MeetHourClient({ accessToken: 't', transport }).completedMeetings(
      { limit: 10, page: 1 }
    );
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/completedmeetings'
    );
  });

  it('TC08 rejects missing required fields before sending', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await expect(
      client.scheduleMeeting({ meeting_name: 'x' } as any)
    ).rejects.toMatchObject({
      code: 'validation_error',
      name: 'MeetHourValidationError',
      status: 0,
    });
    try {
      await client.addContact({ email: '' } as any);
    } catch (e) {
      expect(e).toBeInstanceOf(MeetHourValidationError);
      expect(e).toBeInstanceOf(MeetHourApiError);
      expect((e as MeetHourValidationError).missing).toEqual([
        'email',
        'firstname',
      ]);
    }
    expect(transport.calls.length).toBe(0);
  });

  it('TC09 passes unknown extra keys through', async () => {
    const transport = fakeTransport(ok());

    await new MeetHourClient({ accessToken: 't', transport }).viewMeeting({
      meeting_id: 'm',
      brand_new: 1,
    });
    expect(transport.calls[0].body).toEqual({ brand_new: 1, meeting_id: 'm' });
  });

  it('TC10 throws MeetHourApiError on HTTP >= 400 with status, code, message, errors, body', async () => {
    const body = {
      code: 422,
      errors: { email: ['taken'] },
      message: 'Invalid',
      success: false,
    };
    const client = new MeetHourClient({
      accessToken: 't',
      transport: fakeTransport({ data: body, status: 422 }),
    });

    await expect(
      client.addContact({ email: 'a@b.c', firstname: 'A' })
    ).rejects.toMatchObject({
      body,
      code: 422,
      errors: { email: ['taken'] },
      message: 'Invalid',
      name: 'MeetHourApiError',
      status: 422,
    });
  });

  it('TC11 throws on HTTP 200 with success: false', async () => {
    const client = new MeetHourClient({
      accessToken: 't',
      transport: fakeTransport(
        ok({ message: 'Meeting not found', success: false })
      ),
    });

    await expect(
      client.viewMeeting({ meeting_id: 'x' })
    ).rejects.toBeInstanceOf(MeetHourApiError);
    await expect(client.viewMeeting({ meeting_id: 'x' })).rejects.toMatchObject(
      { message: 'Meeting not found', status: 200 }
    );
  });

  it('TC12 wraps transport failures in MeetHourNetworkError with the cause', async () => {
    const cause = new Error('ECONNRESET');
    const client = new MeetHourClient({
      accessToken: 't',
      transport: fakeTransport(cause),
    });

    try {
      await client.personalRoom();
      throw new Error('should have thrown');
    } catch (e) {
      expect(e).toBeInstanceOf(MeetHourNetworkError);
      expect((e as MeetHourNetworkError).originalError).toBe(cause);
      expect((e as any).cause).toBe(cause);
    }
  });

  it('TC13 refreshes once on 401 and retries once', async () => {
    const transport = fakeTransport(
      { data: { message: 'Unauthenticated.' }, status: 401 },
      ok({ access_token: 'NEW', refresh_token: 'RT2' }),
      ok({ meeting: { id: 1 }, success: true })
    );
    const client = new MeetHourClient({
      accessToken: 'OLD',
      clientId: 'c',
      clientSecret: 's',
      refreshToken: 'RT',
      transport,
    });
    const res = await client.viewMeeting({ meeting_id: 'm' });

    expect(res.meeting.id).toBe(1);
    expect(transport.calls.map((c) => c.url)).toEqual([
      'https://api.meethour.io/api/v1.2/meeting/viewmeeting',
      'https://api.meethour.io/oauth/token',
      'https://api.meethour.io/api/v1.2/meeting/viewmeeting',
    ]);
    expect(transport.calls[2].headers.Authorization).toBe('Bearer NEW');
  });

  it('TC14 does not loop: a second 401 is thrown', async () => {
    const transport = fakeTransport(
      { data: { message: 'Unauthenticated.' }, status: 401 },
      ok({ access_token: 'NEW' }),
      { data: { message: 'Unauthenticated.' }, status: 401 }
    );
    const client = new MeetHourClient({
      accessToken: 'OLD',
      clientId: 'c',
      clientSecret: 's',
      refreshToken: 'RT',
      transport,
    });

    await expect(client.personalRoom()).rejects.toMatchObject({ status: 401 });
    expect(transport.calls.length).toBe(3);
  });

  it('TC15 without refresh credentials a 401 is thrown at once', async () => {
    const transport = fakeTransport({
      data: { message: 'Unauthenticated.' },
      status: 401,
    });

    await expect(
      new MeetHourClient({ accessToken: 't', transport }).personalRoom()
    ).rejects.toMatchObject({ status: 401 });
    expect(transport.calls.length).toBe(1);
  });

  it('TC16 sends GET endpoints with query parameters and no body', async () => {
    const transport = fakeTransport(ok());

    await new MeetHourClient({
      accessToken: 't',
      transport,
    }).getUserDetailsFromToken();
    expect(transport.calls[0].method).toBe('GET');
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/userdetails'
    );
    expect(transport.calls[0].body).toBeUndefined();
  });

  it('TC17 grouped and flat methods hit the same endpoint', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.webinars.webinarToken({ role: 'panelist', room: 'r1' });
    await client.webinarToken({ role: 'panelist', room: 'r1' });
    expect(transport.calls[0]).toEqual(transport.calls[1]);
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/webinar/token'
    );
  });

  it('TC18 keeps state per instance', async () => {
    const t = fakeTransport(ok());
    const a = new MeetHourClient({ accessToken: 'A', transport: t });
    const b = new MeetHourClient({ accessToken: 'B', transport: t });

    await a.personalRoom();
    await b.personalRoom();
    expect(t.calls.map((c) => c.headers.Authorization)).toEqual([
      'Bearer A',
      'Bearer B',
    ]);
    b.setAccessToken('C');
    expect(a.accessToken).toBe('A');
  });

  it('TC19 parses a JSON string body', async () => {
    const client = new MeetHourClient({
      accessToken: 't',
      transport: fakeTransport({ data: '{"success":true,"x":1}', status: 200 }),
    });

    await expect(client.personalRoom()).resolves.toEqual({
      success: true,
      x: 1,
    });
  });

  it('TC20 deprecated instance aliases call the new endpoints', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.userDetails();
    await client.timezone();
    await client.contactsList({ limit: 1, page: 1 });
    await client.recordingsList({ filter_by: 'all' });
    expect(
      transport.calls.map((c) =>
        c.url.replace('https://api.meethour.io/api/v1.2/', '')
      )
    ).toEqual([
      'customer/user_details',
      'getTimezone',
      'customer/contacts',
      'customer/videorecordinglist',
    ]);
  });

  it('TC24 sends presentation_mode / share_audio / share_video when set (0 or 1)', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.scheduleMeeting({
      duration_hr: 1,
      duration_min: 0,
      meeting_date: '2026-12-30',
      meeting_meridiem: 'AM',
      meeting_name: 'Demo',
      meeting_time: '10:00',
      passcode: '123456',
      timezone: 'UTC',
      presentation_mode: 0,
      share_audio: 1,
      share_video: 0,
    });
    await client.editPersonalMeeting({
      id: 1,
      meeting_description: 'd',
      meeting_id: 'm',
      meeting_name: 'n',
      meeting_password: 'p',
      share_video: 1,
    });

    expect(transport.calls[0].body).toEqual(
      expect.objectContaining({
        presentation_mode: 0,
        share_audio: 1,
        share_video: 0,
      })
    );
    expect(transport.calls[1].url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/editpersonal_meeting'
    );
    expect(transport.calls[1].body?.share_video).toBe(1);
  });

  it('TC25 leaves the toggles out when not set (null or omitted)', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.editMeeting({
      duration_hr: 1,
      duration_min: 0,
      meeting_date: '2026-12-30',
      meeting_id: 'm',
      meeting_meridiem: 'AM',
      meeting_time: '10:00',
      presentation_mode: null,
      timezone: 'UTC',
    });

    const body = transport.calls[0].body as Record<string, unknown>;

    ['presentation_mode', 'share_audio', 'share_video'].forEach((key) =>
      expect(key in body).toBe(false)
    );
  });

  it('TC26 also passes the toggles through meeting_settings and options', async () => {
    const transport = fakeTransport(ok());

    await new MeetHourClient({ accessToken: 't', transport }).editMeeting({
      duration_hr: 1,
      duration_min: 0,
      meeting_date: '2026-12-30',
      meeting_id: 'm',
      meeting_meridiem: 'AM',
      meeting_settings: { PRESENTATION_MODE: 0 },
      meeting_time: '10:00',
      options: ['SHARE_AUDIO'],
      timezone: 'UTC',
    });
    expect(transport.calls[0].body).toEqual(
      expect.objectContaining({
        meeting_settings: { PRESENTATION_MODE: 0 },
        options: ['SHARE_AUDIO'],
      })
    );
  });

  it('TC27 login rejects HTTP 200 invalid_grant (no access_token) with the status as received', async () => {
    const body = {
      error: 'invalid_grant',
      error_description: 'The user credentials were incorrect.',
      message: 'The user credentials were incorrect.',
    };
    const client = new MeetHourClient({
      clientId: 'c',
      clientSecret: 's',
      transport: fakeTransport(ok(body)),
    });

    await expect(
      client.login({ password: 'wrong', username: 'u@example.test' })
    ).rejects.toMatchObject({
      body,
      code: 'invalid_grant',
      message: 'The user credentials were incorrect.',
      name: 'MeetHourApiError',
      status: 200,
    });
    expect(client.accessToken).toBeUndefined();
  });

  it('TC28 refreshToken rejects an answer without access_token', async () => {
    const client = new MeetHourClient({
      accessToken: 'OLD',
      clientId: 'c',
      clientSecret: 's',
      refreshToken: 'RT',
      transport: fakeTransport(ok({ error: 'invalid_request' })),
    });

    await expect(client.refreshToken()).rejects.toMatchObject({
      code: 'invalid_request',
      message: 'invalid_request',
      status: 200,
    });
    await expect(
      new MeetHourClient({
        clientId: 'c',
        clientSecret: 's',
        refreshToken: 'RT',
        transport: fakeTransport(ok({})),
      }).refreshToken()
    ).rejects.toMatchObject({
      message: 'No access_token in the response',
      status: 200,
    });
    expect(client.accessToken).toBe('OLD');
  });

  it('TC29 login rejects HTTP 401 invalid_client with error_description', async () => {
    const client = new MeetHourClient({
      clientId: 'c',
      clientSecret: 'bad',
      transport: fakeTransport({
        data: {
          error: 'invalid_client',
          error_description: 'Client authentication failed',
          message: 'Client authentication failed',
        },
        status: 401,
      }),
    });

    await expect(
      client.login({ password: 'p', username: 'u' })
    ).rejects.toMatchObject({
      code: 'invalid_client',
      message: 'Client authentication failed',
      status: 401,
    });
  });

  it('TC35 getTimezones and getCountries send the Bearer token', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 'tok', transport });

    await client.getTimezones();
    await client.utility.getCountries();
    expect(
      transport.calls.map((c) => [c.url, c.headers.Authorization])
    ).toEqual([
      ['https://api.meethour.io/api/v1.2/getTimezone', 'Bearer tok'],
      ['https://api.meethour.io/api/v1.2/getCountrylist', 'Bearer tok'],
    ]);
  });

  it('TC36 addContactsToGroup / removeContactsFromGroup send contact_id as a list', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.addContactsToGroup({ contact_id: [1, 2, 3], group_id: 9 });
    await client.contacts.removeContactsFromGroup({
      contact_id: 4,
      group_id: 9,
    });
    expect(transport.calls[0].body).toEqual({
      contact_id: [1, 2, 3],
      group_id: 9,
    });
    expect(transport.calls[1].body).toEqual({ contact_id: [4], group_id: 9 });
  });
});

describe('ApiServices (2.0.x static API, deprecated)', () => {
  let spy: jest.SpyInstance;
  let logSpy: jest.SpyInstance;

  beforeEach(() => {
    const axios = require('axios').default;

    spy = jest.spyOn(axios, 'request');
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => {
    spy.mockRestore();
    logSpy.mockRestore();
  });

  it('TC21 static methods still exist and resolve the body', async () => {
    spy.mockResolvedValue({ data: { success: true, data: [] }, status: 200 });
    const res = await ApiServices.completedMeetings('tok', {
      limit: 5,
      page: 1,
    });

    expect(res).toEqual({ data: [], success: true });
    const cfg = spy.mock.calls[0][0];

    expect(cfg.url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/completedmeetings'
    );
    expect(cfg.headers.Authorization).toBe('Bearer tok');
    expect(JSON.parse(cfg.data)).toEqual({ limit: 5, page: 1 });
  });

  it('TC22 static methods log and resolve undefined on failure, as before', async () => {
    spy.mockResolvedValue({
      data: { message: 'nope', success: false },
      status: 500,
    });
    await expect(
      ApiServices.viewMeeting('tok', { meeting_id: 'x' })
    ).resolves.toBeUndefined();
    expect(logSpy).toHaveBeenCalled();
  });

  it('TC23 every 2.0.x static method is kept', () => {
    [
      'login',
      'getRefreshToken',
      'userDetails',
      'generateJwt',
      'addContact',
      'timezone',
      'contactsList',
      'editContact',
      'scheduleMeeting',
      'upcomingMeetings',
      'archiveMeeting',
      'missedMeetings',
      'completedMeetings',
      'editMeeting',
      'viewMeeting',
      'recordingsList',
    ].forEach((name) =>
      expect(typeof (ApiServices as any)[name]).toBe('function')
    );
  });
});
