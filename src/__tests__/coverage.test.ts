/**
 * @jest-environment node
 */
import { readFileSync } from 'fs';
import { join } from 'path';

import { MeetHourClient } from '../services/apiServices';
import { ENDPOINTS } from '../services/endpoints';

interface SpecEndpoint {
  auth: boolean;
  http: string;
  module: string;
  multipart?: string[];
  name: string;
  optional: string[];
  path: string;
  pending?: string;
  required: string[];
  response?: string;
  versioned: boolean;
}

const spec: { endpoints: SpecEndpoint[] } = JSON.parse(
  readFileSync(join(__dirname, '..', '..', 'spec', 'endpoints.json'), 'utf8')
);

describe('coverage of spec/endpoints.json', () => {
  const client = new MeetHourClient() as any;

  it('lists 114 endpoints', () => {
    expect(spec.endpoints.length).toBe(114);
    expect(Object.keys(ENDPOINTS).length).toBe(spec.endpoints.length);
  });

  it('does not expose the private endpoints', () => {
    const PRIVATE = [
      'register',
      'socialLogin',
      'getAllFeatures',
      'getRecordingSettings',
      'getLiveStreamSettings',
      'sendEmailVerification',
      'sendSmsVerificationCode',
      'verifySmsVerificationCode',
      'moderatorOptions',
      'totalParticipants',
    ];

    PRIVATE.forEach((name) => {
      expect(client[name]).toBeUndefined();
      expect((ENDPOINTS as any)[name]).toBeUndefined();
    });
  });

  it('no longer lists visitors-mode fields on meetings (portal #1579); webinar audience settings stay', () => {
    const removed = [
      'enable_visitors_mode',
      'visitors_toggle_mode',
      'visitors_auto_promote',
    ];

    [ENDPOINTS.scheduleMeeting, ENDPOINTS.editMeeting].forEach((def) => {
      removed.forEach((field) =>
        expect([...def.optional, ...def.required]).not.toContain(field)
      );
    });
    expect(ENDPOINTS.editMeeting.optional).toContain('allow_join_before_host');
    expect(ENDPOINTS.scheduleWebinar.optional).toContain('visitorsToggleMode');
  });

  it.each(spec.endpoints.map((e) => [e.name, e]))(
    '%s has a flat and a grouped method',
    (_name, e) => {
      const ep = e as SpecEndpoint;

      expect(typeof client[ep.name]).toBe('function');
      expect(client[ep.module]).toBeDefined();
      expect(typeof client[ep.module][ep.name]).toBe('function');
    }
  );

  it.each(spec.endpoints.map((e) => [e.name, e]))(
    '%s matches the spec',
    (_name, e) => {
      const ep = e as SpecEndpoint;
      const def = (ENDPOINTS as any)[ep.name];

      expect(def).toEqual({
        auth: ep.auth,
        http: ep.http,
        module: ep.module,
        optional: ep.optional,
        path: ep.path,
        required: ep.required,
        versioned: ep.versioned,
        ...(ep.multipart ? { multipart: ep.multipart } : {}),
        ...(ep.pending ? { pending: ep.pending } : {}),
        ...(ep.response ? { response: ep.response } : {}),
      });
    }
  );
});
