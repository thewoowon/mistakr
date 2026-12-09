import customAxios from '@axios/customAxios';
import {API_PREFIX} from '@env';
import type {Case, CaseWithDetails} from '../types/Case';
import type {Node, NodeType} from '../types/Node';
import type {Edge, EdgeType} from '../types/Edge';
import type {Lesson, LessonCategory} from '../types/Lesson';

const BASE = `${API_PREFIX}/cases`;

// === 서버 응답 → 앱 타입 ===

function mapCase(server: any): Case {
  const id = String(server.id);
  return {
    id,
    caseId: id,
    companyName: server.company_name ?? '',
    koreanCompanyName: server.korean_name ?? server.company_name ?? '',
    industry: server.industry ?? '',
    foundedYear: server.founded_year ?? null,
    shutdownYear: server.failed_year ?? null,
    totalFundingUsd: server.total_funding ?? null,
    failureTypes: server.failure_types ?? [],
    shortDescription: server.one_liner ?? '',
    longDescription: server.description ?? null,
    isPremium: !!server.is_premium,
    createdAt: server.created_at ?? '',
    updatedAt: server.created_at ?? '',
    country: server.country ?? '',
    ceoName: '',
    founderName: '',
    imageUrl: server.logo_url ?? '',
  };
}

function mapCaseDetail(server: any): CaseWithDetails {
  const base = mapCase(server);
  const caseId = base.caseId;

  const nodes: Node[] = (server.nodes ?? []).map((n: any) => ({
    id: `${caseId}-${n.node_id}`,
    caseId,
    nodeId: n.node_id,
    label: n.label ?? '',
    date: n.date ?? null,
    nodeType: n.node_type as NodeType,
    description: n.description ?? null,
    xPosition: n.x ?? null,
    yPosition: n.y ?? null,
    createdAt: base.createdAt,
  }));

  const edges: Edge[] = (server.edges ?? []).map((e: any, i: number) => ({
    id: `${caseId}-e${i}`,
    caseId,
    fromNode: e.from_node,
    toNode: e.to_node,
    label: e.label ?? null,
    edgeType: (e.edge_type ?? null) as EdgeType | null,
    createdAt: base.createdAt,
  }));

  // lessons(카테고리 포함)가 없으면 key_lessons(문자열 목록)로 대체
  const rawLessons: Array<{text: string; category?: string | null}> =
    server.lessons ??
    (server.key_lessons ?? []).map((text: string) => ({text, category: null}));

  const lessons: Lesson[] = rawLessons.map((l, i) => ({
    id: `${caseId}-l${i}`,
    caseId,
    lessonText: l.text,
    category: (l.category ?? null) as LessonCategory | null,
    createdAt: base.createdAt,
  }));

  return {...base, nodes, edges, lessons};
}

export const casesService = {
  async getCases(): Promise<Case[]> {
    const {data} = await customAxios.get(BASE, {params: {limit: 100}});
    return (data.data ?? []).map(mapCase);
  },

  async getCaseDetail(caseId: string): Promise<CaseWithDetails> {
    const {data} = await customAxios.get(`${BASE}/${caseId}`);
    return mapCaseDetail(data.data);
  },
};
