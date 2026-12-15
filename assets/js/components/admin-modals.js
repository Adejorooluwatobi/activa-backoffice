/**
 * Activa System Admin Backoffice — Modals & Toast Component
 */

class AdminModalsComponent {
  constructor() {
    this.target = null;
    this.init();
  }

  init() {
    let el = document.getElementById('admin-modals');
    if (!el) {
      el = document.createElement('div');
      el.id = 'admin-modals';
      document.body.appendChild(el);
    }
    this.target = el;
  }

  // --- Floating Toast Notifications ---
  showToast(message, type = 'success') {
    let container = document.getElementById('adminToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'adminToastContainer';
      container.className = 'fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const bg = type === 'success' ? 'bg-emerald-600 text-white' :
               type === 'error' ? 'bg-rose-600 text-white' :
               type === 'warning' ? 'bg-amber-600 text-white' : 'bg-slate-800 text-white';
    
    const icon = type === 'success' ? 'fa-circle-check' :
                 type === 'error' ? 'fa-circle-exclamation' :
                 type === 'warning' ? 'fa-triangle-exclamation' : 'fa-circle-info';

    toast.className = `${bg} px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-3 text-xs font-semibold pointer-events-auto transform translate-y-4 opacity-0 transition-all duration-300`;
    toast.innerHTML = `
      <i class="fa-solid ${icon} text-sm"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.remove('translate-y-4', 'opacity-0');
      toast.classList.add('translate-y-0', 'opacity-100');
    }, 10);

    setTimeout(() => {
      toast.classList.remove('translate-y-0', 'opacity-100');
      toast.classList.add('translate-y-4', 'opacity-0');
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // --- Ban User Modal ---
  openBanModal(userId, userName, onConfirm) {
    const modalId = 'modal-ban-' + Date.now();
    const html = `
      <div id="${modalId}" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onclick="document.getElementById('${modalId}').remove()"></div>
        <div class="theme-surface border rounded-3xl p-6 shadow-2xl max-w-md w-full relative z-10 animate-fade-in space-y-4">
          <div class="flex items-center space-x-3 text-rose-500">
            <div class="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center">
              <i class="fa-solid fa-user-slash text-base"></i>
            </div>
            <div>
              <h3 class="text-base font-extrabold theme-text-primary">Suspend User Account</h3>
              <p class="text-xs theme-text-muted">Target: ${userName}</p>
            </div>
          </div>
          <p class="text-xs theme-text-muted leading-relaxed">
            Suspending this user will revoke their authentication tokens and immediately prevent them from posting lectures, asking questions, or voting.
          </p>
          <div class="space-y-1.5">
            <label class="text-[11px] font-bold theme-text-primary">Official Suspension Reason</label>
            <textarea id="banReasonInput" rows="3" placeholder="e.g. Automated spam distribution or persistent code of conduct violations..."
                      class="w-full p-3 theme-input rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500"></textarea>
          </div>
          <div class="flex items-center justify-end space-x-3 pt-2">
            <button onclick="document.getElementById('${modalId}').remove()" class="px-4 py-2 theme-surface border rounded-xl text-xs font-semibold theme-text-muted hover:theme-text-primary">
              Cancel
            </button>
            <button id="confirmBanBtn" class="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md transition">
              Suspend Account
            </button>
          </div>
        </div>
      </div>
    `;
    this.target.insertAdjacentHTML('beforeend', html);

    document.getElementById('confirmBanBtn').onclick = () => {
      const reason = document.getElementById('banReasonInput').value.trim();
      if (!reason) {
        alert('Please specify a suspension reason for audit compliance.');
        return;
      }
      document.getElementById(modalId).remove();
      if (onConfirm) onConfirm(reason);
    };
  }

  // --- JSON Diff Inspector Modal ---
  openDiffModal(title, beforeJson, afterJson) {
    const modalId = 'modal-diff-' + Date.now();
    const format = (data) => {
      if (!data) return '<span class="text-slate-500 italic">None (Created or Empty)</span>';
      try {
        const obj = typeof data === 'string' ? JSON.parse(data) : data;
        return JSON.stringify(obj, null, 2)
          .replace(/"(.*?)":/g, '<span class="text-sky-400">"$1"</span>:')
          .replace(/: "(.*?)"/g, ': <span class="text-emerald-300">"$1"</span>')
          .replace(/: (\d+)/g, ': <span class="text-amber-300">$1</span>')
          .replace(/: (true|false)/g, ': <span class="text-pink-400">$1</span>');
      } catch {
        return data;
      }
    };

    const html = `
      <div id="${modalId}" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onclick="document.getElementById('${modalId}').remove()"></div>
        <div class="theme-surface border rounded-3xl p-6 shadow-2xl max-w-4xl w-full relative z-10 animate-fade-in space-y-4 max-h-[90vh] flex flex-col">
          <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div class="flex items-center space-x-2.5">
              <i class="fa-solid fa-code-compare text-purple-500 text-sm"></i>
              <h3 class="text-sm font-extrabold theme-text-primary">${title}</h3>
            </div>
            <button onclick="document.getElementById('${modalId}').remove()" class="p-1.5 theme-text-muted hover:theme-text-primary">
              <i class="fa-solid fa-xmark text-sm"></i>
            </button>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto">
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-rose-500 flex items-center space-x-1.5">
                <i class="fa-solid fa-minus text-[10px]"></i>
                <span>Previous State (OldValueJson)</span>
              </div>
              <pre class="code-viewer h-64 overflow-auto">${format(beforeJson)}</pre>
            </div>
            <div class="space-y-1.5">
              <div class="text-[11px] font-bold text-emerald-500 flex items-center space-x-1.5">
                <i class="fa-solid fa-plus text-[10px]"></i>
                <span>Resulting State (NewValueJson)</span>
              </div>
              <pre class="code-viewer h-64 overflow-auto">${format(afterJson)}</pre>
            </div>
          </div>
          <div class="flex justify-end pt-2">
            <button onclick="document.getElementById('${modalId}').remove()" class="px-4 py-2 theme-surface border rounded-xl text-xs font-semibold theme-text-primary">
              Close Viewer
            </button>
          </div>
        </div>
      </div>
    `;
    this.target.insertAdjacentHTML('beforeend', html);
  }
}

window.adminModals = new AdminModalsComponent();
