import {useQuery} from '@tanstack/react-query';
import {casesService} from '../services/casesService';

export const casesKeys = {
  all: ['cases'] as const,
  detail: (caseId: string) => ['cases', caseId] as const,
};

// 사례 데이터는 자주 바뀌지 않으므로 5분간 캐시를 신선하게 유지
const STALE_TIME = 5 * 60 * 1000;

export function useCases() {
  return useQuery({
    queryKey: casesKeys.all,
    queryFn: casesService.getCases,
    staleTime: STALE_TIME,
  });
}

export function useCaseDetail(caseId: string) {
  return useQuery({
    queryKey: casesKeys.detail(caseId),
    queryFn: () => casesService.getCaseDetail(caseId),
    staleTime: STALE_TIME,
  });
}
