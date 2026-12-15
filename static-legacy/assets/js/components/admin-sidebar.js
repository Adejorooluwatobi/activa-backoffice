/**
 * Activa System Admin Backoffice — Navigation Sidebar Component
 * Supports Collapsible Mini-Rail (w-18 vs w-64), Mobile Drawer, and Active Highlighting
 */

class AdminSidebarComponent {
  constructor() {
    this.store = window.adminStore;
    this.currentPage = this.detectCurrentPage();
    this.isCollapsed = localStorage.getItem('activa_admin_sidebar_collapsed') === 'true';
    this.isMobileOpen = false;
    this.init();
  }

  detectCurrentPage() {
    const path = window.location.pathname.toLowerCase();
    if (path.includes('user')) return 'users';
    if (path.includes('group')) return 'groups';
    if (path.includes('moderation')) return 'moderation';
    if (path.includes('survey')) return 'surveys';
    if (path.includes('audit')) return 'audit-logs';
    if (path.includes('setting')) return 'settings';
    return 'dashboard';
  }

  init() {
    const target = document.getElementById('admin-sidebar');
    if (!target) return;

    this.render(target);
    this.bindShortcuts();

    if (this.store) {
      this.store.subscribe(() => this.render(target));
    }
  }

  toggle() {
    if (window.innerWidth < 768) {
      this.toggleMobileDrawer();
    } else {
      this.isCollapsed = !this.isCollapsed;
      localStorage.setItem('activa_admin_sidebar_collapsed', this.isCollapsed);
      const target = document.getElementById('admin-sidebar');
      if (target) this.render(target);
    }
  }

  toggleMobileDrawer(force = null) {
    const overlay = document.getElementById('adminMobileDrawerOverlay');
    const panel = document.getElementById('adminMobileDrawerPanel');
    const backdrop = document.getElementById('adminMobileDrawerBackdrop');
    if (!overlay || !panel || !backdrop) return;

    this.isMobileOpen = (force !== null) ? force : !this.isMobileOpen;

    if (this.isMobileOpen) {
      overlay.classList.remove('hidden');
      setTimeout(() => {
        backdrop.classList.remove('opacity-0');
        backdrop.classList.add('opacity-100');
        panel.classList.remove('-translate-x-full');
        panel.classList.add('translate-x-0');
      }, 10);
    } else {
      backdrop.classList.remove('opacity-100');
      backdrop.classList.add('opacity-0');
      panel.classList.remove('translate-x-0');
      panel.classList.add('-translate-x-full');
      setTimeout(() => overlay.classList.add('hidden'), 250);
    }
  }

  bindShortcuts() {
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        this.toggle();
      }
    });
  }

  render(target) {
    const page = this.currentPage;
    const isCollapsed = this.isCollapsed;
    const metrics = this.store ? this.store.getMetrics() : { totalUsers: 1485 };
    const pendingModCount = this.store ? this.store.getModerationQueue('Pending').length : 0;

    const sections = [
      {
        title: 'Overview',
        items: [
          { id: 'dashboard', href: 'index.html', label: 'Platform Dashboard', icon: 'fa-chart-pie', color: 'text-blue-500' }
        ]
      },
      {
        title: 'Platform Governance',
        items: [
          { id: 'users', href: 'users.html', label: 'User Directory', icon: 'fa-users-gear', color: 'text-indigo-500', badge: metrics.totalUsers },
          { id: 'groups', href: 'groups.html', label: 'Groups Oversight', icon: 'fa-people-roof', color: 'text-emerald-500' }
        ]
      },
      {
        title: 'Trust & Safety',
        items: [
          { id: 'moderation', href: 'moderation.html', label: 'Moderation Queue', icon: 'fa-shield-halved', color: 'text-rose-500', badge: pendingModCount ? `${pendingModCount}` : null, badgeColor: 'bg-rose-500 text-white' }
        ]
      },
      {
        title: 'Onboarding Engine',
        items: [
          { id: 'surveys', href: 'surveys.html', label: 'Survey & Taxonomy', icon: 'fa-clipboard-question', color: 'text-amber-500' }
        ]
      },
      {
        title: 'Compliance & System',
        items: [
          { id: 'audit-logs', href: 'audit-logs.html', label: 'Security Audit Logs', icon: 'fa-list-check', color: 'text-cyan-500' },
          { id: 'settings', href: 'settings.html', label: 'System Settings', icon: 'fa-sliders', color: 'text-slate-400' }
        ]
      }
    ];

    target.innerHTML = `
      <!-- Desktop Sidebar -->
      <aside id="desktopAdminSidebar" 
             class="border-r theme-sidebar flex flex-col justify-between hidden md:flex shrink-0 transition-all duration-300 ${isCollapsed ? 'w-18' : 'w-64'}">
        
        <div class="p-3 ${isCollapsed ? 'space-y-4 text-center' : 'space-y-5'} overflow-y-auto">
          
          <!-- Dock Controls -->
          <div class="flex items-center ${isCollapsed ? 'justify-center' : 'justify-between px-2'} mb-1">
            ${!isCollapsed ? `
              <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SuperAdmin Rail</span>
            ` : ''}
            
            <button onclick="window.adminSidebar.toggle()" 
                    class="p-1.5 rounded-xl theme-surface border hover:border-slate-400 dark:hover:border-slate-600 theme-text-primary transition hover-lift"
                    title="${isCollapsed ? 'Expand Sidebar (Ctrl+B)' : 'Collapse to Mini-Rail (Ctrl+B)'}">
              <i class="fa-solid ${isCollapsed ? 'fa-angles-right text-purple-500' : 'fa-angles-left text-slate-400'} text-xs"></i>
            </button>
          </div>

          <!-- Navigation Sections -->
          <nav class="space-y-4">
            ${sections.map(sec => `
              <div class="space-y-1">
                ${!isCollapsed ? `
                  <div class="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    ${sec.title}
                  </div>
                ` : `
                  <div class="h-px bg-slate-200 dark:bg-slate-800 my-2"></div>
                `}
                
                ${sec.items.map(item => {
                  const isActive = page === item.id;
                  if (isCollapsed) {
                    return `
                      <a href="${item.href}" 
                         title="${item.label}${item.badge ? ' (' + item.badge + ')' : ''}"
                         class="w-11 h-11 mx-auto flex items-center justify-center rounded-2xl transition hover-lift relative ${isActive ? 'bg-purple-600/15 text-purple-600 dark:text-purple-300 border border-purple-500/40 shadow-sm' : 'theme-text-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'}">
                        <i class="fa-solid ${item.icon} text-base ${isActive ? 'text-purple-600 dark:text-purple-400' : item.color}"></i>
                        ${item.badge ? `<span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full ${item.badgeColor ? 'bg-rose-500' : 'bg-purple-500'}"></span>` : ''}
                      </a>
                    `;
                  } else {
                    return `
                      <a href="${item.href}" 
                         class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition hover-lift ${isActive ? 'bg-purple-600/15 text-purple-600 dark:text-purple-300 border border-purple-500/30' : 'theme-text-muted hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'}">
                        <div class="flex items-center space-x-3 truncate">
                          <i class="fa-solid ${item.icon} w-4 text-center ${item.color}"></i>
                          <span class="truncate">${item.label}</span>
                        </div>
                        ${item.badge ? `
                          <span class="text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">
                            ${item.badge}
                          </span>
                        ` : ''}
                      </a>
                    `;
                  }
                }).join('')}
              </div>
            `).join('')}
          </nav>

        </div>

        <!-- Footer / Frontend Link -->
        <div class="p-3 border-t border-slate-200 dark:border-slate-800">
          ${!isCollapsed ? `
            <a href="../Activa-frontend/lecture.html" target="_blank"
               class="w-full flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-blue-600/10 to-indigo-600/10 hover:from-blue-600/20 hover:to-indigo-600/20 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold transition hover-lift">
              <span class="flex items-center space-x-2">
                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                <span>User Portal</span>
              </span>
              <span class="text-[10px] uppercase font-mono">Client ↗</span>
            </a>
          ` : `
            <a href="../Activa-frontend/lecture.html" target="_blank" title="Open User Portal"
               class="w-11 h-11 mx-auto flex items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition hover-lift">
              <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
            </a>
          `}
        </div>

      </aside>

      <!-- Mobile Off-Canvas Drawer -->
      <div id="adminMobileDrawerOverlay" class="fixed inset-0 z-50 hidden md:hidden">
        <div id="adminMobileDrawerBackdrop" onclick="window.adminSidebar.toggleMobileDrawer(false)" 
             class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity opacity-0 duration-200"></div>
        
        <div id="adminMobileDrawerPanel" 
             class="fixed inset-y-0 left-0 w-72 max-w-[80vw] theme-sidebar shadow-2xl flex flex-col justify-between transform -translate-x-full transition-transform duration-200">
          
          <div class="p-4 space-y-4 overflow-y-auto">
            <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <img src="assets/images/activa_logo_mark.jpg" class="w-8 h-8 rounded-lg object-cover">
                <span class="font-extrabold text-base theme-text-primary">Activa Backoffice</span>
              </div>
              <button onclick="window.adminSidebar.toggleMobileDrawer(false)" class="p-2 theme-text-muted">
                <i class="fa-solid fa-xmark text-sm"></i>
              </button>
            </div>

            <nav class="space-y-4">
              ${sections.map(sec => `
                <div>
                  <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">${sec.title}</div>
                  <div class="space-y-1">
                    ${sec.items.map(item => `
                      <a href="${item.href}" class="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold ${page === item.id ? 'bg-purple-600/15 text-purple-600 font-bold' : 'theme-text-muted hover:bg-slate-100 dark:hover:bg-slate-800'}">
                        <span class="flex items-center space-x-3">
                          <i class="fa-solid ${item.icon} ${item.color}"></i>
                          <span>${item.label}</span>
                        </span>
                        ${item.badge ? `<span class="text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-slate-200 dark:bg-slate-800'}">${item.badge}</span>` : ''}
                      </a>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </nav>
          </div>

          <div class="p-4 border-t border-slate-200 dark:border-slate-800">
            <a href="../Activa-frontend/lecture.html" target="_blank" class="w-full py-2.5 px-3 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center justify-center space-x-2">
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
              <span>Launch User Portal</span>
            </a>
          </div>

        </div>
      </div>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.adminSidebar = new AdminSidebarComponent();
});
