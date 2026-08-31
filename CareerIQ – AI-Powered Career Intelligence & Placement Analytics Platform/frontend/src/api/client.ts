const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000';

export type DashboardMetrics = {
  total_students: number;
  placement_rate: number;
  average_resume_score: number;
  average_coding_score: number;
  skill_distribution: Record<string, number>;
  company_wise_selection: Record<string, number>;
  department_analytics: Record<string, { average_cgpa: number; count: number }>;
};

export type DashboardOverview = {
  total_students: number;
  placed_students: number;
  placement_percentage: number;
  average_cgpa: number;
  average_resume_score: number;
  average_coding_score: number;
  average_aptitude_score: number;
  average_interview_score: number;
  top_skills: Array<{ name: string; value: number }>;
  top_companies: Array<{ name: string; value: number }>;
  placement_trend: Array<{ month: string; placed_students: number; total_students: number; placement_percentage: number }>;
  department_wise_placements: Array<{ department: string; placed_students: number; total_students: number; placement_rate: number }>;
  package_distribution: Array<{ bucket: string; count: number; average_package: number }>;
};

export type StudentProfile = {
  id: number;
  student_code: string;
  full_name: string;
  department: string | null;
  cgpa: number;
  communication_score: number;
  attendance: number;
};

export type StudentProfileDetail = StudentProfile & {
  email: string;
  is_active: boolean;
  created_at: string;
};

export type SkillGapResponse = {
  current_skills: string[];
  missing_skills: string[];
  recommended_courses: string[];
  learning_roadmap: string[];
  estimated_completion_days: number;
};

export type ResumeAnalysisResponse = {
  resume_score: number;
  skills: string[];
  experience: string;
  projects: string[];
  certifications: string[];
  strengths: string[];
  weaknesses: string[];
};

export type PlacementPredictionResponse = {
  placement_probability: number;
  predicted_company: string;
  expected_package: number;
  confidence: number;
};

export type InterviewAnalyticsResponse = {
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  confidence_score: number;
  weak_areas: string[];
  recommended_questions: string[];
  recommended_topics: string[];
};

export type CodingAnalyticsResponse = {
  easy: number;
  medium: number;
  hard: number;
  accuracy: number;
  contest_rating: number;
  weekly_progress: Array<{ week: string; value: number }>;
};

export type CompanyRecommendationResponse = {
  recommended_companies: string[];
  eligibility_score: number[];
  missing_skills: string[][];
  priority_rank: number[];
};

export type SimulatePredictionPayload = {
  cgpa: number;
  coding_score: number;
  aptitude_score: number;
  resume_score: number;
  projects: number;
  internship: boolean;
  attendance: number;
};

export type SimulatePredictionResult = {
  placement_probability: number;
  predicted_company: string;
  expected_package: number;
  confidence: number;
  tier: string;
  recommendations: string[];
};

export type ExecuteCodePayload = {
  student_id: number;
  language: string;
  problem_id: string;
  code: string;
};

export type ExecuteCodeResult = {
  success: boolean;
  output: string;
  runtime_ms: number;
  tests_passed: number;
  total_tests: number;
  updated_coding_score: CodingAnalyticsResponse;
};

export type EvaluateInterviewPayload = {
  student_id: number;
  role: string;
  topic: string;
  question: string;
  user_answer: string;
};

export type EvaluateInterviewResult = {
  overall_score: number;
  technical_score: number;
  communication_score: number;
  problem_solving_score: number;
  confidence_score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  suggested_followup: string;
};

export type LiveFeedEvent = {
  id: string;
  timestamp: string;
  student_name: string;
  event_type: string;
  description: string;
  badge_tone: string;
};

export type CreateStudentPayload = {
  full_name: string;
  email: string;
  department?: string;
  cgpa: number;
  communication_score: number;
  attendance: number;
  password?: string;
};

export type UpdateStudentPayload = {
  full_name?: string;
  department?: string;
  cgpa?: number;
  communication_score?: number;
  attendance?: number;
};

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function getHealth() {
  return fetchJson<{ message: string }>('/api/v1/health');
}

export async function getDashboardMetrics() {
  return fetchJson<DashboardOverview>('/api/dashboard');
}

export async function getPublicStudents() {
  return fetchJson<StudentProfile[]>('/api/students');
}

export async function getStudentProfile(studentId: number) {
  return fetchJson<StudentProfileDetail>(`/api/students/${studentId}`);
}

export async function getSkillGap(studentId: number) {
  return fetchJson<SkillGapResponse>(`/api/skills/gap/${studentId}`);
}

export async function getResumeAnalysis(studentId: number) {
  return fetchJson<ResumeAnalysisResponse>(`/api/resume/${studentId}`);
}

export async function analyzeCustomResume(studentId: number, rawText: string) {
  return fetchJson<ResumeAnalysisResponse>('/api/resume/analyze', {
    method: 'POST',
    body: JSON.stringify({ student_id: studentId, raw_text: rawText }),
  });
}

export async function getPlacementPrediction(studentId: number) {
  return fetchJson<PlacementPredictionResponse>(`/api/prediction/${studentId}`);
}

export async function simulatePrediction(payload: SimulatePredictionPayload) {
  return fetchJson<SimulatePredictionResult>('/api/prediction/simulate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getInterviewAnalytics(studentId: number) {
  return fetchJson<InterviewAnalyticsResponse>(`/api/interview/${studentId}`);
}

export async function evaluateInterview(payload: EvaluateInterviewPayload) {
  return fetchJson<EvaluateInterviewResult>('/api/interview/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCodingAnalytics(studentId: number) {
  return fetchJson<CodingAnalyticsResponse>(`/api/coding/${studentId}`);
}

export async function executeCode(payload: ExecuteCodePayload) {
  return fetchJson<ExecuteCodeResult>('/api/coding/execute', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCompanyRecommendations(studentId: number) {
  return fetchJson<CompanyRecommendationResponse>(`/api/recommendation/${studentId}`);
}

export async function getLiveFeed() {
  return fetchJson<LiveFeedEvent[]>('/api/live-feed');
}

export async function createStudent(payload: CreateStudentPayload) {
  return fetchJson<StudentProfileDetail>('/api/students', {
    method: 'POST',
    body: JSON.stringify({ password: 'Password123!', ...payload }),
  });
}

export async function updateStudent(studentId: number, payload: UpdateStudentPayload) {
  return fetchJson<StudentProfileDetail>(`/api/students/${studentId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

