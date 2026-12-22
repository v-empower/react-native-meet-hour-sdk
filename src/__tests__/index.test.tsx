import axios from 'axios';

import ApiServices, { MeetHourApiError } from '../services/apiServices';

jest.mock('axios', () => ({ post: jest.fn() }));

const post = axios.post as jest.Mock;

describe('ApiServices', () => {
  beforeEach(() => post.mockReset());

  it('calls the API over https', async () => {
    post.mockResolvedValue({ status: 200, data: { success: true } });

    const data = await ApiServices.timezone('token');

    expect(data).toEqual({ success: true });
    expect(post.mock.calls[0][0]).toBe(
      'https://api.meethour.io/api/v1.2/getTimezone'
    );
    expect(post.mock.calls[0][2].headers.authorization).toBe('Bearer token');
  });

  it('calls meeting/completedmeetings for completedMeetings', async () => {
    post.mockResolvedValue({ status: 200, data: {} });

    await ApiServices.completedMeetings('token', { limit: 10, page: 1 });

    expect(post.mock.calls[0][0]).toBe(
      'https://api.meethour.io/api/v1.2/meeting/completedmeetings'
    );
  });

  it('throws MeetHourApiError with the status and body on an error response', async () => {
    post.mockRejectedValue({
      message: 'Request failed with status code 401',
      response: {
        status: 401,
        data: { success: false, message: 'Unauthenticated.' },
      },
    });

    const error = await ApiServices.upcomingMeetings('bad', {
      limit: 10,
      page: 1,
    }).catch((e) => e);

    expect(error).toBeInstanceOf(MeetHourApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe('Unauthenticated.');
    expect(error.data).toEqual({ success: false, message: 'Unauthenticated.' });
    expect(error.endpoint).toBe('upcoming_meeting');
  });

  it('throws MeetHourApiError without a status on a network error', async () => {
    post.mockRejectedValue(new Error('Network Error'));

    const error = await ApiServices.timezone('token').catch((e) => e);

    expect(error).toBeInstanceOf(MeetHourApiError);
    expect(error.status).toBeUndefined();
    expect(error.message).toBe('Network Error');
  });
});
