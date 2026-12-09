import axios, {AxiosError, InternalAxiosRequestConfig} from 'axios';
import {API_PREFIX, API_URL} from '@env';
// auth/index 를 거치면 auth.ts → customAxios 순환 참조가 생기므로 token 모듈을 직접 참조
import {
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from '@screens/auth/auth/token';

const DEFAULT_CONFIG = {
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
};

const customAxios = axios.create(DEFAULT_CONFIG);

// 토큰 재발급 전용 클라이언트: 인터셉터를 타지 않으므로 재발급 요청이 다시 재발급을 부르는 일이 없다.
const refreshClient = axios.create(DEFAULT_CONFIG);

type RetriableConfig = InternalAxiosRequestConfig & {_retry?: boolean};

const isPublicEndpoint = (url?: string) =>
  !!url &&
  ((url.startsWith(`${API_PREFIX}/auth`) &&
    !url.startsWith(`${API_PREFIX}/auth/withdraw`)) ||
    url.startsWith(`${API_PREFIX}/users/verify`));

customAxios.interceptors.request.use(async config => {
  if (isPublicEndpoint(config.url)) {
    return config;
  }

  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 동시에 여러 요청이 만료되어도 재발급은 한 번만 수행한다.
let refreshPromise: Promise<string> | null = null;

export const reissueTokens = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const res = await refreshClient.post(`${API_PREFIX}/auth/token/reissue`, {
        refreshToken,
      });

      const newAccessToken = res.headers.authorization?.replace('Bearer ', '');
      const newRefreshToken = res.headers.refreshtoken?.replace(
        'RefreshToken ',
        '',
      );

      if (!newAccessToken || !newRefreshToken) {
        throw new Error('토큰 재발급 실패: 응답 헤더 누락');
      }

      await setAccessToken(newAccessToken);
      await setRefreshToken(newRefreshToken);
      return newAccessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

// 서버 에러 형식: { detail: { code, message } } (FastAPI) 또는 { code, message }
const getErrorCode = (error: AxiosError<any>): string | undefined => {
  const data = error.response?.data;
  return data?.detail?.code ?? data?.code;
};

customAxios.interceptors.response.use(
  res => res,
  async (error: AxiosError<any>) => {
    const originalRequest = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (__DEV__) {
      console.warn('[API]', status, originalRequest?.url, getErrorCode(error));
    }

    if (status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    const errorCode = getErrorCode(error);

    if (errorCode === 'JWT_VALIDATE_ERROR') {
      return handleAuthFailure(error);
    }

    if (errorCode === 'JWT_VERIFY_EXPIRED') {
      if (originalRequest._retry) {
        return handleAuthFailure(error);
      }
      originalRequest._retry = true;

      try {
        const newAccessToken = await reissueTokens();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return customAxios(originalRequest);
      } catch (refreshError) {
        return handleAuthFailure(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Hook 호출 불가 영역이므로 콜백으로 주입 (AppNavigator에서 설정)
let authFailureCallback: (() => void) | null = null;

export const setAuthFailureHandler = (fn: () => void) => {
  authFailureCallback = fn;
};

const handleAuthFailure = (error: unknown) => {
  authFailureCallback?.();
  return Promise.reject(error);
};

export default customAxios;
