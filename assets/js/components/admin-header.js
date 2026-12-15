/**
 * Activa System Admin Backoffice — Global Header Component
 */

class AdminHeaderComponent {
  constructor() {
    this.store = window.adminStore;
    this.init();
  }

  init() {
    const target = document.getElementById('admin-header');
    if (!target) return;

    this.render(target);
    this.bindEvents();
    if (this.store) {
      this.store.subscribe(() => this.updateBadges());
    }
  }

  render(target) {
    const admin = this.store ? this.store.getCurrentAdmin() : { name: 'SuperAdmin', email: 'admin@activa.org', role: 'SuperAdmin' };
    const settings = this.store ? this.store.getSettings() : { useLiveApi: false };
    const pendingModCount = this.store ? this.store.getModerationQueue('Pending').length : 0;

    target.innerHTML = `
      <header class="h-16 theme-header border-b px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 shrink-0 backdrop-blur-md transition-colors duration-200">
        
        <!-- Left: Sidebar Toggle + Brand Identity -->
        <div class="flex items-center space-x-3 sm:space-x-4 shrink-0">
          <button id="adminSidebarToggleBtn" onclick="if(window.adminSidebar) window.adminSidebar.toggle()" 
                  class="p-2 rounded-xl theme-surface border hover:border-slate-400 dark:hover:border-slate-600 theme-text-primary transition flex items-center justify-center hover-lift"
                  title="Toggle Sidebar (Ctrl+B)">
            <i class="fa-solid fa-bars text-xs sm:text-sm"></i>
          </button>

          <a href="index.html" class="flex items-center space-x-2.5 group">
            <div class="relative shrink-0">
              <img src="assets/images/activa_logo_mark.jpg" alt="Activa Logo" 
                   class="w-9 h-9 rounded-xl object-cover ring-2 ring-purple-500/50 shadow-md group-hover:scale-105 transition duration-200">
              <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-purple-500 border-2 border-white dark:border-[#0f172a] rounded-full"></span>
            </div>
            <div class="leading-tight">
              <div class="flex items-center space-x-2">
                <span class="font-extrabold text-base sm:text-lg tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 dark:from-white dark:via-indigo-200 dark:to-purple-300 bg-clip-text text-transparent">Activa</span>
                <span class="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 flex items-center space-x-1">
                  <i class="fa-solid fa-shield-halved text-[9px]"></i>
                  <span>Backoffice</span>
                </span>
              </div>
              <p class="text-[10px] text-slate-500 dark:text-slate-400 tracking-tight font-medium hidden sm:block">Platform Governance & System Administration</p>
            </div>
          </a>
        </div>

        <!-- Center: Search Input -->
        <div class="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div class="relative w-full">
            <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
            <input type="text" id="adminGlobalSearch" placeholder="Search users, groups, audit logs, or settings... (Ctrl+K)" 
                   class="w-full pl-9 pr-14 py-2 theme-input rounded-xl text-xs placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition">
            <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 font-mono">Ctrl+K</span>
          </div>
        </div>

        <!-- Right: Environment Switcher + Moderation Alerts + Theme + Profile -->
        <div class="flex items-center space-x-2 sm:space-x-3 shrink-0">
          
          <!-- Environment Indicator -->
          <a href="settings.html" 
             class="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition hover-lift ${settings.useLiveApi ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'}"
             title="API Engine Configuration">
            <span class="w-2 h-2 rounded-full ${settings.useLiveApi ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}"></span>
            <span>${settings.useLiveApi ? 'Live API (5000)' : 'Mock Engine'}</span>
          </a>

          <!-- Moderation Queue Alert Bell -->
          <a href="moderation.html" 
             class="p-2 rounded-xl theme-surface hover:border-slate-400 dark:hover:border-slate-600 border theme-text-primary transition flex items-center justify-center hover-lift relative"
             title="Pending Moderation Queue">
            <i class="fa-solid fa-bell text-xs text-slate-500 dark:text-slate-400"></i>
            <span id="pendingModBadge" class="${pendingModCount > 0 ? '' : 'hidden'} absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
              ${pendingModCount}
            </span>
          </a>

          <!-- Theme Toggle -->
          <button id="adminThemeToggleBtn" onclick="window.adminTheme.toggle()" 
                  class="p-2 rounded-xl theme-surface hover:border-slate-400 dark:hover:border-slate-600 transition flex items-center justify-center border hover-lift"
                  title="Toggle Light / Dark Mode">
            <i id="adminThemeIcon" class="fa-solid fa-moon text-xs sm:text-sm text-slate-500"></i>
          </button>

          <!-- SuperAdmin User Menu -->
          <div class="relative">
            <button id="adminProfileMenuBtn" 
                    class="flex items-center space-x-2 p-1 pl-2 rounded-xl theme-surface-subtle hover:border-slate-400 dark:hover:border-slate-600 border transition hover-lift">
              <div class="text-right hidden lg:block leading-tight">
                <div class="text-xs font-bold theme-text-primary">${admin.name}</div>
                <div class="text-[10px] text-purple-600 dark:text-purple-400 font-semibold">Super Administrator</div>
              </div>
              <img src="${admin.avatar}" alt="Admin Avatar" class="w-8 h-8 rounded-lg object-cover ring-1 ring-purple-500/40">
              <i class="fa-solid fa-chevron-down text-[9px] text-slate-400 mr-1 hidden sm:inline"></i>
            </button>

            <!-- Dropdown Menu -->
            <div id="adminProfileDropdown" class="hidden absolute right-0 mt-2 w-64 theme-surface rounded-2xl shadow-2xl p-2 z-50 border border-slate-200 dark:border-slate-800 animate-fade-in">
              <div class="p-3 border-b border-slate-100 dark:border-slate-800">
                <div class="text-xs font-bold theme-text-primary">${admin.name}</div>
                <div class="text-[11px] theme-text-muted truncate">${admin.email}</div>
                <div class="mt-2 inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400 text-[10px] font-bold">
                  <i class="fa-solid fa-crown text-[9px]"></i>
                  <span>Global SuperAdmin</span>
                </div>
              </div>

              <div class="py-1 space-y-0.5">
                <a href="../Activa-frontend/lecture.html" target="_blank" 
                   class="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold theme-text-primary flex items-center justify-between transition">
                  <span class="flex items-center space-x-2">
                    <i class="fa-solid fa-arrow-up-right-from-square text-indigo-500"></i>
                    <span>Open User Portal</span>
                  </span>
                  <span class="text-[10px] text-slate-400">Frontend ↗</span>
                </a>
                <a href="settings.html" 
                   class="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold theme-text-primary flex items-center space-x-2 transition">
                  <i class="fa-solid fa-gear text-slate-400"></i>
                  <span>System Settings</span>
                </a>
              </div>

              <div class="border-t border-slate-100 dark:border-slate-800 my-1"></div>

              <button onclick="if(confirm('Reset all backoffice state back to default demo data?')) { window.adminStore.resetToDefaults(); window.location.reload(); }" 
                      class="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 text-xs font-semibold flex items-center space-x-2 transition">
                <i class="fa-solid fa-rotate-left"></i>
                <span>Reset Demo State</span>
              </button>
            </div>
          </div>

        </div>

      </header>
    `;
  }

  bindEvents() {
    // Dropdown toggle
    const btn = document.getElementById('adminProfileMenuBtn');
    const menu = document.getElementById('adminProfileDropdown');
    if (btn && menu) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('hidden');
      });
      document.addEventListener('click', () => {
        menu.classList.add('hidden');
      });
    }

    // Ctrl+K global search trigger
    const searchInput = document.getElementById('adminGlobalSearch');
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInput) searchInput.focus();
      }
    });

    if (window.adminTheme) {
      window.adminTheme.updateToggleIcon();
    }
  }

  updateBadges() {
    const badge = document.getElementById('pendingModBadge');
    if (badge && this.store) {
      const count = this.store.getModerationQueue('Pending').length;
      badge.innerText = count;
      if (count > 0) {
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.adminHeader = new AdminHeaderComponent();
});
