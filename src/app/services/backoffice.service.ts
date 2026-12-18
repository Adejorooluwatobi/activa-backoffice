import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  AdminSettings,
  AiSystemStatusDto,
  AuditLogDto,
  BackofficeActivitiesOverviewDto,
  BackofficeActivityItemDto,
  BackofficeActivitySummaryDto,
  BackofficeChatMessageDto,
  BackofficeGroupDto,
  BackofficeUserDto,
  CreateSurveyQuestionRequest,
  GroupDto,
  HashtagTrendDto,
  ModerationItem,
  ModerationReportDto,
  PlatformAnalyticsDto,
  PlatformMetricsDto,
  SurveyQuestion,
  UserRole
} from '../models/backoffice.models';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

interface PaginatedResponse<T> {
  items: T[];
  pageNumber: number;
  totalPages: number;
  totalCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class BackofficeService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);

  private readonly API_BASE = environment.apiUrl;

  // Live Signals (zero mock data)
  public metrics = signal<PlatformMetricsDto>({
    totalUsers: 0,
    activeUsers: 0,
    totalGroups: 0,
    totalLectures: 0,
    totalQuestions: 0,
    totalAnswers: 0,
    totalReputationPoints: 0,
    totalGroupMessages: 0,
    totalDirectConversations: 0,
    totalDirectMessages: 0,
    totalHashtags: 0,
    totalAttachments: 0
  });

  public users = signal<BackofficeUserDto[]>([]);
  public groups = signal<GroupDto[]>([]);
  public backofficeGroups = signal<BackofficeGroupDto[]>([]);
  public chatMessages = signal<BackofficeChatMessageDto[]>([]);
  public trends = signal<HashtagTrendDto[]>([]);
  public moderationQueue = signal<ModerationItem[]>([]);
  public surveyQuestions = signal<SurveyQuestion[]>([]);
  public auditLogs = signal<AuditLogDto[]>([]);
  public aiStatus = signal<AiSystemStatusDto | null>(null);
  public activitySummary = signal<BackofficeActivitySummaryDto>({
    totalActivities: 0,
    liveCount: 0,
    draftCount: 0,
    scheduledCount: 0,
    closedCount: 0,
    totalAttempts: 0,
    avgScorePercent: 0
  });
  public activities = signal<BackofficeActivityItemDto[]>([]);
  public analytics = signal<PlatformAnalyticsDto | null>(null);
  public isLoading = signal<boolean>(false);

  public settings = signal<AdminSettings>({
    useLiveApi: true,
    apiUrl: environment.apiUrl,
    platformName: 'Activa Platform',
    maintenanceMode: false,
    reputationWeights: {
      questionAsked: 2,
      answerSubmitted: 5,
      answerAccepted: 15,
      upvoteReceived: 10,
      downvotePenalty: -2
    }
  });

  public pendingModerationCount = computed(() =>
    this.moderationQueue().filter(m => m.status === 'Pending').length
  );

  public lastError = signal<string | null>(null);
  private inFlightRefresh: Promise<void> | null = null;

  public activeUsersPercentage = computed(() => {
    const m = this.metrics();
    if (!m || m.totalUsers === 0) return '0%';
    return ((m.activeUsers / m.totalUsers) * 100).toFixed(1) + '%';
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      void this.refreshAll();
    }
  }

  public resolveAttachmentUrl(url?: string | null): string {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    return `${environment.apiOrigin}${url.startsWith('/') ? '' : '/'}${url}`;
  }

  public async refreshAll(): Promise<void> {
    if (this.inFlightRefresh) {
      return this.inFlightRefresh;
    }

    this.isLoading.set(true);
    this.lastError.set(null);
    this.inFlightRefresh = Promise.allSettled([
      this.refreshMetrics(),
      this.refreshUsers(),
      this.refreshGroups(),
      this.refreshChatMessages(),
      this.refreshTrends(),
      this.refreshModerationQueue(),
      this.refreshAuditLogs(),
      this.refreshSurveys(),
      this.refreshAiStatus(),
      this.refreshActivities(),
      this.refreshAnalytics()
    ]).then(() => {
      this.isLoading.set(false);
      this.inFlightRefresh = null;
    });

    return this.inFlightRefresh;
  }

  public async refreshMetrics(): Promise<void> {
    try {
      const m = await firstValueFrom(
        this.http.get<PlatformMetricsDto>(`${this.API_BASE}/backoffice/metrics`)
      );
      this.metrics.set(m);
    } catch {
      this.lastError.set('Unable to load live platform metrics from the API.');
    }
  }

  public async refreshAnalytics(): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.get<PlatformAnalyticsDto>(`${this.API_BASE}/backoffice/analytics`)
      );
      this.analytics.set(data);
    } catch {
      // ignore if endpoint unavailable
    }
  }

  public async refreshUsers(search = ''): Promise<void> {
    try {
      const q = search ? `&search=${encodeURIComponent(search)}` : '';
      const res = await firstValueFrom(
        this.http.get<PaginatedResponse<BackofficeUserDto>>(
          `${this.API_BASE}/backoffice/users?pageNumber=1&pageSize=50${q}`
        )
      );
      this.users.set(res.items || []);
    } catch {
      // ignore
    }
  }

  public async refreshGroups(): Promise<void> {
    try {
      const list = await firstValueFrom(
        this.http.get<BackofficeGroupDto[]>(`${this.API_BASE}/backoffice/groups`)
      );
      this.backofficeGroups.set(list || []);
      this.groups.set(
        (list || []).map(g => ({
          id: g.id,
          name: g.name,
          category: g.categoryTag,
          description: `${g.memberCount} members • ${g.activityCount ?? 0} activities • ${g.enabledModulesCount ?? 0} modules`,
          membersCount: g.memberCount,
          lecturesCount: g.lectureCount,
          activitiesCount: g.activityCount ?? 0,
          enabledModulesCount: g.enabledModulesCount ?? 0,
          joinPolicy: g.joinPolicy === 'ApprovalRequired' ? 'ApprovalRequired' : 'Open',
          creatorName: 'Community Admin',
          creatorEmail: '',
          status: g.isArchived ? 'Suspended' : 'Active',
          isVerified: !g.isArchived,
          createdAt: g.createdAt,
          topics: [g.categoryTag]
        }))
      );
    } catch {
      // ignore
    }
  }

  public async refreshChatMessages(groupId = '', search = ''): Promise<void> {
    try {
      const params = new URLSearchParams({ take: '60' });
      if (groupId) params.set('groupId', groupId);
      if (search) params.set('search', search);
      const list = await firstValueFrom(
        this.http.get<BackofficeChatMessageDto[]>(
          `${this.API_BASE}/backoffice/chat-messages?${params.toString()}`
        )
      );
      this.chatMessages.set(list || []);
    } catch {
      // ignore
    }
  }

  public async refreshTrends(): Promise<void> {
    try {
      const list = await firstValueFrom(
        this.http.get<HashtagTrendDto[]>(`${this.API_BASE}/backoffice/trends`)
      );
      this.trends.set(list || []);
    } catch {
      // ignore
    }
  }

  public async refreshAuditLogs(): Promise<void> {
    try {
      const res = await firstValueFrom(
        this.http.get<PaginatedResponse<AuditLogDto>>(
          `${this.API_BASE}/backoffice/audit-logs?pageNumber=1&pageSize=30`
        )
      );
      this.auditLogs.set(res.items || []);
    } catch {
      // ignore
    }
  }

  public async refreshModerationQueue(): Promise<void> {
    try {
      const list = await firstValueFrom(
        this.http.get<ModerationReportDto[]>(`${this.API_BASE}/backoffice/moderation`)
      );
      this.moderationQueue.set(
        (list || []).map(r => ({
          id: r.id,
          targetType: r.targetType,
          targetId: r.targetId,
          groupName: r.groupName,
          groupId: '',
          bodyText: r.contentSnippet,
          authorName: r.authorName,
          authorEmail: r.authorEmail,
          authorAvatar: '',
          flaggedBy: r.flaggedBy,
          flagReason: r.flagReason,
          flaggedAt: r.createdAt,
          status: r.status
        }))
      );
    } catch {
      // ignore if endpoint unavailable
    }
  }

  public async refreshSurveys(): Promise<void> {
    try {
      const list = await firstValueFrom(
        this.http.get<SurveyQuestion[]>(`${this.API_BASE}/onboarding/survey`)
      );
      this.surveyQuestions.set(list || []);
    } catch {
      // ignore
    }
  }

  public async refreshAiStatus(): Promise<void> {
    try {
      const status = await firstValueFrom(
        this.http.get<AiSystemStatusDto>(`${this.API_BASE}/ai/status`)
      );
      this.aiStatus.set(status);
    } catch {
      // ignore
    }
  }

  public async resetAiFailover(): Promise<boolean> {
    try {
      const status = await firstValueFrom(
        this.http.post<AiSystemStatusDto>(`${this.API_BASE}/ai/failover/reset`, {})
      );
      this.aiStatus.set(status);
      return true;
    } catch {
      return false;
    }
  }

  public async refreshActivities(search = '', status = 'All'): Promise<void> {
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (status && status !== 'All') params.set('status', status);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const overview = await firstValueFrom(
        this.http.get<BackofficeActivitiesOverviewDto>(`${this.API_BASE}/backoffice/activities${qs}`)
      );
      if (overview?.summary) this.activitySummary.set(overview.summary);
      this.activities.set(overview?.items || []);
    } catch {
      // ignore
    }
  }

  public async closeActivity(activityId: string, reason = 'Closed by SuperAdmin'): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/activities/${activityId}/close`, { reason })
      );
      await Promise.all([this.refreshActivities(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteActivityOversight(activityId: string, reason = 'Removed by SuperAdmin'): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(
          `${this.API_BASE}/backoffice/activities/${activityId}?reason=${encodeURIComponent(reason)}`
        )
      );
      await Promise.all([this.refreshActivities(), this.refreshGroups(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  // --- Live Governance Mutations ---
  public async banUser(userId: string, reason: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/users/${userId}/ban`, { reason })
      );
      await Promise.all([this.refreshUsers(), this.refreshMetrics(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async unbanUser(userId: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/users/${userId}/unban`, {})
      );
      await Promise.all([this.refreshUsers(), this.refreshMetrics(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async updateUserRole(userId: string, newRole: UserRole): Promise<boolean> {
    const apiRole = newRole === 'SuperAdmin' ? 'SuperAdmin' : 'Member';
    try {
      await firstValueFrom(
        this.http.put(`${this.API_BASE}/backoffice/users/${userId}/role`, { role: apiRole })
      );
      await Promise.all([this.refreshUsers(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteChatMessage(messageId: string, reason = 'Moderated by SuperAdmin'): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(
          `${this.API_BASE}/backoffice/chat-messages/${messageId}?reason=${encodeURIComponent(reason)}`
        )
      );
      this.chatMessages.update(list => list.filter(m => m.id !== messageId));
      await Promise.all([this.refreshMetrics(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteTrend(tag: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(`${this.API_BASE}/backoffice/trends/${encodeURIComponent(tag)}`)
      );
      this.trends.update(list => list.filter(t => t.tag !== tag));
      await Promise.all([this.refreshMetrics(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public toggleGroupVerification(groupId: string): void {
    const list = this.groups();
    const target = list.find(g => g.id === groupId);
    if (target) {
      target.isVerified = !target.isVerified;
      this.groups.set([...list]);
    }
  }

  public async toggleGroupSuspension(groupId: string): Promise<boolean> {
    const group = this.groups().find(g => g.id === groupId);
    if (!group) return false;
    const action = group.status === 'Active' ? 'archive' : 'unarchive';
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/groups/${groupId}/${action}`, {})
      );
      await Promise.all([this.refreshGroups(), this.refreshMetrics(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async dismissModerationItem(itemId: string, reason?: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/moderation/${itemId}/dismiss`, {
          reason: reason || 'Content deemed within community guidelines'
        })
      );
      await Promise.all([this.refreshModerationQueue(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteModeratedContent(itemId: string, customReason?: string): Promise<boolean> {
    const item = this.moderationQueue().find(m => m.id === itemId);
    if (!item) return false;
    const reason = (customReason || item.flagReason || 'Policy violation').trim();
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/moderation/${itemId}/delete`, { reason })
      );
      await Promise.all([
        this.refreshModerationQueue(),
        this.refreshChatMessages(),
        this.refreshMetrics(),
        this.refreshAuditLogs()
      ]);
      return true;
    } catch {
      return false;
    }
  }

  public async addSurveyQuestion(req: CreateSurveyQuestionRequest): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/surveys/questions`, req)
      );
      await Promise.all([this.refreshSurveys(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public async deleteSurveyQuestion(id: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(`${this.API_BASE}/backoffice/surveys/questions/${id}`)
      );
      await Promise.all([this.refreshSurveys(), this.refreshAuditLogs()]);
      return true;
    } catch {
      return false;
    }
  }

  public toggleGroupVerified(groupId: string): void {
    this.toggleGroupVerification(groupId);
  }

  public async toggleGroupSuspended(groupId: string): Promise<boolean> {
    return this.toggleGroupSuspension(groupId);
  }

  public async moderateItem(
    itemId: string,
    status: 'Dismissed' | 'Deleted',
    reason?: string
  ): Promise<boolean> {
    if (status === 'Dismissed') {
      return this.dismissModerationItem(itemId, reason);
    }
    return this.deleteModeratedContent(itemId, reason);
  }

  public updateSettings(newSettings: Partial<AdminSettings>): void {
    this.settings.update(curr => ({ ...curr, ...newSettings }));
  }

  public async pingApi(): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.get(`${this.settings().apiUrl}/social/trends?take=1`)
      );
      return true;
    } catch {
      return false;
    }
  }

  public persist(): void {
    // Live PostgreSQL state; no local mock persistence needed
  }

  public resetToDefaults(): void {
    this.refreshAll();
  }

  public resetToDefaultData(): void {
    this.refreshAll();
  }
}
