import {
  MeetHourHttpRequest,
  MeetHourHttpResponse,
  MeetHourTransport,
} from '../services/apiServices';

export interface RecordingTransport extends MeetHourTransport {
  calls: MeetHourHttpRequest[];
}

/**
 * A transport that records requests and answers from a queue (last answer repeats).
 *
 * @param {Array} answers - Answers to return, in order.
 * @returns {RecordingTransport}
 */
export function fakeTransport(
  ...answers: Array<MeetHourHttpResponse | Error>
): RecordingTransport {
  const calls: MeetHourHttpRequest[] = [];
  let i = 0;
  const transport = (async (request: MeetHourHttpRequest) => {
    calls.push(request);
    const answer = answers[Math.min(i, answers.length - 1)] || {
      data: { success: true },
      status: 200,
    };

    i++;
    if (answer instanceof Error) {
      throw answer;
    }

    return answer;
  }) as RecordingTransport;

  transport.calls = calls;

  return transport;
}
