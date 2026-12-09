import customAxios from '../src/axios/customAxios';
import {casesService} from '../src/services/casesService';

jest.mock('../src/axios/customAxios', () => ({
  __esModule: true,
  default: {get: jest.fn()},
}));

const mockGet = customAxios.get as jest.Mock;

// 서버 응답 형태 (mistakr-server app/api/v1/endpoints/case.py)
const serverDetail = {
  id: 1,
  company_name: 'Theranos',
  korean_name: '테라노스',
  industry: 'Healthcare Tech',
  founded_year: 2003,
  failed_year: 2018,
  country: 'US',
  one_liner: '한 줄 설명',
  description: '긴 설명',
  logo_url: 'https://example.com/logo.png',
  failure_types: ['fraud'],
  total_funding: 700000000,
  is_premium: false,
  nodes: [
    {node_id: 1, label: '창업', date: '2003-01', node_type: 'start', description: null, x: null, y: null},
    {node_id: 2, label: '폐업', date: '2018-09', node_type: 'shutdown', description: '해산', x: null, y: null},
  ],
  edges: [{from_node: 1, to_node: 2, label: '결과', edge_type: 'consequence'}],
  key_lessons: ['교훈'],
  lessons: [{text: '교훈', category: 'product'}],
  created_at: '2026-12-09T00:00:00',
};

beforeEach(() => mockGet.mockReset());

test('목록 응답을 앱 Case 타입으로 변환', async () => {
  mockGet.mockResolvedValueOnce({data: {data: [serverDetail]}});

  const [c] = await casesService.getCases();

  expect(c).toMatchObject({
    id: '1',
    caseId: '1',
    companyName: 'Theranos',
    koreanCompanyName: '테라노스',
    shutdownYear: 2018,
    totalFundingUsd: 700000000,
    shortDescription: '한 줄 설명',
    imageUrl: 'https://example.com/logo.png',
    isPremium: false,
  });
});

test('상세 응답의 노드/엣지/교훈을 변환', async () => {
  mockGet.mockResolvedValueOnce({data: {data: serverDetail}});

  const d = await casesService.getCaseDetail('1');

  expect(d.longDescription).toBe('긴 설명');
  expect(d.nodes).toHaveLength(2);
  expect(d.nodes[1]).toMatchObject({nodeId: 2, nodeType: 'shutdown', date: '2018-09', caseId: '1'});
  expect(d.edges[0]).toMatchObject({fromNode: 1, toNode: 2, edgeType: 'consequence'});
  expect(d.lessons[0]).toMatchObject({lessonText: '교훈', category: 'product'});
});

test('lessons 가 없으면 key_lessons 로 대체하고 한글명이 없으면 영문명 사용', async () => {
  const {lessons, korean_name, ...rest} = serverDetail;
  mockGet.mockResolvedValueOnce({data: {data: rest}});

  const d = await casesService.getCaseDetail('1');

  expect(d.koreanCompanyName).toBe('Theranos');
  expect(d.lessons[0]).toMatchObject({lessonText: '교훈', category: null});
  expect(lessons && korean_name).toBeTruthy();
});
