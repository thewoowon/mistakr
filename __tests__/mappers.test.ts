import { mapMatchedCase, normalizeSimilarity } from '../src/services/mappers';

describe('normalizeSimilarity', () => {
  it('서버의 퍼센트 값을 0-1 비율로 바꾼다', () => {
    expect(normalizeSimilarity(30)).toBeCloseTo(0.3);
    expect(normalizeSimilarity(100)).toBe(1);
  });

  it('이미 비율이면 그대로 둔다', () => {
    expect(normalizeSimilarity(0.82)).toBeCloseTo(0.82);
  });

  it('이상한 값은 0-1로 자른다', () => {
    expect(normalizeSimilarity(undefined)).toBe(0);
    expect(normalizeSimilarity(-5)).toBe(0);
    expect(normalizeSimilarity(250)).toBe(1);
  });
});

describe('mapMatchedCase', () => {
  it('한글 회사명을 우선 쓰고 유사도를 비율로 바꾼다', () => {
    const mapped = mapMatchedCase({
      case_id: 2,
      company_name: 'WeWork',
      korean_name: '위워크',
      industry: 'Real Estate Tech',
      similarity: 45.0,
      match_reasons: ['인접 산업'],
      key_lesson: '가치평가는 수익성에 기반해야 한다',
    });
    expect(mapped.companyName).toBe('위워크');
    expect(mapped.caseId).toBe('2');
    expect(mapped.similarityScore).toBeCloseTo(0.45);
    expect(mapped.keyLessons).toEqual(['가치평가는 수익성에 기반해야 한다']);
  });
});
