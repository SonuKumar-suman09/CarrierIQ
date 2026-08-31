import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  analyzeCustomResume,
  createStudent,
  evaluateInterview,
  executeCode,
  getCodingAnalytics,
  getCompanyRecommendations,
  getDashboardMetrics,
  getInterviewAnalytics,
  getLiveFeed,
  getPlacementPrediction,
  getPublicStudents,
  getResumeAnalysis,
  getSkillGap,
  getStudentProfile,
  simulatePrediction,
  updateStudent,
  CreateStudentPayload,
  EvaluateInterviewPayload,
  ExecuteCodePayload,
  SimulatePredictionPayload,
  UpdateStudentPayload,
} from '@/api/client';

export const queryKeys = {
  dashboard: ['dashboard'] as const,
  students: ['students'] as const,
  liveFeed: ['live-feed'] as const,
  student: (studentId: number) => ['students', studentId] as const,
  skillGap: (studentId: number) => ['skill-gap', studentId] as const,
  resume: (studentId: number) => ['resume', studentId] as const,
  prediction: (studentId: number) => ['prediction', studentId] as const,
  interview: (studentId: number) => ['interview', studentId] as const,
  coding: (studentId: number) => ['coding', studentId] as const,
  recommendations: (studentId: number) => ['recommendations', studentId] as const,
};

export function useDashboardQuery() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: getDashboardMetrics, staleTime: 30_000 });
}

export function useStudentsQuery() {
  return useQuery({ queryKey: queryKeys.students, queryFn: getPublicStudents, staleTime: 60_000 });
}

export function useLiveFeedQuery() {
  return useQuery({ queryKey: queryKeys.liveFeed, queryFn: getLiveFeed, refetchInterval: 10_000 });
}

export function useStudentProfileQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.student(studentId ?? 0),
    queryFn: () => getStudentProfile(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 60_000,
  });
}

export function useSkillGapQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.skillGap(studentId ?? 0),
    queryFn: () => getSkillGap(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useResumeAnalysisQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.resume(studentId ?? 0),
    queryFn: () => getResumeAnalysis(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useAnalyzeResumeMutation(studentId: number | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rawText: string) => analyzeCustomResume(studentId ?? 0, rawText),
    onSuccess: () => {
      if (studentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.resume(studentId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
      }
    },
  });
}

export function usePlacementPredictionQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.prediction(studentId ?? 0),
    queryFn: () => getPlacementPrediction(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useSimulatePredictionMutation() {
  return useMutation({
    mutationFn: (payload: SimulatePredictionPayload) => simulatePrediction(payload),
  });
}

export function useInterviewAnalyticsQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.interview(studentId ?? 0),
    queryFn: () => getInterviewAnalytics(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useEvaluateInterviewMutation(studentId: number | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: EvaluateInterviewPayload) => evaluateInterview(payload),
    onSuccess: () => {
      if (studentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.interview(studentId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.student(studentId) });
      }
    },
  });
}

export function useCodingAnalyticsQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.coding(studentId ?? 0),
    queryFn: () => getCodingAnalytics(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useExecuteCodeMutation(studentId: number | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ExecuteCodePayload) => executeCode(payload),
    onSuccess: () => {
      if (studentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.coding(studentId) });
      }
    },
  });
}

export function useCompanyRecommendationsQuery(studentId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.recommendations(studentId ?? 0),
    queryFn: () => getCompanyRecommendations(studentId ?? 0),
    enabled: Boolean(studentId),
    staleTime: 30_000,
  });
}

export function useCreateStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStudentPayload) => createStudent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.students });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard });
    },
  });
}

export function useUpdateStudentMutation(studentId: number | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateStudentPayload) => updateStudent(studentId ?? 0, payload),
    onSuccess: () => {
      if (studentId) {
        queryClient.invalidateQueries({ queryKey: queryKeys.student(studentId) });
        queryClient.invalidateQueries({ queryKey: queryKeys.students });
      }
    },
  });
}

