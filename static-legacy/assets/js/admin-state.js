/**
 * Activa System Admin Backoffice — Reactive State Store
 * Persists changes in localStorage and provides pub/sub reactivity
 */

class AdminStateStore {
  constructor() {
    this.STORAGE_KEY = 'activa_backoffice_state_v1';
    this.listeners = [];
    this.data = this.loadState();
  }

  loadState() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to parse localStorage for admin state, resetting.', e);
    }
    const initial = JSON.parse(JSON.stringify(ADMIN_INITIAL_DATA));
    this.saveState(initial);
    return initial;
  }

  saveState(stateToSave = this.data) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('LocalStorage save error:', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(fn => {
      try { fn(this.data); } catch (e) { console.error('Admin listener error:', e); }
    });
  }

  resetToDefaults() {
    const initial = JSON.parse(JSON.stringify(ADMIN_INITIAL_DATA));
    this.data = initial;
    this.saveState(initial);
  }

  // --- Current SuperAdmin ---
  getCurrentAdmin() {
    return this.data.currentAdmin;
  }

  // --- Metrics ---
  getMetrics() {
    return this.data.metrics;
  }

  // --- Users Governance ---
  getUsers(search = '', role = 'all', status = 'all') {
    return this.data.users.filter(u => {
      const matchSearch = !search || 
        u.fullName.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = role === 'all' || u.role === role;
      const matchStatus = status === 'all' || 
        (status === 'active' && u.isActive) || 
        (status === 'banned' && !u.isActive);
      return matchSearch && matchRole && matchStatus;
    });
  }

  getUserById(id) {
    return this.data.users.find(u => u.id === id);
  }

  banUser(userId, reason) {
    const user = this.getUserById(userId);
    if (!user) return false;

    const oldState = { isActive: user.isActive, banReason: user.banReason };
    user.isActive = false;
    user.banReason = reason || 'Violation of platform community standards';

    this.logAudit({
      action: 'UserBanned',
      entityType: 'User',
      entityId: user.id,
      oldValueJson: JSON.stringify(oldState, null, 2),
      newValueJson: JSON.stringify({ isActive: false, banReason: user.banReason }, null, 2)
    });

    this.data.metrics.activeUsers = Math.max(0, this.data.metrics.activeUsers - 1);
    this.saveState();
    return true;
  }

  unbanUser(userId) {
    const user = this.getUserById(userId);
    if (!user) return false;

    const oldState = { isActive: user.isActive, banReason: user.banReason };
    user.isActive = true;
    user.banReason = null;

    this.logAudit({
      action: 'UserUnbanned',
      entityType: 'User',
      entityId: user.id,
      oldValueJson: JSON.stringify(oldState, null, 2),
      newValueJson: JSON.stringify({ isActive: true, banReason: null }, null, 2)
    });

    this.data.metrics.activeUsers += 1;
    this.saveState();
    return true;
  }

  updateUserRole(userId, newRole) {
    const user = this.getUserById(userId);
    if (!user) return false;

    const oldRole = user.role;
    user.role = newRole;

    this.logAudit({
      action: 'RoleElevated',
      entityType: 'User',
      entityId: user.id,
      oldValueJson: JSON.stringify({ role: oldRole }, null, 2),
      newValueJson: JSON.stringify({ role: newRole }, null, 2)
    });

    this.saveState();
    return true;
  }

  // --- Platform Groups ---
  getGroups(search = '', category = 'all', status = 'all') {
    return this.data.groups.filter(g => {
      const matchSearch = !search || 
        g.name.toLowerCase().includes(search.toLowerCase()) || 
        g.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = category === 'all' || g.category === category;
      const matchStatus = status === 'all' || g.status === status;
      return matchSearch && matchCategory && matchStatus;
    });
  }

  toggleGroupVerified(groupId) {
    const group = this.data.groups.find(g => g.id === groupId);
    if (!group) return false;

    group.isVerified = !group.isVerified;
    this.logAudit({
      action: group.isVerified ? 'GroupVerified' : 'GroupUnverified',
      entityType: 'Group',
      entityId: group.id,
      oldValueJson: JSON.stringify({ isVerified: !group.isVerified }),
      newValueJson: JSON.stringify({ isVerified: group.isVerified })
    });
    this.saveState();
    return true;
  }

  toggleGroupSuspended(groupId) {
    const group = this.data.groups.find(g => g.id === groupId);
    if (!group) return false;

    group.status = (group.status === 'Active') ? 'Suspended' : 'Active';
    this.logAudit({
      action: group.status === 'Suspended' ? 'GroupSuspended' : 'GroupReactivated',
      entityType: 'Group',
      entityId: group.id,
      oldValueJson: JSON.stringify({ status: group.status === 'Suspended' ? 'Active' : 'Suspended' }),
      newValueJson: JSON.stringify({ status: group.status })
    });
    this.saveState();
    return true;
  }

  // --- Moderation Queue ---
  getModerationQueue(status = 'Pending') {
    return this.data.moderationQueue.filter(m => status === 'all' || m.status === status);
  }

  moderateItem(modId, action, reason = '') {
    const item = this.data.moderationQueue.find(m => m.id === modId);
    if (!item) return false;

    item.status = action; // 'Dismissed' or 'Deleted'

    this.logAudit({
      action: action === 'Deleted' ? 'DiscussionItemDeleted' : 'DiscussionItemDismissed',
      entityType: item.targetType,
      entityId: item.targetId,
      oldValueJson: JSON.stringify({ status: 'Reported', itemTitle: item.title }),
      newValueJson: JSON.stringify({ status: action, reason: reason || 'SuperAdmin moderation decision' })
    });

    this.saveState();
    return true;
  }

  // --- Survey Questions & Recommendations ---
  getSurveyQuestions() {
    return this.data.surveyQuestions.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  addSurveyQuestion({ questionText, questionType, sortOrder, options }) {
    const newQuestion = {
      id: 'sq-' + Date.now(),
      questionText,
      questionType: questionType || 'SingleChoice',
      sortOrder: Number(sortOrder) || (this.data.surveyQuestions.length + 1),
      options: options.map((opt, idx) => ({
        optionText: opt.optionText,
        categoryTag: opt.categoryTag || 'General',
        sortOrder: idx + 1
      }))
    };

    this.data.surveyQuestions.push(newQuestion);

    this.logAudit({
      action: 'SurveyQuestionCreated',
      entityType: 'SurveyQuestion',
      entityId: newQuestion.id,
      oldValueJson: null,
      newValueJson: JSON.stringify(newQuestion, null, 2)
    });

    this.saveState();
    return newQuestion;
  }

  deleteSurveyQuestion(questionId) {
    const idx = this.data.surveyQuestions.findIndex(q => q.id === questionId);
    if (idx === -1) return false;

    const removed = this.data.surveyQuestions.splice(idx, 1)[0];
    this.logAudit({
      action: 'SurveyQuestionDeleted',
      entityType: 'SurveyQuestion',
      entityId: questionId,
      oldValueJson: JSON.stringify(removed, null, 2),
      newValueJson: null
    });

    this.saveState();
    return true;
  }

  // --- Audit Logs ---
  getAuditLogs(entityType = 'all', action = 'all') {
    return this.data.auditLogs.filter(log => {
      const matchEntity = entityType === 'all' || log.entityType === entityType;
      const matchAction = action === 'all' || log.action === action;
      return matchEntity && matchAction;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  logAudit({ action, entityType, entityId, oldValueJson = null, newValueJson = null }) {
    const admin = this.getCurrentAdmin();
    const entry = {
      id: 'aud-' + Date.now(),
      userId: admin.id,
      userEmail: admin.email,
      action,
      entityType,
      entityId,
      oldValueJson,
      newValueJson,
      ipAddress: '192.168.1.104',
      createdAt: new Date().toISOString()
    };

    this.data.auditLogs.unshift(entry);
    // Keep max 200 logs in storage
    if (this.data.auditLogs.length > 200) {
      this.data.auditLogs.pop();
    }
  }

  // --- Settings ---
  getSettings() {
    return this.data.settings;
  }

  updateSettings(partial) {
    this.data.settings = { ...this.data.settings, ...partial };
    this.saveState();
    return this.data.settings;
  }
}

window.adminStore = new AdminStateStore();
