import {useConsultingStore} from '../src/store/consultingStore';
import {connectSSE, SSEHttpError} from '../src/services/sseClient';
import {reissueTokens} from '../src/axios/customAxios';

jest.mock('../src/services/sseClient', () => {
  const actual = jest.requireActual('../src/services/sseClient');
  return {...actual, connectSSE: jest.fn()};
});
jest.mock('../src/axios/customAxios', () => ({
  __esModule: true,
  default: {},
  reissueTokens: jest.fn(),
}));

const mockConnect = connectSSE as jest.Mock;
const mockReissue = reissueTokens as jest.Mock;

type Handlers = {
  onEvent: (e: any) => void;
  onError: (e: Error) => void;
  onComplete: () => void;
};

// connectSSE 호출마다 시나리오 함수를 실행
const scenario = (...runs: Array<(h: Handlers) => void>) => {
  runs.forEach(run =>
    mockConnect.mockImplementationOnce(
      async (_e, _b, onEvent, onError, onComplete) => {
        setTimeout(() => run({onEvent, onError, onComplete}), 0);
        return {abort: jest.fn(), sessionId: null};
      },
    ),
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  useConsultingStore.getState().reset();
});

test('completed 이벤트 후 종료되면 세션 ID로 resolve', async () => {
  scenario(({onEvent, onComplete}) => {
    onEvent({phase: 'completed', data: {session_id: 42}});
    onComplete();
  });

  await expect(
    useConsultingStore.getState().startSession(1, 'idea'),
  ).resolves.toBe('42');
  expect(useConsultingStore.getState().streaming.phase).toBe('completed');
});

test('completed 없이 스트림이 끝나면 reject 하고 failed 상태가 된다 (무한 로딩 방지)', async () => {
  scenario(({onComplete}) => onComplete());

  await expect(
    useConsultingStore.getState().startSession(1, 'idea'),
  ).rejects.toThrow('분석 결과를 받지 못했습니다');
  expect(useConsultingStore.getState().streaming.phase).toBe('failed');
});

test('401이면 토큰 재발급 후 한 번 재시도한다', async () => {
  mockReissue.mockResolvedValueOnce('new-token');
  scenario(
    ({onError}) => onError(new SSEHttpError(401)),
    ({onEvent, onComplete}) => {
      onEvent({phase: 'completed', data: {session_id: 7}});
      onComplete();
    },
  );

  await expect(
    useConsultingStore.getState().startSession(1, 'idea'),
  ).resolves.toBe('7');
  expect(mockReissue).toHaveBeenCalledTimes(1);
  expect(mockConnect).toHaveBeenCalledTimes(2);
});

test('재발급도 실패하면 로그인 만료 메시지로 reject', async () => {
  mockReissue.mockRejectedValueOnce(new Error('refresh failed'));
  scenario(({onError}) => onError(new SSEHttpError(401)));

  await expect(
    useConsultingStore.getState().startSession(1, 'idea'),
  ).rejects.toThrow('로그인이 만료되었습니다');
  expect(useConsultingStore.getState().streaming.phase).toBe('failed');
});

test('서버 error 이벤트는 서버 메시지로 reject', async () => {
  scenario(({onEvent, onComplete}) => {
    onEvent({phase: 'error', data: {message: '서버 오류'}});
    onComplete();
  });

  await expect(
    useConsultingStore.getState().startSession(1, 'idea'),
  ).rejects.toThrow('서버 오류');
});
