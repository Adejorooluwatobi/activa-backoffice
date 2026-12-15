/**
 * Activa System Admin Backoffice — REST API Client
 * Wraps /api/v1/backoffice endpoints with automatic fallback to adminStore
 */

class AdminApiClient {
  constructor() {
    this.store = window.adminStore;
    this.token = localStorage.getItem('activa_jwt_token') || null;
  }

  getBaseUrl() {
    return this.store ? this.store.getSettings().apiUrl : 'http://localhost:5000';
  }

  isLiveMode() {
    return this.store ? this.store.getSettings().useLiveApi : false;
  }

  getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    return headers;
  }

  async getMetrics() {
    if (this.isLiveMode()) {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/metrics`, {
          headers: this.getHeaders()
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('API call failed, falling back to local store', err);
      }
    }
    return this.store.getMetrics();
  }

  async getUsers(search = '', isActive = null, pageNumber = 1, pageSize = 20) {
    if (this.isLiveMode()) {
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (isActive !== null) params.append('isActive', isActive);
        params.append('pageNumber', pageNumber);
        params.append('pageSize', pageSize);

        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/users?${params.toString()}`, {
          headers: this.getHeaders()
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('API call failed, falling back to local store', err);
      }
    }
    const status = isActive === null ? 'all' : (isActive ? 'active' : 'banned');
    const users = this.store.getUsers(search, 'all', status);
    return {
      items: users,
      pageNumber: 1,
      totalPages: 1,
      totalCount: users.length,
      hasPreviousPage: false,
      hasNextPage: false
    };
  }

  async banUser(userId, reason) {
    if (this.isLiveMode()) {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/users/${userId}/ban`, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify({ reason })
        });
        if (res.ok) return true;
      } catch (err) {
        console.warn('API ban failed, falling back to local store', err);
      }
    }
    return this.store.banUser(userId, reason);
  }

  async unbanUser(userId) {
    if (this.isLiveMode()) {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/users/${userId}/unban`, {
          method: 'POST',
          headers: this.getHeaders()
        });
        if (res.ok) return true;
      } catch (err) {
        console.warn('API unban failed, falling back to local store', err);
      }
    }
    return this.store.unbanUser(userId);
  }

  async getAuditLogs(entityType = null, action = null, pageNumber = 1, pageSize = 25) {
    if (this.isLiveMode()) {
      try {
        const params = new URLSearchParams();
        if (entityType) params.append('entityType', entityType);
        if (action) params.append('action', action);
        params.append('pageNumber', pageNumber);
        params.append('pageSize', pageSize);

        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/audit-logs?${params.toString()}`, {
          headers: this.getHeaders()
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('API audit-logs failed, falling back to local store', err);
      }
    }
    const logs = this.store.getAuditLogs(entityType || 'all', action || 'all');
    return {
      items: logs,
      pageNumber: 1,
      totalPages: 1,
      totalCount: logs.length,
      hasPreviousPage: false,
      hasNextPage: false
    };
  }

  async createSurveyQuestion(request) {
    if (this.isLiveMode()) {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/surveys/questions`, {
          method: 'POST',
          headers: this.getHeaders(),
          body: JSON.stringify(request)
        });
        if (res.ok) return await res.json();
      } catch (err) {
        console.warn('API create survey failed, falling back to local store', err);
      }
    }
    return this.store.addSurveyQuestion(request);
  }

  async moderateItem(targetType, targetId, reason = 'Inappropriate content') {
    if (this.isLiveMode()) {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/discussions/${targetType}/${targetId}?reason=${encodeURIComponent(reason)}`, {
          method: 'DELETE',
          headers: this.getHeaders()
        });
        if (res.ok) return true;
      } catch (err) {
        console.warn('API moderation failed, falling back to local store', err);
      }
    }
    return this.store.moderateItem(targetId, 'Deleted', reason);
  }

  async testConnection() {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${this.getBaseUrl()}/api/v1/backoffice/metrics`, {
        signal: controller.signal,
        headers: this.getHeaders()
      });
      clearTimeout(id);
      return res.ok;
    } catch {
      return false;
    }
  }
}

window.adminApi = new AdminApiClient();
