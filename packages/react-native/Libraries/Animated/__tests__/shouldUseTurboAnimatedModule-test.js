/**
 * Copyright (c) Microsoft Corporation.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @flow strict-local
 * @format
 */

// [macOS]
describe('shouldUseTurboAnimatedModule', () => {
  const originalBridgeless = Object.getOwnPropertyDescriptor(
    global,
    'RN$Bridgeless',
  );

  afterEach(() => {
    if (originalBridgeless) {
      // $FlowExpectedError[cannot-write] Restore the runtime-owned flag after mocking it.
      Object.defineProperty(global, 'RN$Bridgeless', originalBridgeless);
    } else {
      Reflect.deleteProperty(global, 'RN$Bridgeless');
    }
    jest.resetModules();
  });

  describe.each(['macos', 'ios', 'android', 'web'])('%s', platform => {
    function selectModule(bridgeless: boolean, cxxEnabled: boolean): boolean {
      jest.resetModules();
      // $FlowExpectedError[cannot-write] Override the runtime-owned flag for this test.
      Object.defineProperty(global, 'RN$Bridgeless', {
        configurable: true,
        value: bridgeless,
      });
      jest.doMock('../../Utilities/Platform', () => ({
        __esModule: true,
        default: {OS: platform},
      }));
      jest.doMock(
        '../../../src/private/featureflags/ReactNativeFeatureFlags',
        () => ({cxxNativeAnimatedEnabled: () => cxxEnabled}),
      );
      return require('../shouldUseTurboAnimatedModule').default();
    }

    it('selects Turbo Animated for bridgeless Apple platforms', () => {
      expect(selectModule(true, false)).toBe(
        platform === 'ios' || platform === 'macos',
      );
    });

    it('keeps the bridge implementation outside bridgeless mode', () => {
      expect(selectModule(false, false)).toBe(false);
    });

    it.each([false, true])(
      'preserves the C++ driver when bridgeless is %s',
      bridgeless => {
        expect(selectModule(bridgeless, true)).toBe(false);
      },
    );
  });
});
