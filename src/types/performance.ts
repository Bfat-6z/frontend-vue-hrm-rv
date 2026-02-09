/**
 * @file performance.ts
 * @description TypeScript interfaces for Performance Management domain
 * @author Senior Frontend Engineer
 * @created 2024
 */

/**
 * Performance review model
 */
export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  reviewerId: string;
  reviewerName: string;
  reviewPeriod: string;
  reviewDate: string;
  overallScore: number;
  scores: PerformanceScore[];
  strengths: string[];
  areasForImprovement: string[];
  goals: Goal[];
  comments: string;
  status: ReviewStatus;
  acknowledgedAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Individual performance score
 */
export interface PerformanceScore {
  category: string;
  categoryName: string;
  weight: number;
  score: number;
  maxScore: number;
  comments?: string;
}

/**
 * Goal model
 */
export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  description: string;
  category: GoalCategory;
  priority: GoalPriority;
  startDate: string;
  endDate: string;
  progress: number;
  status: GoalStatus;
  completionDate?: string;
  feedback?: string;
  keyResults: KeyResult[];
  createdAt: string;
  updatedAt: string;
}

/**
 * Key result for OKR
 */
export interface KeyResult {
  id: string;
  goalId: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  progress: number;
  status: KeyResultStatus;
}

/**
 * Performance feedback
 */
export interface PerformanceFeedback {
  id: string;
  fromUserId: string;
  toUserId: string;
  type: FeedbackType;
  content: string;
  isAnonymous: boolean;
  createdAt: string;
}

/**
 * Skills assessment
 */
export interface SkillsAssessment {
  employeeId: string;
  skills: SkillRating[];
  overallRating: number;
  assessedBy: string;
  assessmentDate: string;
}

/**
 * Individual skill rating
 */
export interface SkillRating {
  skillName: string;
  category: string;
  selfRating: number;
  managerRating?: number;
  averageRating: number;
  comments?: string;
}

/**
 * Performance statistics
 */
export interface PerformanceStats {
  averageScore: number;
  topPerformers: number;
  improvementNeeded: number;
  goalsCompleted: number;
  goalsInProgress: number;
  averageGoalProgress: number;
}

/**
 * Review status enum
 */
export enum ReviewStatus {
  DRAFT = 'draft',
  SELF_REVIEW = 'self_review',
  MANAGER_REVIEW = 'manager_review',
  CALIBRATION = 'calibration',
  COMPLETED = 'completed',
  ACKNOWLEDGED = 'acknowledged'
}

/**
 * Goal category enum
 */
export enum GoalCategory {
  PERFORMANCE = 'performance',
  DEVELOPMENT = 'development',
  PROJECT = 'project',
  TEAM = 'team',
  COMPANY = 'company'
}

/**
 * Goal priority enum
 */
export enum GoalPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

/**
 * Goal status enum
 */
export enum GoalStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  AT_RISK = 'at_risk',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

/**
 * Key result status enum
 */
export enum KeyResultStatus {
  NOT_STARTED = 'not_started',
  ON_TRACK = 'on_track',
  AT_RISK = 'at_risk',
  COMPLETED = 'completed'
}

/**
 * Feedback type enum
 */
export enum FeedbackType {
  PRAISE = 'praise',
  CONSTRUCTIVE = 'constructive',
  SUGGESTION = 'suggestion'
}

/**
 * Performance filter options
 */
export interface PerformanceFilter {
  employeeId?: string;
  departmentId?: string;
  reviewPeriod?: string;
  status?: ReviewStatus;
  minScore?: number;
  maxScore?: number;
}

/**
 * Performance trend data
 */
export interface PerformanceTrend {
  employeeId: string;
  periods: TrendPeriod[];
  averageScore: number;
  trend: 'up' | 'down' | 'stable';
}

/**
 * Individual trend period
 */
export interface TrendPeriod {
  period: string;
  score: number;
}








