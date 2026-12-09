import React, {useState, useCallback, useEffect, useRef} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {TabNavigator} from './TabNavigator';
import {SplashScreen, OnboardingScreen} from '../screens/auth';
import {useAppStore} from '../store';
import {useConsultingStore} from '../store/consultingStore';
import {useAuth} from '../hooks';
import {useUser} from '../contexts/UserContext';
import {useModal} from '../contexts/ModalContext';
import customAxios, {setAuthFailureHandler} from '../axios/customAxios';
import {API_PREFIX} from '@env';
import {colors} from '../constants';

// AsyncStorage에서 hasSeenOnboarding 복원이 끝났는지 추적
function useAppStoreHydrated() {
  const [hydrated, setHydrated] = useState(() =>
    useAppStore.persist.hasHydrated(),
  );
  useEffect(() => {
    const unsubscribe = useAppStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    setHydrated(useAppStore.persist.hasHydrated());
    return unsubscribe;
  }, []);
  return hydrated;
}

export function AppNavigator() {
  const hasSeenOnboarding = useAppStore(state => state.hasSeenOnboarding);
  const setHasSeenOnboarding = useAppStore(
    state => state.setHasSeenOnboarding,
  );
  const hydrated = useAppStoreHydrated();
  const [splashDone, setSplashDone] = useState(false);
  const {isAuthenticated, setIsAuthenticated} = useAuth();
  const {user, setUser, resetUser} = useUser();
  const modal = useModal();

  // 안정적인 콜백이어야 SplashScreen 애니메이션이 재시작되지 않는다
  const handleSplashComplete = useCallback(() => setSplashDone(true), []);

  const handleOnboardingComplete = useCallback(() => {
    setHasSeenOnboarding(true);
  }, [setHasSeenOnboarding]);

  // 로그인 → 로그아웃 전환 시(로그아웃·탈퇴·세션 만료) 이전 계정 데이터 정리
  const wasAuthenticated = useRef(isAuthenticated);
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) {
      resetUser();
      useConsultingStore.getState().reset();
    }
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated, resetUser]);

  useEffect(() => {
    const fetchUser = async () => {
      if (isAuthenticated && !user) {
        try {
          const res = await customAxios.get(`${API_PREFIX}/users/me`);
          setUser({
            email: res.data.data.email,
            name: res.data.data.name,
            photoUrl: res.data.data.profile_pic,
          });
        } catch (error) {
          console.error('Failed to fetch user data:', error);
          setIsAuthenticated(false);
        }
      }
    };
    fetchUser();
  }, [isAuthenticated]);

  useEffect(() => {
    setAuthFailureHandler(() => {
      modal.showModal('세션이 만료되었습니다. 다시 로그인해주세요.', () => {
        setIsAuthenticated(false);
      });
    });
  }, []);

  if (!splashDone || !hydrated) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (!hasSeenOnboarding) {
    return <OnboardingScreen onComplete={handleOnboardingComplete} />;
  }

  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: colors.accent,
          background: colors.background,
          card: colors.background,
          text: colors.text.primary,
          border: colors.stroke,
          notification: colors.accent,
        },
        fonts: {
          regular: {
            fontFamily: 'Pretendard-Regular',
            fontWeight: 'normal',
          },
          medium: {
            fontFamily: 'Pretendard-Medium',
            fontWeight: 'normal',
          },
          bold: {
            fontFamily: 'Pretendard-Bold',
            fontWeight: 'normal',
          },
          heavy: {
            fontFamily: 'Pretendard-ExtraBold',
            fontWeight: 'normal',
          },
        },
      }}>
      <TabNavigator />
    </NavigationContainer>
  );
}
