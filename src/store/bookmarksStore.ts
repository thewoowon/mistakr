import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface BookmarksState {
  bookmarkedCaseIds: string[];

  // Actions
  toggleBookmark: (caseId: string) => void;
  isBookmarked: (caseId: string) => boolean;
  clearBookmarks: () => void;
}

// 서버 시드(app/db/seed/cases.json)의 id 와 동일
const LEGACY_SLUG_TO_ID: Record<string, string> = {
  theranos: '1',
  wework: '2',
  quibi: '3',
  ftx: '4',
  juicero: '5',
  'pets-com': '6',
  moviepass: '7',
  jawbone: '8',
  zenefits: '9',
  solyndra: '10',
};

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarkedCaseIds: [],

      toggleBookmark: (caseId) => {
        const { bookmarkedCaseIds } = get();
        const isCurrentlyBookmarked = bookmarkedCaseIds.includes(caseId);

        if (isCurrentlyBookmarked) {
          set({
            bookmarkedCaseIds: bookmarkedCaseIds.filter((id) => id !== caseId),
          });
        } else {
          set({
            bookmarkedCaseIds: [...bookmarkedCaseIds, caseId],
          });
        }
      },

      isBookmarked: (caseId) => {
        return get().bookmarkedCaseIds.includes(caseId);
      },

      clearBookmarks: () => {
        set({ bookmarkedCaseIds: [] });
      },
    }),
    {
      name: 'mistakr-bookmarks',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: (persisted, version) => {
        const state = persisted as { bookmarkedCaseIds?: string[] };
        // v0: mock 데이터 slug('theranos') → v1: 서버 사례 ID('1')
        if (version < 1 && state?.bookmarkedCaseIds) {
          state.bookmarkedCaseIds = state.bookmarkedCaseIds.map(
            id => LEGACY_SLUG_TO_ID[id] ?? id,
          );
        }
        return state as BookmarksState;
      },
    }
  )
);
