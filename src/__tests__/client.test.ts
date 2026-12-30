/**
 * @jest-environment node
 */
import ApiServices, {
  MeetHourClient,
  axiosTransport,
} from '../services/apiServices';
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
    expect(
      (transport.calls[1].body as Record<string, unknown>).share_video
    ).toBe(1);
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

  it.each([
    ['viewRegistration', { room: 'r1' }, 'webinar/registration/view'],
    [
      'updateRegistration',
      { capacity: 100, mode: 'page', room: 'r1' },
      'webinar/registration/update',
    ],
    [
      'viewRegistrant',
      { email: 'a@example.test', room: 'r1' },
      'webinar/registrants/view',
    ],
    [
      'deleteRegistrants',
      { registrant_ids: [1, 2], room: 'r1' },
      'webinar/registrants/delete',
    ],
    [
      'resendRegistrantEmail',
      { registrant_id: 5, room: 'r1' },
      'webinar/registrants/resend',
    ],
    [
      'importRegistrants',
      {
        registrants: [{ email: 'b@example.test', first_name: 'B' }],
        room: 'r1',
      },
      'webinar/registrants/import',
    ],
    ['listWebinarPayments', { meeting_id: 'm1' }, 'webinar/payments/list'],
    ['listParticipants', { room: 'r1' }, 'webinar/participants/list'],
    [
      'addParticipant',
      {
        email: 'p@example.test',
        name: 'Pat',
        notify: true,
        role: 'panelist',
        room: 'r1',
      },
      'webinar/participants/add',
    ],
    [
      'updateParticipant',
      { participant_id: 7, role: 'presenter', room: 'r1' },
      'webinar/participants/update',
    ],
    [
      'removeParticipant',
      { email: 'p@example.test', notify: false, room: 'r1' },
      'webinar/participants/remove',
    ],
    [
      'scheduleWebinar',
      {
        endAt: '2026-12-30T11:00',
        notify: false,
        registration: {
          capacity: 50,
          mode: 'page',
          questions: [{ label: 'Why?', type: 'text' }],
        },
        startAt: '2026-12-30T10:00',
      },
      'webinar/schedule',
    ],
  ])('TC50 %s posts JSON to /api/v1.2/%s', async (name, body, path) => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport }) as any;

    await client.webinars[name](body);
    expect(transport.calls[0].url).toBe(
      `https://api.meethour.io/api/v1.2/${path}`
    );
    expect(transport.calls[0].method).toBe('POST');
    expect(transport.calls[0].headers['Content-Type']).toBe('application/json');
    expect(transport.calls[0].body).toEqual(body);
  });

  it('TC51 addParticipant needs name and role; uploadRegistrationMedia needs kind and file', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await expect(
      client.addParticipant({ room: 'r1' } as any)
    ).rejects.toMatchObject({ missing: ['name', 'role'] });
    await expect(
      client.uploadRegistrationMedia({ room: 'r1' } as any)
    ).rejects.toMatchObject({
      missing: ['kind', 'file'],
    });
    expect(transport.calls.length).toBe(0);
  });

  it('TC52 updateRegistration with a banner file sends multipart/form-data in bracket notation', async () => {
    const transport = fakeTransport(ok({ registration: {}, success: true }));
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.updateRegistration({
      banner: {
        contentType: 'image/png',
        data: new Uint8Array([137, 80, 78, 71]),
        filename: 'banner.png',
      },
      capacity: null,
      fields: { phone: 'required' },
      mode: 'page',
      price: { amount: 19.99, currency: 'usd' },
      questions: [
        { label: 'Company size', options: ['1-10', '11+'], type: 'select' },
      ],
      reminders: [1440, 60],
      room: 'r1',
      show_host: true,
      show_speakers: false,
    });

    const req = transport.calls[0];
    const form = req.body as FormData;

    expect(req.url).toBe(
      'https://api.meethour.io/api/v1.2/webinar/registration/update'
    );
    expect(form).toBeInstanceOf(FormData);
    expect(req.headers['Content-Type']).toBeUndefined();
    expect(req.headers.Authorization).toBe('Bearer t');
    expect(form.get('room')).toBe('r1');
    expect(form.get('mode')).toBe('page');
    expect(form.get('capacity')).toBe('');
    expect(form.get('fields[phone]')).toBe('required');
    expect(form.get('price[amount]')).toBe('19.99');
    expect(form.get('price[currency]')).toBe('usd');
    expect(form.get('questions[0][label]')).toBe('Company size');
    expect(form.get('questions[0][options][1]')).toBe('11+');
    expect(form.getAll('reminders[0]')).toEqual(['1440']);
    expect(form.get('show_host')).toBe('1');
    expect(form.get('show_speakers')).toBe('0');
    const banner = form.get('banner') as File;

    expect(banner.name).toBe('banner.png');
    expect(banner.type).toBe('image/png');
    expect(Array.from(new Uint8Array(await banner.arrayBuffer()))).toEqual([
      137, 80, 78, 71,
    ]);
  });

  it('TC53 uploadRegistrationMedia sends kind and the file (Blob / bytes) as multipart', async () => {
    const transport = fakeTransport(
      ok({ kind: 'photo', url: 'https://cdn.example.test/p.jpg' })
    );
    const client = new MeetHourClient({ accessToken: 't', transport });

    const res = await client.uploadRegistrationMedia({
      file: new Blob(['x'], { type: 'image/jpeg' }),
      kind: 'photo',
      meeting_id: 'm1',
    });

    const form = transport.calls[0].body as FormData;

    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/webinar/registration/media'
    );
    expect(form.get('kind')).toBe('photo');
    expect(form.get('meeting_id')).toBe('m1');
    expect((form.get('file') as File).type).toBe('image/jpeg');
    expect(res.url).toBe('https://cdn.example.test/p.jpg');

    await client.uploadRegistrationMedia({
      file: Buffer.from('abc'),
      kind: 'image',
      room: 'r1',
    });
    expect((transport.calls[1].body as FormData).get('file')).toBeInstanceOf(
      Blob
    );
  });

  it('TC54 updateRegistration without a file stays JSON', async () => {
    const transport = fakeTransport(ok());

    await new MeetHourClient({
      accessToken: 't',
      transport,
    }).updateRegistration({ remove_banner: true, room: 'r1' });
    expect(transport.calls[0].headers['Content-Type']).toBe('application/json');
    expect(transport.calls[0].body).toEqual({
      remove_banner: true,
      room: 'r1',
    });
  });

  it('TC55 exportRegistrants returns the CSV as a string', async () => {
    const csv = 'first_name,last_name,email\nAda,Lovelace,ada@example.test\n';
    const transport = fakeTransport({ data: csv, status: 200 });
    const client = new MeetHourClient({ accessToken: 't', transport });

    const out = await client.exportRegistrants({ room: 'r1' });

    expect(out).toBe(csv);
    expect(typeof out).toBe('string');
    expect(transport.calls[0].responseType).toBe('text');
    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/webinar/registrants/export'
    );
  });

  it('TC56 exportRegistrants still throws MeetHourApiError on an error answer', async () => {
    const client = new MeetHourClient({
      accessToken: 't',
      transport: fakeTransport({
        data: JSON.stringify({ message: 'Webinar not found.', success: false }),
        status: 404,
      }),
    });

    await expect(
      client.exportRegistrants({ room: 'nope' })
    ).rejects.toMatchObject({
      message: 'Webinar not found.',
      name: 'MeetHourApiError',
      status: 404,
    });
  });

  it('TC57 axiosTransport passes FormData as it is and keeps text bodies as text', async () => {
    const axios = require('axios').default;
    const spy = jest
      .spyOn(axios, 'request')
      .mockResolvedValue({ data: 'a,b\n1,2', status: 200 });
    const form = new FormData();

    form.append('room', 'r1');
    await axiosTransport({
      body: form,
      headers: {},
      method: 'POST',
      responseType: 'text',
      timeout: 1000,
      url: 'https://x.test',
    });

    const cfg = spy.mock.calls[0][0] as any;

    expect(cfg.data).toBe(form);
    expect(cfg.responseType).toBe('text');
    expect(cfg.transformResponse[0]('{"a":1}')).toBe('{"a":1}');
    spy.mockRestore();
  });

  it('TC58 archiveMeeting with only meeting_id is sent (the portal takes id or meeting_id)', async () => {
    const transport = fakeTransport(ok());
    const client = new MeetHourClient({ accessToken: 't', transport });

    await client.archiveMeeting({ meeting_id: 'MH123' });

    expect(transport.calls[0].url).toBe(
      'https://api.meethour.io/api/v1.2/meeting/archivemeeting'
    );
    expect(transport.calls[0].body).toEqual({ meeting_id: 'MH123' });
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

  it('TC22 static methods throw MeetHourApiError with status, data and endpoint', async () => {
    spy.mockResolvedValue({
      data: { message: 'Unauthenticated.', success: false },
      status: 401,
    });
    const error = await ApiServices.upcomingMeetings('bad', {
      limit: 10,
      page: 1,
    }).catch((e) => e);

    expect(error).toBeInstanceOf(MeetHourApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe('Unauthenticated.');
    expect(error.data).toEqual({ message: 'Unauthenticated.', success: false });
    expect(error.endpoint).toBe('upcomingMeetings');
    expect(logSpy).not.toHaveBeenCalled();
  });

  it('TC22b static methods throw MeetHourApiError on a network error', async () => {
    spy.mockRejectedValue(new Error('Network Error'));
    const error = await ApiServices.timezone('tok').catch((e) => e);

    expect(error).toBeInstanceOf(MeetHourApiError);
    expect(error.status).toBe(0);
    expect(error.code).toBe('network_error');
    expect(error.message).toBe('Network Error');
    expect(error.endpoint).toBe('getTimezones');
    expect(spy.mock.calls[0][0].url).toBe(
      'https://api.meethour.io/api/v1.2/getTimezone'
    );
    expect(spy.mock.calls[0][0].headers.Authorization).toBe('Bearer tok');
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
