/**
 * Activa System Admin Backoffice — Domain & DTO Models
 * Conforms to ASP.NET Core BackofficeController DTOs
 */

export interface PlatformMetricsDto {
  totalUsers: number;
  activeUsers: number;
  totalGroups: number;
  totalLectures: number;
  totalQuestions: number;
  totalAnswers: number;
  totalReputationPoints: number;
  totalGroupMessages?: number;
  totalDirectConversations?: number;
  totalDirectMessages?: number;
  totalHashtags?: number;
  totalAttachments?: number;
  weeklyGrowth?: {
    usersPercent: string;
    questionsPercent: string;
    discussionsPercent: string;
  };
}

export type UserRole = 'SuperAdmin' | 'Group Admin' | 'Member';

export interface BackofficeUserDto {
  id: string;
  email: string;
  username?: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  reputationScore: number;
  isActive: boolean;
  hasCompletedOnboarding: boolean;
  createdAt: string;
  groupsCount?: number;
  questionsCount?: number;
  answersCount?: number;
  banReason?: string | null;
}

export interface BackofficeGroupDto {
  id: string;
  name: string;
  slug: string;
  categoryTag: string;
  joinPolicy: string;
  memberCount: number;
  lectureCount: number;
  questionCount: number;
  chatMessageCount: number;
  isArchived: boolean;
  createdAt: string;
  avatarUrl?: string | null;
  bannerUrl?: string | null;
  activityCount?: number;
  enabledModulesCount?: number;
}

export interface BackofficeChatMessageDto {
  id: string;
  groupId: string;
  groupName: string;
  senderId: string;
  senderName: string;
  senderUsername: string;
  senderAvatarUrl: string;
  body: string;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  createdAt: string;
}

export interface HashtagTrendDto {
  tag: string;
  displayTag: string;
  usageCount: number;
  lastUsedAt: string;
}

export interface AuditLogDto {
  id: string;
  userId?: string;
  userEmail?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValueJson?: string | null;
  newValueJson?: string | null;
  ipAddress?: string;
  createdAt: string;
}

export interface CreateSurveyOptionRequest {
  optionText: string;
  categoryTag: string;
  sortOrder: number;
}

export interface CreateSurveyQuestionRequest {
  questionText: string;
  questionType: 'SingleChoice' | 'MultiChoice' | 'Text';
  sortOrder: number;
  options: CreateSurveyOptionRequest[];
}

export interface SurveyQuestion extends CreateSurveyQuestionRequest {
  id: string;
}

export interface GroupDto {
  id: string;
  name: string;
  category: string;
  description: string;
  membersCount: number;
  lecturesCount: number;
  activitiesCount?: number;
  enabledModulesCount?: number;
  joinPolicy: 'Open' | 'ApprovalRequired';
  creatorName: string;
  creatorEmail: string;
  status: 'Active' | 'Suspended';
  isVerified: boolean;
  createdAt: string;
  topics: string[];
}

export interface ModerationReportDto {
  id: string;
  targetType: 'Question' | 'Answer' | 'ChatMessage';
  targetId: string;
  authorName: string;
  authorEmail: string;
  groupName: string;
  contentSnippet: string;
  flagReason: string;
  flaggedBy: string;
  status: 'Pending' | 'Dismissed' | 'Deleted';
  createdAt: string;
}

export interface ModerationItem {
  id: string;
  targetType: 'Question' | 'Answer' | 'ChatMessage';
  targetId: string;
  groupName: string;
  groupId: string;
  title?: string;
  bodyText: string;
  authorName: string;
  authorEmail: string;
  authorAvatar: string;
  flaggedBy: string;
  flagReason: string;
  flaggedAt: string;
  status: 'Pending' | 'Dismissed' | 'Deleted';
}

export interface ReputationWeights {
  questionAsked: number;
  answerSubmitted: number;
  answerAccepted: number;
  upvoteReceived: number;
  downvotePenalty: number;
}

export interface AdminSettings {
  apiUrl: string;
  useLiveApi: boolean;
  reputationWeights: ReputationWeights;
  platformName: string;
  maintenanceMode: boolean;
}

export interface PaginatedList<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface AiProviderOptionDto {
  name: string;
  defaultModel: string;
  endpoint: string;
  isFreeTier: boolean;
  zeroLocalRam: boolean;
  isConfigured: boolean;
  isActive: boolean;
  notes: string;
  isQuotaExhausted?: boolean;
  quotaCooldownUntil?: string | null;
  quotaStatusMessage?: string | null;
}

export interface AiSystemStatusDto {
  activeProvider: string;
  activeModel: string;
  hasApiKeyConfigured: boolean;
  zeroLocalRamMode: boolean;
  availableProviders: AiProviderOptionDto[];
  isFailoverActive: boolean;
  effectiveProvider?: string | null;
  failoverReason?: string | null;
  fallbackChain?: string[] | null;
  allCloudQuotasExhausted: boolean;
  registeredToolCount: number;
}

export interface BackofficeActivitySummaryDto {
  totalActivities: number;
  liveCount: number;
  draftCount: number;
  scheduledCount: number;
  closedCount: number;
  totalAttempts: number;
  avgScorePercent: number;
}

export interface BackofficeActivityItemDto {
  id: string;
  groupId: string;
  groupName: string;
  type: string;
  title: string;
  status: string;
  difficulty: string;
  pointsReward: number;
  questionCount: number;
  playerCount: number;
  attemptCount: number;
  isPrivate: boolean;
  createdAt: string;
}

export interface BackofficeActivitiesOverviewDto {
  summary: BackofficeActivitySummaryDto;
  items: BackofficeActivityItemDto[];
}

export interface BackofficeDailyEngagementDto {
  date: string;
  attempts: number;
  avgAccuracy: number;
  newUsers: number;
}

export interface BackofficeCategoryBreakdownDto {
  category: string;
  groupsCount: number;
  activitiesCount: number;
  attemptsCount: number;
}

export interface BackofficeTopCommunityDto {
  groupId: string;
  groupName: string;
  categoryTag: string;
  completions: number;
  avgAccuracy: number;
  activitiesCount: number;
}

export interface PlatformAnalyticsDto {
  overallAccuracyPercent: number;
  activeRetentionRatePercent: number;
  totalCompetitiveAttempts: number;
  totalTeamBattles: number;
  dailyTrend: BackofficeDailyEngagementDto[];
  categoryBreakdown: BackofficeCategoryBreakdownDto[];
  topCommunities: BackofficeTopCommunityDto[];
}
