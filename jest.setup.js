/* eslint-env jest */
jest.mock('react-native-worklets', () =>
  require('react-native-worklets/lib/module/mock'),
);
jest.mock('react-native-reanimated', () =>
  require('react-native-reanimated/mock'),
);

jest.mock('react-native-keychain', () => ({
  setGenericPassword: jest.fn(() => Promise.resolve(true)),
  getGenericPassword: jest.fn(() => Promise.resolve(false)),
  resetGenericPassword: jest.fn(() => Promise.resolve(true)),
}));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('@thewoowon/google-rn', () => ({
  __esModule: true,
  default: {
    configure: jest.fn(() => Promise.resolve()),
    signIn: jest.fn(),
    signOut: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('@invertase/react-native-apple-authentication', () => ({
  appleAuth: {
    performRequest: jest.fn(),
    getCredentialStateForUser: jest.fn(),
    Operation: {},
    Scope: {},
    State: {},
    Error: {},
  },
}));

jest.mock('react-native-haptic-feedback', () => ({trigger: jest.fn()}));
