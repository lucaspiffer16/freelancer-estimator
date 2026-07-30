import type { Config } from 'jest';

const config: Config = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['./jest.setup.ts'],
  transformIgnorePatterns: [
    '/node_modules/(?!(@react-native|react-native|expo|@expo|expo-modules-core|react-navigation|@react-navigation|@tanstack|react-native-gesture-handler|react-native-reanimated|react-native-safe-area-context|react-native-screens|react-native-web|react-native-worklets)/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  clearMocks: true,
};

export default config;
