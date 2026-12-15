import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  AdminSettings,
  AuditLogDto,
  BackofficeChatMessageDto,
  BackofficeGroupDto,
  BackofficeUserDto,
  CreateSurveyQuestionRequest,
  GroupDto,
  HashtagTrendDto,
  ModerationItem,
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

  public activeUsersPercentage = computed(() => {
    const m = this.metrics();
    if (!m || m.totalUsers === 0) return '0%';
    return ((m.activeUsers / m.totalUsers) * 100).toFixed(1) + '%';
  });

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.refreshAll();
    }
  }

  public async refreshAll(): Promise<void> {
    this.isLoading.set(true);
    await Promise.allSettled([
      this.refreshMetrics(),
      this.refreshUsers(),
      this.refreshGroups(),
      this.refreshChatMessages(),
      this.refreshTrends(),
      this.refreshAuditLogs(),
      this.refreshSurveys()
    ]);
    this.isLoading.set(false);
  }

  public async refreshMetrics(): Promise<void> {
    try {
      const m = await firstValueFrom(
        this.http.get<PlatformMetricsDto>(`${this.API_BASE}/backoffice/metrics`)
      );
      this.metrics.set(m);
    } catch {
      // ignore if unauthenticated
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
          description: `${g.memberCount} members • ${g.chatMessageCount} chat messages • ${g.questionCount} Q&As`,
          membersCount: g.memberCount,
          lecturesCount: g.lectureCount,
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

  public updateUserRole(userId: string, newRole: UserRole): boolean {
    const list = this.users();
    const target = list.find(u => u.id === userId);
    if (!target) return false;
    target.role = newRole;
    this.users.set([...list]);
    return true;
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

  public toggleGroupSuspension(groupId: string): void {
    const list = this.groups();
    const target = list.find(g => g.id === groupId);
    if (target) {
      target.status = target.status === 'Active' ? 'Suspended' : 'Active';
      this.groups.set([...list]);
    }
  }

  public dismissModerationItem(itemId: string): void {
    this.moderationQueue.update(list =>
      list.map(m => (m.id === itemId ? { ...m, status: 'Dismissed' as const } : m))
    );
  }

  public async deleteModeratedContent(itemId: string): Promise<void> {
    const item = this.moderationQueue().find(m => m.id === itemId);
    if (!item) return;
    try {
      await firstValueFrom(
        this.http.delete(
          `${this.API_BASE}/backoffice/discussions/${item.targetType}/${item.targetId}?reason=${encodeURIComponent(item.flagReason)}`
        )
      );
      this.moderationQueue.update(list =>
        list.map(m => (m.id === itemId ? { ...m, status: 'Deleted' as const } : m))
      );
      await this.refreshAuditLogs();
    } catch {
      // ignore
    }
  }

  public async addSurveyQuestion(req: CreateSurveyQuestionRequest): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post(`${this.API_BASE}/backoffice/surveys/questions`, req)
      );
      await Promise.all([this.refreshSurveys(), this.refreshAuditLogs()]);
    } catch {
      // ignore
    }
  }

  public deleteSurveyQuestion(id: string): void {
    this.surveyQuestions.update(list => list.filter(q => q.id !== id));
  }

  public toggleGroupVerified(groupId: string): void {
    this.toggleGroupVerification(groupId);
  }

  public toggleGroupSuspended(groupId: string): void {
    this.toggleGroupSuspension(groupId);
  }

  public moderateItem(
    itemId: string,
    status: 'Dismissed' | 'Deleted',
    _reason?: string
  ): void {
    if (status === 'Dismissed') {
      this.dismissModerationItem(itemId);
    } else {
      this.deleteModeratedContent(itemId);
    }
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
