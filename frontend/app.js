const ofaqLocalStorage = window.ofaqSecureStorage || window.localStorage;
lucide.createIcons();

    const COMPANY_PHONE = '01007292244';
    const USERS_STORAGE_KEY = 'alsafa_pharm_hr_users_v1';
    const SESSION_STORAGE_KEY = 'alsafa_pharm_hr_active_session_v1';
    // اللوجو الدائري (1001197593_2.jpg) - Ofaq Systems / افق سيستمز - IT SOLUTIONS
    const OFOQ_SYSTEMS_LOGO_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='420' height='420' viewBox='0 0 420 420'%3E%3Cdefs%3E%3ClinearGradient id='gC' x1='15%25' y1='10%25' x2='85%25' y2='90%25'%3E%3Cstop offset='0%25' stop-color='%23166534'/%3E%3Cstop offset='55%25' stop-color='%2315803d'/%3E%3Cstop offset='100%25' stop-color='%2365a30d'/%3E%3C/linearGradient%3E%3ClinearGradient id='gSwoosh' x1='0%25' y1='100%25' x2='100%25' y2='0%25'%3E%3Cstop offset='0%25' stop-color='%2365a30d'/%3E%3Cstop offset='55%25' stop-color='%2384cc16'/%3E%3Cstop offset='100%25' stop-color='%23bef264'/%3E%3C/linearGradient%3E%3ClinearGradient id='gLine' x1='0%25' y1='0%25' x2='100%25' y2='0%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff'/%3E%3Cstop offset='50%25' stop-color='%2384cc16'/%3E%3Cstop offset='100%25' stop-color='%23ffffff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='420' height='420' fill='%23ffffff'/%3E%3Cg transform='translate(212, 128)'%3E%3Cpath d='M-112 36 C-118 2, -88 -24, -52 -32' fill='none' stroke='%234d7c0f' stroke-width='9' stroke-linecap='round'/%3E%3Cpath d='M124 -12 C142 6, 134 38, 96 52' fill='none' stroke='url(%23gSwoosh)' stroke-width='11' stroke-linecap='round'/%3E%3Cpath d='M36 -62 A 76 76 0 1 0 74 28 L 32 10 A 34 34 0 1 1 18 -26 Z' fill='url(%23gC)'/%3E%3Cpath d='M-110 38 C-85 78, 35 88, 98 22 C74 52, -25 66, -110 38 Z' fill='url(%23gSwoosh)'/%3E%3Crect x='34' y='-96' width='34' height='34' rx='5' fill='%2384cc16'/%3E%3Crect x='76' y='-82' width='26' height='26' rx='4' fill='%2365a30d'/%3E%3Crect x='38' y='-52' width='26' height='26' rx='4' fill='%2314532d'/%3E%3Crect x='72' y='-46' width='22' height='22' rx='3.5' fill='%23166534'/%3E%3Crect x='108' y='-64' width='12' height='12' rx='2.5' fill='%23a3e635'/%3E%3Crect x='14' y='-22' width='16' height='16' rx='3' fill='%2314532d'/%3E%3Crect x='54' y='-104' width='11' height='11' rx='2' fill='%2314532d'/%3E%3C/g%3E%3Ctext x='210' y='254' text-anchor='middle' font-family='Cairo, Arial, sans-serif' font-size='44' font-weight='900'%3E%3Ctspan fill='%2314532d'%3EOfaq %3C/tspan%3E%3Ctspan fill='%2365a30d'%3ESystems%3C/tspan%3E%3C/text%3E%3Ctext x='210' y='302' text-anchor='middle' font-family='Cairo, Arial, sans-serif' font-size='35' font-weight='800' fill='%2314532d'%3E%D8%A7%D9%81%D9%82 %D8%B3%D9%8A%D8%B3%D8%AA%D9%85%D8%B2%3C/text%3E%3Crect x='46' y='318' width='328' height='3' fill='url(%23gLine)'/%3E%3Ccircle cx='210' cy='319.5' r='5.5' fill='%2384cc16'/%3E%3Ctext x='210' y='354' text-anchor='middle' font-family='Cairo, Arial, sans-serif' font-size='21' font-weight='800' letter-spacing='5.5' fill='%2314532d'%3EIT SOLUTIONS%3C/text%3E%3C/svg%3E";

    let showLoginModalRequested = false;
    function initBrandLogos() {
      ['login-brand-logo', 'showcase-hero-logo', 'showcase-header-logo', 'ofaq-loader-logo'].forEach(id => {
        const imgEl = document.getElementById(id);
        if (imgEl) {
          imgEl.src = OFOQ_SYSTEMS_LOGO_SVG;
        }
      });
    }


    function createInitialAdminPassword() {
      const bytes = new Uint8Array(24);
      crypto.getRandomValues(bytes);
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
      return Array.from(bytes, b => alphabet[b % alphabet.length]).join('');
    }

    let usersList = JSON.parse(ofaqLocalStorage.getItem(USERS_STORAGE_KEY) || 'null');
    if (!Array.isArray(usersList) || usersList.length === 0) {
      const firstPassword = createInitialAdminPassword();
      usersList = [{
        id: 'u-admin',
        name: 'مدير النظام',
        username: 'admin',
        password: firstPassword,
        role: 'admin',
        permissions: { payroll: true, attendance: true, settings: true, archive: true, users: true }
      }];
      ofaqLocalStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
      setTimeout(() => alert('تم إنشاء حساب مدير النظام لأول تشغيل.\nاسم المستخدم: admin\nكلمة المرور المؤقتة:\n' + firstPassword + '\n\nاحفظ كلمة المرور وغيّرها من إعدادات المستخدمين بعد الدخول.'), 700);
    }

    function getSavedSessionUser() {
      const savedId = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (!savedId) return null;
      return usersList.find(u => u.id === savedId) || null;
    }

    let currentUser = getSavedSessionUser();

    function getRoleLabel(role) {
      if (role === 'admin') return 'مدير النظام';
      if (role === 'hr') return 'محاسب / HR';
      return 'مراجع / عرض فقط';
    }

    function hasPermission(permKey) {
      if (!currentUser) return false;
      if (currentUser.role === 'admin') return true;
      return Boolean(currentUser.permissions && currentUser.permissions[permKey]);
    }

    function toggleLoginPasswordVisibility() {
      const pwdInput = document.getElementById('login-password');
      const eyeIcon = document.getElementById('login-password-eye-icon');
      const isPassword = pwdInput.type === 'password';
      pwdInput.type = isPassword ? 'text' : 'password';
      if (eyeIcon) {
        eyeIcon.setAttribute('data-lucide', isPassword ? 'eye-off' : 'eye');
        lucide.createIcons();
      }
    }

    function resetLoginPasswordField() {
      const pwdInput = document.getElementById('login-password');
      const eyeIcon = document.getElementById('login-password-eye-icon');
      pwdInput.value = '';
      pwdInput.type = 'password';
      if (eyeIcon) {
        eyeIcon.setAttribute('data-lucide', 'eye');
        lucide.createIcons();
      }
    }

    function openLoginModalFromShowcase() {
      showLoginModalRequested = true;
      syncLoginScreenVisibility();
      lucide.createIcons();
    }

    function backToCompanyShowcase() {
      showLoginModalRequested = false;
      syncLoginScreenVisibility();
      lucide.createIcons();
    }


    const OFAQ_MOBILE_NAV_QUERY = '(max-width: 767px)';
    let ofaqNavResizeTimer = null;

    function isOfaqMobileNav() {
      return window.matchMedia(OFAQ_MOBILE_NAV_QUERY).matches;
    }

    function syncOfaqNavigationState() {
      const mobile = isOfaqMobileNav();
      const mobileOpen = document.body.classList.contains('ofaq-sidebar-mobile-open');
      const collapsed = document.body.classList.contains('ofaq-sidebar-collapsed');
      const expanded = mobile ? mobileOpen : !collapsed;
      document.getElementById('ofaq-menu-toggle')?.setAttribute('aria-expanded', String(expanded));
      document.getElementById('sidebar-toggle')?.setAttribute('aria-expanded', String(expanded));
    }

    function closeOfaqMobileSidebar() {
      document.body.classList.remove('ofaq-sidebar-mobile-open');
      syncOfaqNavigationState();
    }

    function toggleOfaqSidebar() {
      if (isOfaqMobileNav()) {
        document.body.classList.toggle('ofaq-sidebar-mobile-open');
      } else {
        document.body.classList.toggle('ofaq-sidebar-collapsed');
        try {
          ofaqLocalStorage.setItem('ofaq_sidebar_collapsed', String(document.body.classList.contains('ofaq-sidebar-collapsed')));
        } catch (e) {}
      }
      syncOfaqNavigationState();
    }

    function initOfaqSidebar() {
      try {
        const saved = ofaqLocalStorage.getItem('ofaq_sidebar_collapsed');
        if (saved === 'true' || (saved === null && window.innerWidth < 1200 && window.innerWidth >= 768)) {
          document.body.classList.add('ofaq-sidebar-collapsed');
        }
      } catch (e) {}

      document.addEventListener('click', (event) => {
        if (isOfaqMobileNav() && document.body.classList.contains('ofaq-sidebar-mobile-open') &&
            !event.target.closest('#app-sidebar') && !event.target.closest('#ofaq-menu-toggle')) {
          closeOfaqMobileSidebar();
        }
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && document.body.classList.contains('ofaq-sidebar-mobile-open')) {
          closeOfaqMobileSidebar();
        }
      });
      window.addEventListener('resize', () => {
        window.clearTimeout(ofaqNavResizeTimer);
        ofaqNavResizeTimer = window.setTimeout(() => {
          if (!isOfaqMobileNav()) document.body.classList.remove('ofaq-sidebar-mobile-open');
          syncOfaqNavigationState();
        }, 100);
      }, { passive: true });
      syncOfaqNavigationState();
    }

    function syncLoginScreenVisibility() {
      const showcaseEl = document.getElementById('company-showcase-screen');
      const loginEl = document.getElementById('login-screen');
      const navbarEl = document.getElementById('app-navbar');
      const topbarEl = document.getElementById('ofaq-topbar');
      const sidebarEl = document.getElementById('app-sidebar');
      const mainEl = document.getElementById('app-main');
      const footerEl = document.getElementById('app-footer');
      const userBadge = document.getElementById('current-user-badge');
      const userNameEl = document.getElementById('current-user-name');

      initBrandLogos();
      syncOfaqNavigationState();

      if (currentUser) {
        showcaseEl.classList.add('hidden');
        loginEl.classList.add('hidden');
        loginEl.classList.remove('flex');
        navbarEl?.classList.add('hidden');
        topbarEl?.classList.remove('hidden');
        sidebarEl?.classList.remove('hidden');
        mainEl.classList.remove('hidden');
        footerEl.classList.remove('hidden');

        if (userBadge && userNameEl) {
          userNameEl.textContent = `${currentUser.name} (${getRoleLabel(currentUser.role)})`;
          userBadge.classList.remove('hidden');
        }
      } else {
        navbarEl?.classList.add('hidden');
        topbarEl?.classList.add('hidden');
        sidebarEl?.classList.add('hidden');
        mainEl.classList.add('hidden');
        footerEl.classList.add('hidden');

        if (showLoginModalRequested) {
          showcaseEl.classList.add('hidden');
          loginEl.classList.remove('hidden');
          loginEl.classList.add('flex');
        } else {
          showcaseEl.classList.remove('hidden');
          loginEl.classList.add('hidden');
          loginEl.classList.remove('flex');
        }

        if (userBadge) {
          userBadge.classList.add('hidden');
          userBadge.classList.remove('sm:inline-flex');
        }
      }
    }

    function handleLoginSubmit(e) {
      e.preventDefault();
      const u = document.getElementById('login-username').value.trim();
      const p = document.getElementById('login-password').value;
      const errEl = document.getElementById('login-error');

      const found = usersList.find(item => item.username.toLowerCase() === u.toLowerCase() && item.password === p);
      if (!found) {
        errEl.classList.remove('hidden');
        return;
      }

      errEl.classList.add('hidden');
      currentUser = found;
      showLoginModalRequested = false;
      sessionStorage.setItem(SESSION_STORAGE_KEY, found.id);
      syncLoginScreenVisibility();
      applyPermissionsToUI();
      renderTable();
      lucide.createIcons();
    }

    function logoutUser() {
      currentUser = null;
      showLoginModalRequested = false;
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      document.getElementById('login-username').value = '';
      resetLoginPasswordField();
      document.getElementById('login-error').classList.add('hidden');
      syncLoginScreenVisibility();
      applyPermissionsToUI();
      lucide.createIcons();
    }

    function applyPermissionsToUI() {
      const canPayroll = hasPermission('payroll');
      const canAttendance = hasPermission('attendance');
      const canSettings = hasPermission('settings');
      const canArchive = hasPermission('archive');
      const canUsers = hasPermission('users');

      const usersBtn = document.getElementById('btn-manage-users');
      usersBtn.classList.remove('hidden');
      usersBtn.classList.add('flex');

      document.getElementById('admin-users-management-section').classList.toggle('hidden', !canUsers);
      document.getElementById('btn-bulk-salary').classList.toggle('hidden', !canPayroll);
      document.getElementById('btn-new-month').classList.toggle('hidden', !canAttendance);

      const excelInput = document.getElementById('excel-input');
      const dropZoneEl = document.getElementById('drop-zone');
      excelInput.disabled = !canAttendance;
      dropZoneEl.classList.toggle('opacity-50', !canAttendance);
      dropZoneEl.classList.toggle('pointer-events-none', !canAttendance);
      document.getElementById('btn-demo-data').classList.toggle('hidden', !canAttendance);

      document.querySelectorAll('.cfg-input').forEach(el => {
        el.disabled = !canSettings;
      });
      document.getElementById('btn-reset-settings').classList.toggle('hidden', !canSettings);

      document.getElementById('btn-delete-month').classList.toggle('hidden', !canArchive);
      document.getElementById('lbl-import-backup').classList.toggle('hidden', !canArchive);
      document.getElementById('btn-export-backup').classList.toggle('hidden', !canArchive);
    }

    function applyRolePresetToForm(role) {
      const pPay = document.getElementById('perm-payroll');
      const pAtt = document.getElementById('perm-attendance');
      const pSet = document.getElementById('perm-settings');
      const pArc = document.getElementById('perm-archive');
      const pUsr = document.getElementById('perm-users');

      if (role === 'admin') {
        pPay.checked = pAtt.checked = pSet.checked = pArc.checked = pUsr.checked = true;
      } else if (role === 'hr') {
        pPay.checked = pAtt.checked = true;
        pSet.checked = pArc.checked = pUsr.checked = false;
      } else {
        pPay.checked = pAtt.checked = pSet.checked = pArc.checked = pUsr.checked = false;
      }
    }

    function togglePasswordBox() {
      const form = document.getElementById('password-change-form');
      form.classList.remove('hidden');
      populatePasswordTargetSelect();
      document.getElementById('pwd-new-input').focus();
    }

    function populatePasswordTargetSelect() {
      const sel = document.getElementById('pwd-target-user');
      const hint = document.getElementById('pwd-change-hint');
      const isAdmin = hasPermission('users');

      if (isAdmin) {
        sel.disabled = false;
        sel.innerHTML = usersList.map(u =>
          `<option value="${u.id}">${u.name} (${u.username})${u.id === currentUser?.id ? ' — حسابي' : ''}</option>`
        ).join('');
        if (currentUser) sel.value = currentUser.id;
        hint.textContent = 'اختر أي حساب لتغيير كلمة مروره حسب الرغبة';
      } else {
        sel.disabled = true;
        sel.innerHTML = currentUser
          ? `<option value="${currentUser.id}">${currentUser.name} (${currentUser.username})</option>`
          : '';
        hint.textContent = 'تغيير كلمة مرور حسابك الحالي';
      }

      toggleCurrentPasswordField();
    }

    function toggleCurrentPasswordField() {
      const sel = document.getElementById('pwd-target-user');
      const curWrapper = document.getElementById('pwd-current-wrapper');
      const curInput = document.getElementById('pwd-current-input');
      const isAdminChangingOther = hasPermission('users') && currentUser && sel.value !== currentUser.id;

      curWrapper.classList.toggle('hidden', isAdminChangingOther);
      curInput.required = !isAdminChangingOther;
      if (isAdminChangingOther) curInput.value = '';
    }

    function showPasswordFeedback(text, isSuccess) {
      const msgEl = document.getElementById('pwd-change-msg');
      msgEl.textContent = text;
      msgEl.classList.remove('hidden', 'text-rose-700', 'bg-rose-50', 'border-rose-200', 'text-emerald-800', 'bg-emerald-50', 'border-emerald-200', 'border');
      msgEl.classList.add('border');
      if (isSuccess) {
        msgEl.classList.add('text-emerald-800', 'bg-emerald-50', 'border-emerald-200');
      } else {
        msgEl.classList.add('text-rose-700', 'bg-rose-50', 'border-rose-200');
      }
    }

    function changeUserPasswordSubmit(e) {
      e.preventDefault();
      if (!currentUser) return;

      const targetId = document.getElementById('pwd-target-user').value;
      const curPwd = document.getElementById('pwd-current-input').value;
      const newPwd = document.getElementById('pwd-new-input').value;
      const confirmPwd = document.getElementById('pwd-confirm-input').value;

      const targetUser = usersList.find(u => u.id === targetId);
      if (!targetUser) {
        showPasswordFeedback('الحساب المحدد غير موجود.', false);
        return;
      }

      const isAdminChangingOther = hasPermission('users') && currentUser.id !== targetUser.id;
      if (!isAdminChangingOther && curPwd !== targetUser.password) {
        showPasswordFeedback('كلمة المرور الحالية غير صحيحة.', false);
        return;
      }

      if (newPwd.length < 1) {
        showPasswordFeedback('يرجى إدخال كلمة المرور الجديدة.', false);
        return;
      }

      if (newPwd !== confirmPwd) {
        showPasswordFeedback('كلمة المرور الجديدة وتأكيدها غير متطابقين.', false);
        return;
      }

      targetUser.password = newPwd;
      if (currentUser.id === targetUser.id) {
        currentUser.password = newPwd;
      }
      ofaqLocalStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));

      document.getElementById('pwd-current-input').value = '';
      document.getElementById('pwd-new-input').value = '';
      document.getElementById('pwd-confirm-input').value = '';
      showPasswordFeedback(`تم تحديث كلمة المرور لحساب (${targetUser.name}) بنجاح.`, true);
    }

    function openUsersModal() {
      document.getElementById('password-change-form').classList.remove('hidden');
      document.getElementById('admin-users-management-section').classList.toggle('hidden', !hasPermission('users'));
      document.getElementById('pwd-change-msg').classList.add('hidden');
      populatePasswordTargetSelect();
      if (hasPermission('users')) {
        renderUsersTable();
      }
      const m = document.getElementById('users-modal');
      m.classList.remove('hidden');
      m.classList.add('flex');
      lucide.createIcons();
    }

    function closeUsersModal() {
      const m = document.getElementById('users-modal');
      m.classList.add('hidden');
      m.classList.remove('flex');
    }

    function addNewUser(e) {
      e.preventDefault();
      if (!hasPermission('users')) return;

      const name = document.getElementById('new-user-name').value.trim();
      const username = document.getElementById('new-user-username').value.trim();
      const password = document.getElementById('new-user-password').value;
      const role = document.getElementById('new-user-role').value;

      if (!name || !username || !password) return;
      if (usersList.some(u => u.username.toLowerCase() === username.toLowerCase())) {
        alert('اسم الدخول مستخدم بالفعل.');
        return;
      }

      usersList.push({
        id: 'u-' + Date.now(),
        name,
        username,
        password,
        role,
        permissions: {
          payroll: document.getElementById('perm-payroll').checked,
          attendance: document.getElementById('perm-attendance').checked,
          settings: document.getElementById('perm-settings').checked,
          archive: document.getElementById('perm-archive').checked,
          users: document.getElementById('perm-users').checked
        }
      });

      ofaqLocalStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
      document.getElementById('new-user-name').value = '';
      document.getElementById('new-user-username').value = '';
      document.getElementById('new-user-password').value = '';
      renderUsersTable();
      populatePasswordTargetSelect();
    }

    function deleteUserAccount(userId) {
      if (!hasPermission('users')) return;
      if (userId === 'u-admin' || (currentUser && currentUser.id === userId)) {
        alert('لا يمكن حذف الحساب الرئيسي أو حسابك الحالي.');
        return;
      }
      usersList = usersList.filter(u => u.id !== userId);
      ofaqLocalStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
      renderUsersTable();
      populatePasswordTargetSelect();
    }

    function renderUsersTable() {
      const tbody = document.getElementById('users-table-tbody');
      tbody.innerHTML = usersList.map(u => {
        const perms = [];
        if (u.role === 'admin' || u.permissions?.payroll) perms.push('الرواتب');
        if (u.role === 'admin' || u.permissions?.attendance) perms.push('البصمة');
        if (u.role === 'admin' || u.permissions?.settings) perms.push('الإعدادات');
        if (u.role === 'admin' || u.permissions?.archive) perms.push('الأرشيف');
        if (u.role === 'admin' || u.permissions?.users) perms.push('المستخدمون');

        return `
          <tr>
            <td class="py-2.5 px-3 font-bold text-slate-800">${u.name}</td>
            <td class="py-2.5 px-3 font-mono text-slate-600">${u.username}</td>
            <td class="py-2.5 px-3"><span class="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-bold border border-purple-200">${getRoleLabel(u.role)}</span></td>
            <td class="py-2.5 px-3 text-slate-600">${perms.length ? perms.join(' • ') : 'عرض فقط'}</td>
            <td class="py-2.5 px-3 text-center">
              ${u.id !== 'u-admin'
                ? `<button onclick="deleteUserAccount('${u.id}')" class="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded font-bold cursor-pointer">حذف</button>`
                : `<span class="text-slate-300">-</span>`
              }
            </td>
          </tr>
        `;
      }).join('');
    }

    function scrollTableHorizontally(delta) {
      const container = document.getElementById('main-table-scroll');
      if (container) {
        container.scrollBy({ left: delta, behavior: 'smooth' });
      }
    }

    let rawAttendanceRecords = [];
    let employeesData = [];
    let currentModalEmpId = null;
    let currentMonthKey = '';

    const ARCHIVE_STORAGE_KEY = 'alsafa_pharm_hr_months_archive_v1';
    const LEGACY_META_KEY = 'alsafa_pharm_hr_salaries_v1';

    let monthsArchive = JSON.parse(ofaqLocalStorage.getItem(ARCHIVE_STORAGE_KEY) || '{}');
    let legacyPayrollMeta = JSON.parse(ofaqLocalStorage.getItem(LEGACY_META_KEY) || '{}');

    function normalizeMetaObj(obj = {}) {
      return {
        baseSalary: Number(obj.baseSalary) || 0,
        advance: Number(obj.advance) || 0,
        nightShiftAllowance: Number(obj.nightShiftAllowance) || 0,
        salesCommission: Number(obj.salesCommission) || 0,
        bonus: Number(obj.bonus) || 0,
        manualDeduction: Number(obj.manualDeduction) || 0,
        notes: String(obj.notes || '')
      };
    }

    function persistArchiveToLocal() {
      try {
        ofaqLocalStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(monthsArchive));
      } catch (err) {
        console.warn('Storage quota exceeded:', err);
      }
    }

    function startNewMonthWorkspace() {
      if (!hasPermission('attendance')) {
        alert('ليس لديك صلاحية بدء شهر جديد.');
        return;
      }

      if (rawAttendanceRecords.length > 0 && currentMonthKey) {
        saveCurrentStateToMonthArchive();
      }

      currentMonthKey = '';
      rawAttendanceRecords = [];
      employeesData = [];
      currentModalEmpId = null;

      document.getElementById('excel-input').value = '';
      document.getElementById('selected-filename').textContent = '';
      const badge = document.getElementById('file-badge');
      badge.classList.add('hidden');
      badge.textContent = '';

      const archiveSel = document.getElementById('month-archive-select');
      archiveSel.value = '';

      const empSel = document.getElementById('employee-select');
      empSel.innerHTML = `<option value="ALL">-- جميع الموظفين (0 موظف) --</option>`;
      empSel.value = 'ALL';

      document.getElementById('active-month-label').textContent =
        'تم فتح مساحة شهر جديد فارغة • ارفع ملف البصمة للشهر الجديد (الشهور السابقة محفوظة في الأرشيف)';

      document.getElementById('employees-tbody').innerHTML = `
        <tr>
          <td colspan="18" class="py-16 text-center text-slate-400">
            <div class="flex flex-col items-center justify-center max-w-md mx-auto">
              <div class="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-emerald-600">
                <i data-lucide="calendar-plus" class="w-8 h-8"></i>
              </div>
              <p class="text-base font-bold text-slate-700">مساحة عمل جديدة جاهزة</p>
              <p class="text-xs text-slate-500 mt-1 mb-4">ارفع ملف البصمة للشهر الجديد من الأعلى، أو اختر شهراً سابقاً من "الشهور المحفوظة" للمراجعة.</p>
            </div>
          </td>
        </tr>
      `;

      updateKPIs();
      lucide.createIcons();
    }

    function exportFullBackupJson() {
      if (!hasPermission('archive')) {
        alert('ليس لديك صلاحية تصدير النسخ الاحتياطية.');
        return;
      }
      if (rawAttendanceRecords.length > 0 && currentMonthKey) {
        saveCurrentStateToMonthArchive();
      }
      const allMonthKeys = Object.keys(monthsArchive);
      if (allMonthKeys.length === 0 && Object.keys(legacyPayrollMeta).length === 0) {
        alert('لا توجد بيانات محفوظة لتصديرها في النسخة الاحتياطية.');
        return;
      }

      const payload = {
        app: 'OfaqSystems.hr',
        version: 2,
        exportedAt: new Date().toISOString(),
        currentMonthKey,
        monthsArchive,
        legacyPayrollMeta,
        shiftSettings: readShiftSettingsFromForm()
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `OfaqSystems_HR_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    function handleBackupJsonFile(event) {
      if (!hasPermission('archive')) {
        alert('ليس لديك صلاحية استيراد النسخ الاحتياطية.');
        event.target.value = '';
        return;
      }
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const parsed = JSON.parse(e.target.result);
          if (!parsed || typeof parsed !== 'object' || (!parsed.monthsArchive && !parsed.legacyPayrollMeta)) {
            alert('ملف النسخة الاحتياطية غير صالح أو تالف.');
            return;
          }

          if (parsed.monthsArchive && typeof parsed.monthsArchive === 'object') {
            Object.keys(parsed.monthsArchive).forEach(mKey => {
              const incoming = parsed.monthsArchive[mKey];
              const existing = monthsArchive[mKey] || { meta: {} };
              const mergedMeta = {};
              const allEmpKeys = new Set([
                ...Object.keys(existing.meta || {}),
                ...Object.keys(incoming.meta || {})
              ]);
              allEmpKeys.forEach(ek => {
                mergedMeta[ek] = normalizeMetaObj({
                  ...(existing.meta?.[ek] || {}),
                  ...(incoming.meta?.[ek] || {})
                });
              });

              monthsArchive[mKey] = {
                monthKey: mKey,
                fileName: incoming.fileName || existing.fileName || '',
                records: Array.isArray(incoming.records) ? incoming.records : (existing.records || []),
                meta: mergedMeta,
                updatedAt: incoming.updatedAt || new Date().toISOString()
              };
            });
          }

          if (parsed.shiftSettings && typeof parsed.shiftSettings === 'object') {
            const cfg = parsed.shiftSettings;
            document.getElementById('cfg-start').value = cfg.start || '09:00';
            document.getElementById('cfg-end').value = cfg.end || '17:00';
            document.getElementById('cfg-grace').value = cfg.grace ?? '15';
            document.getElementById('cfg-days').value = cfg.days ?? '30';
            document.getElementById('cfg-allowed-leaves').value = cfg.leaves ?? '4';
            document.getElementById('cfg-late-mult').value = cfg.lateMult || '1';
            document.getElementById('cfg-ot-mult').value = cfg.otMult || '1.5';
            document.getElementById('cfg-deduct-early').checked = cfg.deductEarly !== false;
            persistShiftSettings(false);
            recalculateAll(false, false);
          }

          if (parsed.legacyPayrollMeta && typeof parsed.legacyPayrollMeta === 'object') {
            Object.keys(parsed.legacyPayrollMeta).forEach(ek => {
              legacyPayrollMeta[ek] = normalizeMetaObj({
                ...(legacyPayrollMeta[ek] || {}),
                ...(parsed.legacyPayrollMeta[ek] || {})
              });
            });
            ofaqLocalStorage.setItem(LEGACY_META_KEY, JSON.stringify(legacyPayrollMeta));
          }

          persistArchiveToLocal();
          populateMonthArchiveDropdown();

          const importedKeys = parsed.monthsArchive ? Object.keys(parsed.monthsArchive).sort().reverse() : [];
          const targetMonth = (parsed.currentMonthKey && monthsArchive[parsed.currentMonthKey])
            ? parsed.currentMonthKey
            : (importedKeys[0] || Object.keys(monthsArchive).sort().reverse()[0]);

          if (targetMonth) {
            loadSavedMonth(targetMonth);
          }

          alert(`تم استيراد النسخة الاحتياطية بنجاح (${importedKeys.length} شهر).`);
        } catch (err) {
          console.error(err);
          alert('تعذر قراءة ملف النسخة الاحتياطية. تأكد من أنه ملف .json صحيح.');
        } finally {
          event.target.value = '';
        }
      };
      reader.readAsText(file, 'utf-8');
    }

    function detectMonthKeyFromDays(daysList, fallbackFileName = '') {
      for (const d of daysList) {
        if (!d.date) continue;
        const m4 = String(d.date).match(/(\d{4})[-/](\d{1,2})[-/]\d{1,2}/);
        if (m4) {
          return `${m4[1]}-${String(m4[2]).padStart(2, '0')}`;
        }
        const m2 = String(d.date).match(/\d{1,2}[-/](\d{1,2})[-/](\d{4})/);
        if (m2) {
          return `${m2[2]}-${String(m2[1]).padStart(2, '0')}`;
        }
      }
      const fileMatch = String(fallbackFileName).match(/(20\d{2})[-_](\d{1,2})/);
      if (fileMatch) {
        return `${fileMatch[1]}-${String(fileMatch[2]).padStart(2, '0')}`;
      }
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    }

    function formatMonthArabicTitle(monthKey) {
      if (!monthKey) return 'غير محدد';
      const parts = monthKey.split('-');
      if (parts.length === 2) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const dt = new Date(y, m, 1);
        if (!isNaN(dt.getTime())) {
          const monthName = dt.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });
          return `${monthName} (${monthKey})`;
        }
      }
      return monthKey;
    }

    function populateMonthArchiveDropdown() {
      const sel = document.getElementById('month-archive-select');
      const keys = Object.keys(monthsArchive).sort().reverse();
      let html = `<option value="">-- الشهور المحفوظة (${keys.length}) --</option>`;
      keys.forEach(k => {
        const entry = monthsArchive[k];
        const count = entry && Array.isArray(entry.records) ? new Set(entry.records.map(r => r.empKey)).size : 0;
        html += `<option value="${k}">${formatMonthArabicTitle(k)} • ${count} موظف</option>`;
      });
      sel.innerHTML = html;
      if (currentMonthKey && monthsArchive[currentMonthKey]) {
        sel.value = currentMonthKey;
      }
    }

    function saveCurrentStateToMonthArchive() {
      if (!currentMonthKey || rawAttendanceRecords.length === 0) return;
      const existing = monthsArchive[currentMonthKey] || { meta: {} };
      const metaMap = existing.meta || {};

      employeesData.forEach(emp => {
        metaMap[emp.empKey] = normalizeMetaObj(emp);
      });

      monthsArchive[currentMonthKey] = {
        monthKey: currentMonthKey,
        fileName: document.getElementById('selected-filename').textContent || '',
        records: rawAttendanceRecords,
        meta: metaMap,
        updatedAt: new Date().toISOString()
      };

      persistArchiveToLocal();
      populateMonthArchiveDropdown();
      document.getElementById('active-month-label').textContent =
        `الشهر النشط والمحفوظ تلقائياً: ${formatMonthArabicTitle(currentMonthKey)}`;
    }

    function loadSavedMonth(monthKey) {
      if (!monthKey || !monthsArchive[monthKey]) return;
      const entry = monthsArchive[monthKey];
      currentMonthKey = monthKey;
      rawAttendanceRecords = Array.isArray(entry.records) ? entry.records : [];
      document.getElementById('selected-filename').textContent =
        entry.fileName || `أرشيف شهر ${formatMonthArabicTitle(monthKey)}`;
      const badge = document.getElementById('file-badge');
      badge.classList.remove('hidden');
      badge.textContent = `محفوظ: ${monthKey}`;

      recalculateAll(true, false);
    }

    function deleteCurrentSavedMonth() {
      if (!hasPermission('archive')) {
        alert('ليس لديك صلاحية حذف الشهور من الأرشيف.');
        return;
      }
      const sel = document.getElementById('month-archive-select');
      const targetKey = sel.value || currentMonthKey;
      if (!targetKey || !monthsArchive[targetKey]) {
        alert('اختر شهراً محفوظاً أولاً لحذفه.');
        return;
      }
      if (!confirm(`هل تريد حذف بيانات شهر (${formatMonthArabicTitle(targetKey)}) من الأرشيف المحفوظ؟`)) return;

      delete monthsArchive[targetKey];
      persistArchiveToLocal();

      if (currentMonthKey === targetKey) {
        currentMonthKey = '';
        rawAttendanceRecords = [];
        employeesData = [];
        document.getElementById('employees-tbody').innerHTML = `
          <tr>
            <td colspan="16" class="py-12 text-center text-slate-400 font-bold">تم حذف بيانات الشهر المحدد من الأرشيف.</td>
          </tr>
        `;
        document.getElementById('active-month-label').textContent =
          'الشاشة جاهزة لبدء شهر جديد • اختر شهراً من الأرشيف المحفوظ للرجوع إليه عند الضرورة';
        updateKPIs();
      }
      populateMonthArchiveDropdown();
    }

    function fixArabicEncoding(val) {
      if (val === null || val === undefined) return '';
      const str = String(val);
      if (!str) return '';
      if (/[؀-ۿ]/.test(str)) return str;

      let hasExtendedLatin = false;
      const bytes = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        if (code > 255) return str;
        if (code >= 0xC0 && code <= 0xFF) hasExtendedLatin = true;
        bytes[i] = code;
      }

      if (!hasExtendedLatin) return str;

      try {
        const decoder = new TextDecoder('windows-1256');
        const decoded = decoder.decode(bytes);
        if (/[؀-ۿ]/.test(decoded)) {
          return decoded;
        }
      } catch (e) {
        console.warn('Windows-1256 decode fallback:', e);
      }
      return str;
    }

    function timeStrToMinutes(tStr) {
      if (!tStr) return null;
      const str = fixArabicEncoding(tStr).trim();
      const ampmMatch = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM|ص|م)?$/i);
      if (ampmMatch) {
        let h = parseInt(ampmMatch[1], 10);
        const m = parseInt(ampmMatch[2], 10);
        const period = ampmMatch[4] ? ampmMatch[4].toUpperCase() : null;
        if ((period === 'PM' || period === 'م') && h < 12) h += 12;
        if ((period === 'AM' || period === 'ص') && h === 12) h = 0;
        return h * 60 + m;
      }
      return null;
    }

    function minutesToTimeStr(mins) {
      if (mins === null || mins === undefined || isNaN(mins)) return '--:--';
      const h = Math.floor(mins / 60) % 24;
      const m = Math.round(mins % 60);
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    function minutesToTimeInputValue(mins) {
      if (mins === null || mins === undefined || isNaN(mins)) return '';
      const h = Math.floor(mins / 60) % 24;
      const m = Math.round(mins % 60);
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    }

    function formatDuration(totalMinutes) {
      const mins = Math.round(totalMinutes || 0);
      if (mins <= 0) return '0 د';
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      if (h === 0) return `${m} د`;
      if (m === 0) return `${h} س`;
      return `${h} س ${m} د`;
    }

    function formatMoney(val) {
      return Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function getArabicDayName(dateStr) {
      try {
        const parts = dateStr.split(/[-/]/);
        let d;
        if (parts[0].length === 4) {
          d = new Date(parts[0], parts[1] - 1, parts[2]);
        } else {
          d = new Date(parts[2], parts[1] - 1, parts[0]);
        }
        if (isNaN(d.getTime())) return '';
        return d.toLocaleDateString('ar-EG', { weekday: 'long' });
      } catch {
        return '';
      }
    }


    const SHIFT_SETTINGS_STORAGE_KEY = 'ofaq_hr_shift_settings_v1';

    function readShiftSettingsFromForm() {
      return {
        start: document.getElementById('cfg-start').value || '09:00',
        end: document.getElementById('cfg-end').value || '17:00',
        grace: document.getElementById('cfg-grace').value || '15',
        days: document.getElementById('cfg-days').value || '30',
        leaves: document.getElementById('cfg-allowed-leaves').value || '4',
        lateMult: document.getElementById('cfg-late-mult').value || '1',
        otMult: document.getElementById('cfg-ot-mult').value || '1.5',
        deductEarly: document.getElementById('cfg-deduct-early').checked
      };
    }

    function persistShiftSettings(showFeedback = true) {
      try {
        ofaqLocalStorage.setItem(SHIFT_SETTINGS_STORAGE_KEY, JSON.stringify(readShiftSettingsFromForm()));
        const state = document.getElementById('shift-settings-save-state');
        if (state && showFeedback) {
          state.textContent = 'تم حفظ الإعدادات';
          clearTimeout(window.__ofaqSettingsFeedbackTimer);
          window.__ofaqSettingsFeedbackTimer = setTimeout(() => { state.textContent = ''; }, 2400);
        }
      } catch (error) {
        console.warn('Could not persist shift settings:', error);
        alert('تعذر حفظ الإعدادات في مساحة التخزين المحلية.');
      }
    }

    function restoreShiftSettings() {
      try {
        const saved = JSON.parse(ofaqLocalStorage.getItem(SHIFT_SETTINGS_STORAGE_KEY) || 'null');
        if (!saved || typeof saved !== 'object') return;
        document.getElementById('cfg-start').value = saved.start || '09:00';
        document.getElementById('cfg-end').value = saved.end || '17:00';
        document.getElementById('cfg-grace').value = saved.grace ?? '15';
        document.getElementById('cfg-days').value = saved.days ?? '30';
        document.getElementById('cfg-allowed-leaves').value = saved.leaves ?? '4';
        document.getElementById('cfg-late-mult').value = saved.lateMult || '1';
        document.getElementById('cfg-ot-mult').value = saved.otMult || '1.5';
        document.getElementById('cfg-deduct-early').checked = saved.deductEarly !== false;
      } catch (error) {
        console.warn('Saved shift settings are unreadable:', error);
      }
    }

    function saveShiftSettingsAndRecalculate() {
      persistShiftSettings(true);
      recalculateAll();
    }

    function getShiftConfig() {
      const startMins = timeStrToMinutes(document.getElementById('cfg-start').value) ?? 540;
      let endMins = timeStrToMinutes(document.getElementById('cfg-end').value) ?? 1020;
      if (endMins <= startMins) endMins += 24 * 60;

      const graceMins = parseInt(document.getElementById('cfg-grace').value, 10) || 0;
      const monthDays = parseInt(document.getElementById('cfg-days').value, 10) || 30;
      const allowedLeaves = parseInt(document.getElementById('cfg-allowed-leaves').value, 10) ?? 4;
      const lateMultRaw = document.getElementById('cfg-late-mult').value;

      let lateMode = 'hourly';
      let lateMult = 0;
      let lateDayFraction = 0;

      if (lateMultRaw === '0.25day') {
        lateMode = 'dayFraction';
        lateDayFraction = 0.25;
      } else if (lateMultRaw === '0.5day') {
        lateMode = 'dayFraction';
        lateDayFraction = 0.5;
      } else if (lateMultRaw === '1day') {
        lateMode = 'dayFraction';
        lateDayFraction = 1;
      } else {
        lateMode = 'hourly';
        lateMult = parseFloat(lateMultRaw) || 0;
      }

      const otMult = parseFloat(document.getElementById('cfg-ot-mult').value) || 0;
      const deductEarly = document.getElementById('cfg-deduct-early').checked;
      const shiftDurationMins = endMins - startMins;

      document.getElementById('display-shift-hours').textContent = (shiftDurationMins / 60).toFixed(1) + ' ساعة';
      document.getElementById('display-req-days').textContent = Math.max(0, monthDays - allowedLeaves) + ' يوم';

      return { startMins, endMins, graceMins, monthDays, allowedLeaves, lateMode, lateMult, lateDayFraction, otMult, deductEarly, shiftDurationMins };
    }

    function resetSettings() {
      if (!hasPermission('settings')) return;
      document.getElementById('cfg-start').value = '09:00';
      document.getElementById('cfg-end').value = '17:00';
      document.getElementById('cfg-grace').value = '15';
      document.getElementById('cfg-days').value = '30';
      document.getElementById('cfg-allowed-leaves').value = '4';
      document.getElementById('cfg-late-mult').value = '1';
      document.getElementById('cfg-ot-mult').value = '1.5';
      document.getElementById('cfg-deduct-early').checked = true;
      persistShiftSettings(true);
      recalculateAll();
    }

    const fileInput = document.getElementById('excel-input');
    const dropZone = document.getElementById('drop-zone');

    fileInput.addEventListener('change', (e) => {
      if (!hasPermission('attendance')) return;
      if (e.target.files.length > 0) handleExcelFile(e.target.files[0]);
    });

    dropZone.addEventListener('dragover', (e) => {
      if (!hasPermission('attendance')) return;
      e.preventDefault();
      dropZone.classList.add('border-emerald-500', 'bg-emerald-50/60');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-emerald-500', 'bg-emerald-50/60');
    });

    dropZone.addEventListener('drop', (e) => {
      if (!hasPermission('attendance')) return;
      e.preventDefault();
      dropZone.classList.remove('border-emerald-500', 'bg-emerald-50/60');
      if (e.dataTransfer.files.length > 0) {
        handleExcelFile(e.dataTransfer.files[0]);
      }
    });

    function parseExcelDate(val) {
      if (val === null || val === undefined || val === '') return null;
      if (typeof val === 'number') {
        const dateObj = XLSX.SSF.parse_date_code(val);
        if (dateObj) {
          return `${dateObj.y}-${String(dateObj.m).padStart(2, '0')}-${String(dateObj.d).padStart(2, '0')}`;
        }
      }
      const str = fixArabicEncoding(val).trim();
      const dateMatch = str.match(/(\d{4}[-/]\d{1,2}[-/]\d{1,2})|(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/);
      if (dateMatch) {
        return dateMatch[0].replace(/\//g, '-');
      }
      return str.split(' ')[0];
    }

    function parseExcelTime(val) {
      if (val === null || val === undefined || val === '') return null;
      if (typeof val === 'number') {
        const fraction = val % 1;
        return Math.round(fraction * 24 * 60);
      }
      const str = fixArabicEncoding(val).trim();
      const timeMatch = str.match(/(\d{1,2}:\d{2}(?::\d{2})?\s*(?:AM|PM|ص|م)?)/i);
      if (timeMatch) {
        return timeStrToMinutes(timeMatch[1]);
      }
      return null;
    }

    function sheetToNormalizedRows(worksheet) {
      const rawMatrix = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
      if (!rawMatrix || rawMatrix.length === 0) return [];

      const matrix = rawMatrix.map(row =>
        row.map(cell => (typeof cell === 'string' ? fixArabicEncoding(cell) : cell))
      );

      const headerKeywords = ['اسم', 'الموظف', 'كود', 'رقم', 'تاريخ', 'حضور', 'انصراف', 'دخول', 'خروج', 'وقت', 'بصمة', 'غياب', 'name', 'employee', 'id', 'code', 'date', 'in', 'out', 'time', 'punch', 'badge', 'pin', 'absent'];
      let headerRowIndex = 0;
      let bestScore = -1;

      for (let i = 0; i < Math.min(matrix.length, 15); i++) {
        const rowCells = matrix[i].map(c => String(c || '').toLowerCase().trim());
        let score = 0;
        rowCells.forEach(cell => {
          if (cell && headerKeywords.some(kw => cell.includes(kw))) score++;
        });
        if (score > bestScore && score >= 2) {
          bestScore = score;
          headerRowIndex = i;
        }
      }

      const headers = matrix[headerRowIndex].map((h, idx) => String(h || '').trim() || `col_${idx}`);
      const objects = [];
      for (let r = headerRowIndex + 1; r < matrix.length; r++) {
        const rowArr = matrix[r];
        if (!rowArr || rowArr.every(cell => String(cell || '').trim() === '')) continue;
        const obj = {};
        headers.forEach((h, cIdx) => {
          obj[h] = rowArr[cIdx] !== undefined ? rowArr[cIdx] : '';
        });
        objects.push(obj);
      }
      return objects;
    }

    let pendingAttendanceImport = null;

    function handleExcelFile(file) {
      if (!file || !/\.(xlsx|xls|csv)$/i.test(file.name)) {
        alert('يرجى اختيار ملف بصيغة XLSX أو XLS أو CSV.');
        return;
      }
      document.getElementById('selected-filename').textContent = `الملف المحدد: ${file.name}`;
      const badge = document.getElementById('file-badge');
      badge.classList.remove('hidden');
      badge.textContent = 'جاري المعالجة...';

      const reader = new FileReader();
      reader.onload = function(e) {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array', codepage: 1256 });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rows = sheetToNormalizedRows(worksheet);

          if (!rows || rows.length === 0) {
            alert('الملف فارغ أو لا يحتوي على بيانات صالحة.');
            return;
          }

          pendingAttendanceImport = { rows, fileName: file.name, sheetName: firstSheetName };
          showAttendanceImportPreview(rows, file.name, firstSheetName);
          badge.textContent = `جاهز للمراجعة • ${rows.length} سجل`;
        } catch (err) {
          console.error(err);
          alert('حدث خطأ أثناء قراءة ملف الإكسل. تأكد من أن الملف غير محمي بكلمة مرور.');
        }
      };
      reader.readAsArrayBuffer(file);
    }


    function showAttendanceImportPreview(rows, fileName, sheetName) {
      const modal = document.getElementById('ofaq-import-preview');
      const head = document.getElementById('ofaq-preview-head');
      const body = document.getElementById('ofaq-preview-body');
      const summary = document.getElementById('ofaq-preview-summary');
      const warnings = document.getElementById('ofaq-preview-warnings');
      const keys = Object.keys(rows[0] || {}).slice(0, 7);
      summary.textContent = `${fileName} • الورقة: ${sheetName} • إجمالي السجلات: ${rows.length}`;
      head.innerHTML = '';
      body.innerHTML = '';
      const trHead = document.createElement('tr');
      keys.forEach(key => {
        const th = document.createElement('th');
        th.textContent = key;
        trHead.appendChild(th);
      });
      head.appendChild(trHead);
      rows.slice(0, 8).forEach(row => {
        const tr = document.createElement('tr');
        keys.forEach(key => {
          const td = document.createElement('td');
          td.textContent = String(row[key] ?? '');
          tr.appendChild(td);
        });
        body.appendChild(tr);
      });
      const nameDetected = keys.some(k => /اسم|name|employee/i.test(k));
      const idDetected = keys.some(k => /كود|رقم|id|code|pin|badge/i.test(k));
      if (!nameDetected && !idDetected) {
        warnings.textContent = 'تنبيه: لم يتم التعرف بوضوح على عمود اسم الموظف أو الكود. راجع عناوين الأعمدة قبل التأكيد.';
        warnings.classList.remove('hidden');
      } else {
        warnings.textContent = '';
        warnings.classList.add('hidden');
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeAttendancePreview() {
      const modal = document.getElementById('ofaq-import-preview');
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      pendingAttendanceImport = null;
      const input = document.getElementById('excel-input');
      if (input) input.value = '';
    }

    function confirmAttendanceImport() {
      if (!pendingAttendanceImport) return;
      const { rows, fileName } = pendingAttendanceImport;
      const badge = document.getElementById('file-badge');
      try {
        processRawRows(rows, fileName);
        if (badge) badge.textContent = `تم استيراد ${employeesData.length} موظف (${currentMonthKey})`;
        const modal = document.getElementById('ofaq-import-preview');
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        pendingAttendanceImport = null;
        document.getElementById('excel-input').value = '';
        alert(`تم استيراد الملف بنجاح. عدد الموظفين: ${employeesData.length}`);
      } catch (error) {
        console.error(error);
        alert('حدث خطأ أثناء اعتماد الملف. لم تكتمل عملية الاستيراد.');
      }
    }

    function processRawRows(rows, sourceFileName = '') {
      const sampleKeys = Object.keys(rows[0]);

      const findKey = (patterns, excludePatterns = []) => {
        for (const p of patterns) {
          const exact = sampleKeys.find(k => {
            const lk = k.toLowerCase().trim();
            if (excludePatterns.some(ex => lk.includes(ex))) return false;
            return lk === p || lk.includes(p);
          });
          if (exact) return exact;
        }
        return undefined;
      };

      const nameKey = findKey(['اسم الموظف', 'الاسم', 'اسم', 'employee name', 'full name', 'name', 'employee', 'user']);
      const idKey = findKey(['كود الموظف', 'رقم الموظف', 'الكود', 'كود', 'ac-no', 'emp id', 'badge', 'pin', 'enroll', 'id', 'code', 'no']);
      const dateKey = findKey(['التاريخ', 'تاريخ', 'اليوم', 'date', 'day']);
      const inKey = findKey(['وقت الحضور', 'وقت الدخول', 'حضور', 'دخول', 'clock in', 'check in', 'first in', 'in', 'start'], ['مجدول', 'رسمي', 'must', 'on duty', 'schedule']);
      const outKey = findKey(['وقت الانصراف', 'وقت الخروج', 'انصراف', 'خروج', 'clock out', 'check out', 'last out', 'out', 'end'], ['مجدول', 'رسمي', 'must', 'off duty', 'schedule']);
      const absentKey = findKey(['غياب', 'حالة الغياب', 'الحالة', 'ملاحظات', 'absent', 'absence', 'status', 'exception']);
      const singleTimeKey = findKey(['وقت البصمة', 'الوقت', 'وقت', 'بصمة', 'datetime', 'timestamp', 'punch', 'time'], ['عمل', 'تأخير', 'إضافي', 'work', 'late', 'overtime', 'ot']);

      const groupedMap = new Map();

      rows.forEach((row, idx) => {
        let empName = nameKey ? fixArabicEncoding(row[nameKey]).trim() : '';
        let empId = idKey ? fixArabicEncoding(row[idKey]).trim() : '';

        if (!empName && !empId) return;
        if (!empName) empName = `موظف #${empId}`;
        if (!empId) empId = `EMP-${empName}`;

        const uniqueEmpKey = `${empId}__${empName}`;

        let dateVal = dateKey ? parseExcelDate(row[dateKey]) : null;
        if (!dateVal && singleTimeKey) dateVal = parseExcelDate(row[singleTimeKey]);
        if (!dateVal && inKey) dateVal = parseExcelDate(row[inKey]);
        if (!dateVal) dateVal = `يوم ${idx + 1}`;

        const dayGroupKey = `${uniqueEmpKey}|||${dateVal}`;

        if (!groupedMap.has(dayGroupKey)) {
          groupedMap.set(dayGroupKey, {
            empKey: uniqueEmpKey,
            empId,
            empName,
            date: dateVal,
            punches: [],
            explicitIn: null,
            explicitOut: null,
            isExplicitAbsent: false
          });
        }

        const record = groupedMap.get(dayGroupKey);

        if (absentKey) {
          const absRaw = fixArabicEncoding(row[absentKey]).trim().toLowerCase();
          if (absRaw === 'true' || absRaw === '1' || absRaw === 'yes' || absRaw === 'نعم' || absRaw === 'غ' || absRaw.includes('غياب') || absRaw.includes('absent')) {
            record.isExplicitAbsent = true;
          }
        }

        if (inKey || outKey) {
          let inMins = inKey ? parseExcelTime(row[inKey]) : null;
          let outMins = outKey ? parseExcelTime(row[outKey]) : null;

          if (inMins === 0 && (outMins === 0 || outMins === null)) {
            inMins = null;
            outMins = null;
          }

          if (inMins !== null) {
            record.punches.push(inMins);
            if (record.explicitIn === null || inMins < record.explicitIn) record.explicitIn = inMins;
          }
          if (outMins !== null) {
            record.punches.push(outMins);
            if (record.explicitOut === null || outMins > record.explicitOut) record.explicitOut = outMins;
          }
        } else if (singleTimeKey) {
          const tMins = parseExcelTime(row[singleTimeKey]);
          if (tMins !== null && tMins !== 0) record.punches.push(tMins);
        }
      });

      const consolidatedDays = [];
      groupedMap.forEach((rec) => {
        rec.punches.sort((a, b) => a - b);
        let checkIn = rec.explicitIn !== null ? rec.explicitIn : (rec.punches.length > 0 ? rec.punches[0] : null);
        let checkOut = rec.explicitOut !== null ? rec.explicitOut : (rec.punches.length > 1 ? rec.punches[rec.punches.length - 1] : null);

        if (checkIn !== null && checkOut === checkIn && rec.punches.length === 1) {
          checkOut = null;
        }

        const finalIn = rec.isExplicitAbsent ? null : checkIn;
        const finalOut = rec.isExplicitAbsent ? null : checkOut;

        consolidatedDays.push({
          empKey: rec.empKey,
          empId: rec.empId,
          empName: rec.empName,
          date: rec.date,
          origCheckIn: finalIn,
          origCheckOut: finalOut,
          checkIn: finalIn,
          checkOut: finalOut,
          note: ''
        });
      });

      rawAttendanceRecords = consolidatedDays;
      currentMonthKey = detectMonthKeyFromDays(consolidatedDays, sourceFileName);
      recalculateAll(true, true);
    }

    function populateEmployeeDropdown() {
      const selectEl = document.getElementById('employee-select');
      const prevVal = selectEl.value;

      let optionsHtml = `<option value="ALL">-- عرض جميع الموظفين (${employeesData.length} موظف) --</option>`;
      employeesData.forEach(emp => {
        optionsHtml += `<option value="${emp.empKey}">${emp.empName} (كود: ${emp.empId})</option>`;
      });

      selectEl.innerHTML = optionsHtml;
      if (prevVal && (prevVal === 'ALL' || employeesData.some(e => e.empKey === prevVal))) {
        selectEl.value = prevVal;
      } else {
        selectEl.value = 'ALL';
      }
    }

    function recalculateAll(refreshDropdown = false, shouldSaveToArchive = true) {
      const cfg = getShiftConfig();
      const empMap = new Map();
      const monthMeta = (currentMonthKey && monthsArchive[currentMonthKey] && monthsArchive[currentMonthKey].meta)
        ? monthsArchive[currentMonthKey].meta
        : {};

      rawAttendanceRecords.forEach((day, recIndex) => {
        if (!empMap.has(day.empKey)) {
          const saved = normalizeMetaObj(monthMeta[day.empKey] || {});
          empMap.set(day.empKey, {
            empKey: day.empKey,
            empId: day.empId,
            empName: day.empName,
            days: [],
            presentDays: 0,
            workedMins: 0,
            lateMins: 0,
            earlyLeaveMins: 0,
            overtimeMins: 0,
            lateDaysCount: 0,
            baseSalary: saved.baseSalary,
            advance: saved.advance,
            nightShiftAllowance: saved.nightShiftAllowance,
            salesCommission: saved.salesCommission,
            bonus: saved.bonus,
            manualDeduction: saved.manualDeduction,
            notes: saved.notes
          });
        }

        const emp = empMap.get(day.empKey);
        let dayWorkedMins = 0;
        let dayLateMins = 0;
        let dayEarlyMins = 0;
        let dayOtMins = 0;
        let status = 'حضور مكتمل';

        if (day.checkIn !== null && day.checkOut !== null) {
          let outAdjusted = day.checkOut;
          if (outAdjusted < day.checkIn) outAdjusted += 24 * 60;

          dayWorkedMins = Math.max(0, outAdjusted - day.checkIn);

          if (day.checkIn > cfg.startMins + cfg.graceMins) {
            dayLateMins = day.checkIn - cfg.startMins;
          }

          if (cfg.deductEarly && outAdjusted < cfg.endMins) {
            dayEarlyMins = cfg.endMins - outAdjusted;
          }

          if (outAdjusted > cfg.endMins) {
            dayOtMins = outAdjusted - cfg.endMins;
          }

          emp.presentDays += 1;
          if (dayLateMins > 0 || dayEarlyMins > 0) status = 'تأخير';
          else if (dayOtMins > 0) status = 'إضافي';

        } else if (day.checkIn !== null && day.checkOut === null) {
          emp.presentDays += 1;
          if (day.checkIn > cfg.startMins + cfg.graceMins) {
            dayLateMins = day.checkIn - cfg.startMins;
          }
          dayWorkedMins = Math.max(0, cfg.shiftDurationMins - dayLateMins);
          status = 'بصمة ناقصة';
        } else {
          status = 'غياب';
        }

        const dayTotalLate = dayLateMins + dayEarlyMins;
        if (dayTotalLate > 0) {
          emp.lateDaysCount += 1;
        }

        emp.workedMins += dayWorkedMins;
        emp.lateMins += dayTotalLate;
        emp.overtimeMins += dayOtMins;

        emp.days.push({
          ...day,
          recIndex,
          dayName: getArabicDayName(day.date),
          workedMins: dayWorkedMins,
          totalLateMins: dayTotalLate,
          otMins: dayOtMins,
          status
        });
      });

      employeesData = Array.from(empMap.values()).map(emp => computeEmployeeFinancials(emp, cfg));

      if (shouldSaveToArchive && rawAttendanceRecords.length > 0) {
        saveCurrentStateToMonthArchive();
      }

      if (refreshDropdown) {
        populateEmployeeDropdown();
      }
      renderTable();
      updateKPIs();
    }

    function updateDayPunchSettlement(recIndex, field, timeVal) {
      if (!hasPermission('attendance')) {
        alert('ليس لديك صلاحية تسوية البصمات.');
        return;
      }
      const rec = rawAttendanceRecords[recIndex];
      if (!rec) return;

      if (timeVal === '') {
        rec[field] = null;
      } else {
        const mins = timeStrToMinutes(timeVal);
        if (mins === null) return;
        rec[field] = mins;
      }

      if (!rec.note || !rec.note.trim()) {
        rec.note = field === 'checkIn' ? 'تسوية بصمة دخول' : 'تسوية بصمة خروج';
      }

      recalculateAll(false, true);
      if (currentModalEmpId) {
        openDetailsModal(currentModalEmpId);
      }
    }

    function updateDaySettlementNote(recIndex, noteText) {
      if (!hasPermission('attendance')) return;
      const rec = rawAttendanceRecords[recIndex];
      if (!rec) return;
      rec.note = noteText;
      saveCurrentStateToMonthArchive();
    }

    function resetDayPunchToOriginal(recIndex) {
      if (!hasPermission('attendance')) return;
      const rec = rawAttendanceRecords[recIndex];
      if (!rec) return;
      rec.checkIn = rec.origCheckIn !== undefined ? rec.origCheckIn : rec.checkIn;
      rec.checkOut = rec.origCheckOut !== undefined ? rec.origCheckOut : rec.checkOut;
      rec.note = '';
      recalculateAll(false, true);
      if (currentModalEmpId) {
        openDetailsModal(currentModalEmpId);
      }
    }

    function computeEmployeeFinancials(emp, cfg = getShiftConfig()) {
      const shiftHours = cfg.shiftDurationMins / 60;
      const dailyRate = cfg.monthDays > 0 ? (emp.baseSalary / cfg.monthDays) : 0;
      const hourlyRate = shiftHours > 0 ? (dailyRate / shiftHours) : 0;

      const requiredWorkDays = Math.max(0, cfg.monthDays - cfg.allowedLeaves);
      const unexcusedAbsenceDays = Math.max(0, requiredWorkDays - emp.presentDays);
      const paidDaysCount = Math.min(cfg.monthDays, emp.presentDays + cfg.allowedLeaves);

      const absenceDeduction = unexcusedAbsenceDays * dailyRate;
      const lateHours = emp.lateMins / 60;
      const otHours = emp.overtimeMins / 60;

      let lateDeduction = 0;
      if (cfg.lateMode === 'dayFraction') {
        lateDeduction = (emp.lateDaysCount || 0) * cfg.lateDayFraction * dailyRate;
      } else {
        lateDeduction = lateHours * hourlyRate * cfg.lateMult;
      }

      const totalAttendanceDeduction = absenceDeduction + lateDeduction;
      const overtimePay = otHours * hourlyRate * cfg.otMult;

      const advance = Number(emp.advance) || 0;
      const nightShiftAllowance = Number(emp.nightShiftAllowance) || 0;
      const salesCommission = Number(emp.salesCommission) || 0;
      const bonus = Number(emp.bonus) || 0;
      const manualDeduction = Number(emp.manualDeduction) || 0;
      const notes = String(emp.notes || '');

      const totalAdditions = overtimePay + nightShiftAllowance + salesCommission + bonus;
      const totalDeductions = totalAttendanceDeduction + advance + manualDeduction;

      const netSalary = Math.max(0, emp.baseSalary + totalAdditions - totalDeductions);

      const detailedDays = emp.days.map(d => {
        let dayDeduction = 0;
        if (d.status !== 'غياب' && d.totalLateMins > 0) {
          if (cfg.lateMode === 'dayFraction') {
            dayDeduction = cfg.lateDayFraction * dailyRate;
          } else {
            dayDeduction = (d.totalLateMins / 60) * hourlyRate * cfg.lateMult;
          }
        }
        return { ...d, dayDeduction };
      });

      return {
        ...emp,
        days: detailedDays,
        shiftHours,
        dailyRate,
        hourlyRate,
        requiredWorkDays,
        unexcusedAbsenceDays,
        paidDaysCount,
        absenceDeduction,
        lateDeduction,
        totalAttendanceDeduction,
        overtimePay,
        advance,
        nightShiftAllowance,
        salesCommission,
        bonus,
        manualDeduction,
        notes,
        totalAdditions,
        totalDeductions,
        netSalary
      };
    }

    function updateEmployeeField(empKey, field, value) {
      if (!hasPermission('payroll')) return;
      const idx = employeesData.findIndex(e => e.empKey === empKey);
      if (idx === -1) return;

      if (field === 'notes') {
        employeesData[idx].notes = String(value || '');
        saveCurrentStateToMonthArchive();
        return;
      }

      const numVal = parseFloat(value) || 0;
      employeesData[idx][field] = numVal;
      employeesData[idx] = computeEmployeeFinancials(employeesData[idx]);
      const emp = employeesData[idx];

      const rowEl = document.getElementById(`row-${idx}`);
      if (rowEl) {
        rowEl.querySelector('.cell-total-ded').innerHTML = emp.totalAttendanceDeduction > 0
          ? `<div>-${formatMoney(emp.totalAttendanceDeduction)}</div><div class="text-[10px] text-slate-400 font-normal">غ:${formatMoney(emp.absenceDeduction)} ت:${formatMoney(emp.lateDeduction)}</div>`
          : '0.00';
        rowEl.querySelector('.cell-ot-pay').textContent = emp.overtimePay > 0 ? `+${formatMoney(emp.overtimePay)}` : '0.00';
        rowEl.querySelector('.cell-net').textContent = formatMoney(emp.netSalary) + ' ج.م';
      }
      saveCurrentStateToMonthArchive();
      updateKPIs();
    }

    function renderTable() {
      const tbody = document.getElementById('employees-tbody');
      const selectedEmpKey = document.getElementById('employee-select').value;
      const cfg = getShiftConfig();
      const canPayroll = hasPermission('payroll');
      const disabledAttr = canPayroll ? '' : 'disabled';

      if (employeesData.length === 0) return;

      const searchValue = (document.getElementById('employee-search')?.value || '').trim().toLocaleLowerCase('ar');
      const attendanceFilter = document.getElementById('attendance-filter')?.value || 'ALL';
      const filtered = employeesData.filter(emp => {
        const selectedMatch = selectedEmpKey === 'ALL' || emp.empKey === selectedEmpKey;
        const searchText = `${emp.empName || ''} ${emp.empId || ''} ${emp.empKey || ''}`.toLocaleLowerCase('ar');
        const searchMatch = !searchValue || searchText.includes(searchValue);
        const absence = Number(emp.unexcusedAbsenceDays || 0) > 0;
        const late = Number(emp.lateMins || 0) > 0;
        const overtime = Number(emp.overtimeMins || 0) > 0;
        let statusMatch = true;
        if (attendanceFilter === 'absence') statusMatch = absence;
        else if (attendanceFilter === 'late') statusMatch = late;
        else if (attendanceFilter === 'overtime') statusMatch = overtime;
        else if (attendanceFilter === 'regular') statusMatch = !absence && !late;
        return selectedMatch && searchMatch && statusMatch;
      });

      const countLabel = document.getElementById('employee-results-count');
      if (countLabel) countLabel.textContent = `${filtered.length} من ${employeesData.length} موظف`;
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="16" class="py-12 text-center text-slate-500 ofaq-empty-state">
          <div class="flex flex-col items-center gap-2"><i data-lucide="search-x" class="w-8 h-8 opacity-60"></i>
          <strong>لا توجد نتائج مطابقة</strong><span class="text-xs">جرّب تغيير كلمة البحث أو فلتر الحالة.</span></div>
        </td></tr>`;
        if (window.lucide) lucide.createIcons();
        return;
      }

      tbody.innerHTML = filtered.map((emp, index) => {
        const realIdx = employeesData.findIndex(e => e.empKey === emp.empKey);
        return `
          <tr id="row-${realIdx}" class="hover:bg-slate-50/90 transition group bg-white">
            <td class="py-3 px-2.5 font-bold text-slate-400">${index + 1}</td>
            <td class="py-3 px-2.5 sticky right-0 bg-white group-hover:bg-slate-50 z-10 border-l border-slate-100 ofaq-sticky-employee">
              <div class="font-bold text-slate-800 whitespace-nowrap">${emp.empName}</div>
              <div class="text-[11px] text-slate-400 font-mono">ID: ${emp.empId}</div>
            </td>
            <td class="py-3 px-2.5 text-center">
              <span class="inline-flex items-center justify-center bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded-full text-xs">
                ${emp.presentDays} يوم
              </span>
              <div class="text-[10px] text-emerald-700 font-semibold mt-0.5">+${cfg.allowedLeaves} إجازة</div>
            </td>
            <td class="py-3 px-2.5 text-center whitespace-nowrap">
              ${emp.unexcusedAbsenceDays > 0
                ? `<span class="bg-rose-100 text-rose-800 border border-rose-300 font-extrabold px-2 py-0.5 rounded-md text-xs">${emp.unexcusedAbsenceDays} غياب</span>`
                : `<span class="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-md text-xs">لا يوجد</span>`
              }
            </td>
            <td class="py-3 px-2.5 text-center font-bold text-teal-800 whitespace-nowrap">
              ${formatDuration(emp.workedMins)}
            </td>
            <td class="py-3 px-2.5 text-center whitespace-nowrap">
              ${emp.lateMins > 0 
                ? `<span class="bg-rose-50 text-rose-700 border border-rose-200 font-bold px-2 py-0.5 rounded-md text-xs">${formatDuration(emp.lateMins)}</span>`
                : `<span class="text-emerald-600 font-semibold text-xs">منتظم</span>`
              }
            </td>
            <td class="py-3 px-2.5 text-center whitespace-nowrap">
              ${emp.overtimeMins > 0 
                ? `<span class="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold px-2 py-0.5 rounded-md text-xs">+${formatDuration(emp.overtimeMins)}</span>`
                : `<span class="text-slate-400 text-xs">-</span>`
              }
            </td>
            <td class="py-3 px-2.5 bg-blue-50/30">
              <input type="number" step="50" min="0" ${disabledAttr}
                value="${emp.baseSalary || ''}"
                placeholder="الراتب"
                oninput="updateEmployeeField('${emp.empKey}', 'baseSalary', this.value)"
                class="w-24 rounded-lg border border-blue-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 bg-white px-2 py-1.5 text-xs font-extrabold text-slate-900 outline-none text-center disabled:bg-slate-100" />
            </td>
            <td class="py-3 px-2.5 text-center font-bold text-rose-600 whitespace-nowrap cell-total-ded">
              ${emp.totalAttendanceDeduction > 0
                ? `<div>-${formatMoney(emp.totalAttendanceDeduction)}</div><div class="text-[10px] text-slate-400 font-normal">غ:${formatMoney(emp.absenceDeduction)} ت:${formatMoney(emp.lateDeduction)}</div>`
                : '0.00'
              }
            </td>
            <td class="py-3 px-2.5 text-center font-bold text-emerald-600 whitespace-nowrap cell-ot-pay">
              ${emp.overtimePay > 0 ? `+${formatMoney(emp.overtimePay)}` : '0.00'}
            </td>
            <td class="py-3 px-2.5">
              <input type="number" min="0" step="10" ${disabledAttr} title="بدل سهر (+)" placeholder="بدل سهر"
                value="${emp.nightShiftAllowance || ''}"
                oninput="updateEmployeeField('${emp.empKey}', 'nightShiftAllowance', this.value)"
                class="w-20 rounded-lg border border-amber-300 bg-amber-50/40 focus:border-amber-500 px-2 py-1 text-xs font-bold text-amber-900 outline-none text-center disabled:bg-slate-100" />
            </td>
            <td class="py-3 px-2.5">
              <input type="number" min="0" step="10" ${disabledAttr} title="عمولات البيع (+)" placeholder="عمولة"
                value="${emp.salesCommission || ''}"
                oninput="updateEmployeeField('${emp.empKey}', 'salesCommission', this.value)"
                class="w-20 rounded-lg border border-cyan-300 bg-cyan-50/40 focus:border-cyan-500 px-2 py-1 text-xs font-bold text-cyan-900 outline-none text-center disabled:bg-slate-100" />
            </td>
            <td class="py-3 px-2.5">
              <input type="number" min="0" step="10" ${disabledAttr} title="سلف مستحقة الخصم (-)" placeholder="سلفة"
                value="${emp.advance || ''}"
                oninput="updateEmployeeField('${emp.empKey}', 'advance', this.value)"
                class="w-20 rounded-lg border border-rose-300 bg-rose-50/40 focus:border-rose-500 px-2 py-1 text-xs font-bold text-rose-900 outline-none text-center disabled:bg-slate-100" />
            </td>
            <td class="py-3 px-2.5">
              <div class="flex items-center gap-1">
                <input type="number" ${disabledAttr} title="حوافز / بدلات (+)" placeholder="+بدل"
                  value="${emp.bonus || ''}"
                  oninput="updateEmployeeField('${emp.empKey}', 'bonus', this.value)"
                  class="w-14 rounded border border-emerald-200 bg-emerald-50/30 px-1 py-1 text-xs font-bold text-emerald-800 outline-none text-center disabled:bg-slate-100" />
                <input type="number" ${disabledAttr} title="خصومات إضافية (-)" placeholder="-خصم"
                  value="${emp.manualDeduction || ''}"
                  oninput="updateEmployeeField('${emp.empKey}', 'manualDeduction', this.value)"
                  class="w-14 rounded border border-rose-200 bg-rose-50/30 px-1 py-1 text-xs font-bold text-rose-800 outline-none text-center disabled:bg-slate-100" />
              </div>
            </td>
            <td class="py-3 px-2.5 bg-emerald-50/50 font-extrabold text-emerald-900 text-xs sm:text-sm whitespace-nowrap cell-net">
              ${formatMoney(emp.netSalary)} ج.م
            </td>
            <td class="py-3 px-2.5 text-center">
              <button onclick="openDetailsModal('${emp.empKey}')" class="inline-flex items-center gap-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 px-2 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap">
                <i data-lucide="file-check-2" class="w-3.5 h-3.5"></i>
                مراجعة
              </button>
            </td>
          </tr>
        `;
      }).join('');

      lucide.createIcons();
    }

    function updateKPIs() {
      const totalEmps = employeesData.length;
      const totalWorkedMins = employeesData.reduce((acc, e) => acc + e.workedMins, 0);
      const totalLateMins = employeesData.reduce((acc, e) => acc + e.lateMins, 0);
      const totalNetPayroll = employeesData.reduce((acc, e) => acc + e.netSalary, 0);
      const employeesWithAttendance = employeesData.filter(e => Number(e.presentDays || 0) > 0).length;
      const totalPresentDays = employeesData.reduce((acc, e) => acc + Number(e.presentDays || 0), 0);
      const totalAbsenceDays = employeesData.reduce((acc, e) => acc + Number(e.unexcusedAbsenceDays || 0), 0);

      document.getElementById('kpi-employees').textContent = totalEmps;
      document.getElementById('kpi-hours').textContent = formatDuration(totalWorkedMins);
      document.getElementById('kpi-late').textContent = formatDuration(totalLateMins);
      document.getElementById('kpi-payroll').textContent = formatMoney(totalNetPayroll) + ' ج.م';
      const attendanceKpi = document.getElementById('kpi-attendance-employees');
      const presentDaysKpi = document.getElementById('kpi-present-days');
      const absenceDaysKpi = document.getElementById('kpi-absence-days');
      if (attendanceKpi) attendanceKpi.textContent = employeesWithAttendance;
      if (presentDaysKpi) presentDaysKpi.textContent = totalPresentDays + ' يوم';
      if (absenceDaysKpi) absenceDaysKpi.textContent = totalAbsenceDays + ' يوم';
      updateDashboardInsights({ totalEmps, employeesWithAttendance, totalAbsenceDays, totalLateMins });
    }

    function renderAttendanceEmployeeRows() {
      const tbody = document.getElementById('attendance-employee-rows');
      const countEl = document.getElementById('attendance-employee-count');
      if (!tbody) return;

      if (!rawAttendanceRecords.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="attendance-employee-empty">ارفع ملف البصمة لعرض أسماء الموظفين وتفاصيل حضورهم.</td></tr>';
        if (countEl) countEl.textContent = '0 موظف';
        return;
      }

      const summary = new Map();
      rawAttendanceRecords.forEach(record => {
        if (!record.empKey) return;
        if (!summary.has(record.empKey)) {
          summary.set(record.empKey, { empKey: record.empKey, empName: record.empName || 'موظف', present: 0, absent: 0 });
        }
        const item = summary.get(record.empKey);
        if (record.checkIn !== null && record.checkIn !== undefined && record.checkIn !== '') item.present += 1;
        else item.absent += 1;
      });

      const rows = Array.from(summary.values()).sort((a, b) => b.absent - a.absent || a.empName.localeCompare(b.empName, 'ar'));
      tbody.innerHTML = rows.map(item => {
        const total = item.present + item.absent;
        const rate = total ? Math.round((item.present / total) * 100) : 0;
        const status = item.absent > 0
          ? '<span class="attendance-status attendance-status-warning">توجد أيام غياب</span>'
          : '<span class="attendance-status attendance-status-good">انتظام كامل</span>';
        const safeName = String(item.empName).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
        const safeKey = encodeURIComponent(String(item.empKey));
        return `<tr class="attendance-employee-row" data-employee-name="${safeName.toLocaleLowerCase('ar')}">
          <td><button type="button" class="attendance-employee-name" onclick="openDetailsModal(decodeURIComponent('${safeKey}'))">${safeName}</button></td>
          <td><strong class="attendance-number-present">${item.present}</strong></td>
          <td><strong class="attendance-number-absent">${item.absent}</strong></td>
          <td><div class="attendance-rate"><span>${rate}%</span><i><b style="width:${rate}%"></b></i></div></td>
          <td>${status}</td>
        </tr>`;
      }).join('');
      if (countEl) countEl.textContent = `${rows.length} موظف`;
    }

    function filterAttendanceEmployeeRows(query) {
      const normalized = String(query || '').trim().toLocaleLowerCase('ar');
      const rows = document.querySelectorAll('#attendance-employee-rows .attendance-employee-row');
      let visible = 0;
      rows.forEach(row => {
        const match = !normalized || (row.dataset.employeeName || '').includes(normalized);
        row.hidden = !match;
        if (match) visible += 1;
      });
      const countEl = document.getElementById('attendance-employee-count');
      if (countEl) countEl.textContent = `${visible} من ${rows.length} موظف`;
    }

    function updateDashboardInsights(metrics) {
      const attendanceEl = document.getElementById('dashboard-attendance-chart');
      const payrollEl = document.getElementById('dashboard-payroll-chart');
      const opsEl = document.getElementById('dashboard-ops-metrics');
      if (!attendanceEl || !payrollEl || !opsEl) return;

      const byDate = new Map();
      rawAttendanceRecords.forEach(record => {
        if (!record.date) return;
        const key = String(record.date);
        if (!byDate.has(key)) byDate.set(key, { present: 0, absent: 0 });
        const day = byDate.get(key);
        if (record.checkIn !== null && record.checkIn !== undefined) day.present += 1;
        else day.absent += 1;
      });
      const daily = Array.from(byDate.entries()).sort((a, b) => new Date(a[0]) - new Date(b[0]));
      if (!daily.length) {
        attendanceEl.innerHTML = '<div class="dashboard-chart-empty">ارفع ملف البصمة لعرض تحليل الحضور.</div>';
      } else {
        const visibleDays = daily.slice(-12);
        const maxCount = Math.max(1, ...visibleDays.map(([, v]) => v.present + v.absent));
        attendanceEl.innerHTML = visibleDays.map(([date, value]) => {
          const presentHeight = Math.max(value.present ? 5 : 0, Math.round((value.present / maxCount) * 145));
          const absentHeight = Math.max(value.absent ? 5 : 0, Math.round((value.absent / maxCount) * 145));
          const parsedDate = new Date(`${date}T00:00:00`);
          const label = Number.isNaN(parsedDate.getTime()) ? String(date).slice(0, 8) : parsedDate.toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' });
          return `<div class="dashboard-day-column" title="${label}: حضور ${value.present}، غياب ${value.absent}"><div class="dashboard-day-bars"><span class="dashboard-day-bar present" style="height:${presentHeight}px"></span><span class="dashboard-day-bar absent" style="height:${absentHeight}px"></span></div><span class="dashboard-day-label">${label}</span></div>`;
        }).join('');
      }

      // قائمة الموظفين أسفل رسم اتجاه الحضور
      renderAttendanceEmployeeRows();

      const topPayroll = [...employeesData].sort((a, b) => Number(b.netSalary || 0) - Number(a.netSalary || 0)).slice(0, 5);
      if (!topPayroll.length) {
        payrollEl.innerHTML = '<div class="dashboard-chart-empty">ستظهر مقارنة الرواتب بعد تحميل البيانات.</div>';
      } else {
        const maxSalary = Math.max(1, ...topPayroll.map(emp => Number(emp.netSalary || 0)));
        payrollEl.innerHTML = topPayroll.map(emp => {
          const amount = Math.max(0, Number(emp.netSalary || 0));
          const width = Math.max(amount > 0 ? 2 : 0, Math.round((amount / maxSalary) * 100));
          const safeName = String(emp.empName || 'موظف').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
          return `<div class="dashboard-payroll-row"><span class="dashboard-payroll-name" title="${safeName}">${safeName}</span><div class="dashboard-payroll-track"><div class="dashboard-payroll-fill" style="width:${width}%"></div></div><strong class="dashboard-payroll-value">${formatMoney(amount)}</strong></div>`;
        }).join('');
      }

      const lateMinutesLabel = formatDuration(metrics.totalLateMins);
      opsEl.innerHTML = `
        <div class="dashboard-ops-metric"><span>الموظفون المسجلون</span><strong>${metrics.totalEmps}</strong></div>
        <div class="dashboard-ops-metric"><span>موظفون لديهم حضور</span><strong>${metrics.employeesWithAttendance}</strong></div>
        <div class="dashboard-ops-metric"><span>أيام الغياب غير المبرر</span><strong>${metrics.totalAbsenceDays}</strong></div>
        <div class="dashboard-ops-metric"><span>إجمالي التأخير</span><strong>${lateMinutesLabel}</strong></div>`;
    }

    function openDetailsModal(empKey) {
      const emp = employeesData.find(e => e.empKey === empKey);
      if (!emp) return;
      const cfg = getShiftConfig();
      const canAtt = hasPermission('attendance');
      const disabledAttr = canAtt ? '' : 'disabled';
      currentModalEmpId = empKey;

      document.getElementById('modal-emp-name').innerHTML = `
        <i data-lucide="file-check-2" class="w-5 h-5 text-emerald-400"></i>
        <span>ورقة مراجعة الموظف: ${emp.empName} (كود: ${emp.empId})</span>
      `;
      document.getElementById('modal-emp-sub').textContent = `الحضور الفعلي: ${emp.presentDays} يوم | الإجازات المسموحة: ${cfg.allowedLeaves} أيام | الغياب الزائد: ${emp.unexcusedAbsenceDays} يوم | إجمالي التأخير: ${formatDuration(emp.lateMins)}`;

      document.getElementById('modal-formula-box').innerHTML = `
        <div class="font-extrabold text-indigo-900 mb-1.5 flex items-center gap-1.5">
          <i data-lucide="calculator" class="w-4 h-4 text-indigo-600"></i>
          حاسبة المطابقة المباشرة + استكمال البصمات المنسية:
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px] sm:text-xs leading-relaxed">
          <div class="bg-white/80 rounded-lg p-2 border border-indigo-100">
            <strong>1. أجر اليوم وأجر الساعة:</strong><br/>
            <span class="formula-line">أجر اليوم: <bdi dir="ltr">${formatMoney(emp.baseSalary)} ÷ ${cfg.monthDays} = ${formatMoney(emp.dailyRate)} ج.م</bdi></span>
            <span class="formula-line">أجر الساعة: <bdi dir="ltr">${formatMoney(emp.dailyRate)} ÷ ${emp.shiftHours.toFixed(1)} = ${formatMoney(emp.hourlyRate)} ج.م</bdi></span>
          </div>
          <div class="bg-white/80 rounded-lg p-2 border border-rose-100">
            <strong>2. خصم التأخيرات والغياب والسلف:</strong><br/>
            تأخير: <b class="text-rose-700">${formatMoney(emp.lateDeduction)}</b> (${emp.lateDaysCount} أيام تأخير)<br/>
            غياب: <b class="text-rose-700">${formatMoney(emp.absenceDeduction)}</b> | سلف: <b class="text-rose-700">${formatMoney(emp.advance)}</b>
          </div>
          <div class="bg-white/80 rounded-lg p-2 border border-emerald-100">
            <strong>3. الإضافي وبدل السهر والعمولات والحوافز:</strong><br/>
            إضافي: <b class="text-emerald-700">${formatMoney(emp.overtimePay)}</b> | بدل سهر: <b class="text-amber-700">${formatMoney(emp.nightShiftAllowance)}</b><br/>
            عمولات: <b class="text-cyan-700">${formatMoney(emp.salesCommission)}</b> | حوافز: <b class="text-emerald-700">${formatMoney(emp.bonus)}</b>
          </div>
        </div>
      `;

      document.getElementById('modal-summary-cards').innerHTML = `
        <div class="bg-white p-2 rounded-xl border border-blue-200">
          <div class="text-[10px] text-blue-600 font-semibold">الراتب الأساسي</div>
          <div class="text-xs sm:text-sm font-extrabold text-slate-800">${formatMoney(emp.baseSalary)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-rose-200">
          <div class="text-[10px] text-rose-500 font-semibold">غياب (${emp.unexcusedAbsenceDays}ي)</div>
          <div class="text-xs sm:text-sm font-extrabold text-rose-600">-${formatMoney(emp.absenceDeduction)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-rose-200">
          <div class="text-[10px] text-rose-500 font-semibold">تأخير (${formatDuration(emp.lateMins)})</div>
          <div class="text-xs sm:text-sm font-extrabold text-rose-600">-${formatMoney(emp.lateDeduction)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-rose-200">
          <div class="text-[10px] text-rose-600 font-semibold">السلف</div>
          <div class="text-xs sm:text-sm font-extrabold text-rose-700">-${formatMoney(emp.advance)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-emerald-200">
          <div class="text-[10px] text-emerald-600 font-semibold">قيمة الإضافي</div>
          <div class="text-xs sm:text-sm font-extrabold text-emerald-600">+${formatMoney(emp.overtimePay)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-amber-200">
          <div class="text-[10px] text-amber-700 font-semibold">بدل السهر</div>
          <div class="text-xs sm:text-sm font-extrabold text-amber-800">+${formatMoney(emp.nightShiftAllowance)}</div>
        </div>
        <div class="bg-white p-2 rounded-xl border border-cyan-200">
          <div class="text-[10px] text-cyan-700 font-semibold">عمولات البيع</div>
          <div class="text-xs sm:text-sm font-extrabold text-cyan-800">+${formatMoney(emp.salesCommission)}</div>
        </div>
        <div class="bg-emerald-700 text-white p-2 rounded-xl">
          <div class="text-[10px] text-emerald-100">صافي الراتب</div>
          <div class="text-xs sm:text-sm font-extrabold">${formatMoney(emp.netSalary)} ج.م</div>
        </div>
      `;

      document.getElementById('modal-days-tbody').innerHTML = emp.days.map(d => {
        let badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        if (d.status === 'تأخير' || d.status === 'غياب') badgeClass = 'bg-rose-50 text-rose-700 border-rose-200';
        else if (d.status === 'بصمة ناقصة') badgeClass = 'bg-amber-50 text-amber-800 border-amber-300';
        else if (d.status === 'إضافي') badgeClass = 'bg-blue-50 text-blue-700 border-blue-200';

        const isModified = (d.checkIn !== d.origCheckIn) || (d.checkOut !== d.origCheckOut) || Boolean(d.note);
        const missingIn = d.checkIn === null;
        const missingOut = d.checkOut === null;

        return `
          <tr class="hover:bg-slate-50 ${isModified ? 'bg-amber-50/30' : ''}">
            <td class="py-2 px-2.5 font-mono text-xs font-bold text-slate-700 whitespace-nowrap">${d.date}</td>
            <td class="py-2 px-2.5 text-xs text-slate-600 whitespace-nowrap">${d.dayName}</td>
            <td class="py-2 px-2.5 text-center">
              <input type="time" ${disabledAttr} value="${minutesToTimeInputValue(d.checkIn)}"
                onchange="updateDayPunchSettlement(${d.recIndex}, 'checkIn', this.value)"
                class="rounded border px-1.5 py-1 text-xs font-mono font-bold outline-none disabled:bg-slate-100 ${missingIn ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-slate-300 bg-white text-slate-800'}" />
            </td>
            <td class="py-2 px-2.5 text-center">
              <input type="time" ${disabledAttr} value="${minutesToTimeInputValue(d.checkOut)}"
                onchange="updateDayPunchSettlement(${d.recIndex}, 'checkOut', this.value)"
                class="rounded border px-1.5 py-1 text-xs font-mono font-bold outline-none disabled:bg-slate-100 ${missingOut ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-slate-300 bg-white text-slate-800'}" />
            </td>
            <td class="py-2 px-2.5 text-center text-xs font-bold text-slate-700 whitespace-nowrap">${formatDuration(d.workedMins)}</td>
            <td class="py-2 px-2.5 text-center text-xs font-bold whitespace-nowrap ${d.totalLateMins > 0 ? 'text-rose-600' : 'text-slate-400'}">${d.totalLateMins > 0 ? formatDuration(d.totalLateMins) : '-'}</td>
            <td class="py-2 px-2.5 text-center text-xs font-extrabold whitespace-nowrap ${d.dayDeduction > 0 ? 'text-rose-700 bg-rose-50/50' : 'text-slate-400'}">${d.dayDeduction > 0 ? '-' + formatMoney(d.dayDeduction) : '0.00'}</td>
            <td class="py-2 px-2.5 text-center text-xs font-bold whitespace-nowrap ${d.otMins > 0 ? 'text-emerald-600' : 'text-slate-400'}">${d.otMins > 0 ? '+' + formatDuration(d.otMins) : '-'}</td>
            <td class="py-2 px-2.5 text-center whitespace-nowrap">
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass}">${d.status}</span>
            </td>
            <td class="py-2 px-2.5">
              <input type="text" ${disabledAttr} value="${(d.note || '').replace(/"/g, '&quot;')}"
                placeholder="سبب النسيان / اعتماد..."
                oninput="updateDaySettlementNote(${d.recIndex}, this.value)"
                class="w-36 sm:w-44 rounded border border-slate-200 focus:border-indigo-500 bg-white px-2 py-1 text-xs text-slate-700 outline-none disabled:bg-slate-100" />
            </td>
            <td class="py-2 px-2.5 text-center">
              ${(isModified && canAtt)
                ? `<button onclick="resetDayPunchToOriginal(${d.recIndex})" title="استعادة البصمة الأصلية" class="text-[11px] font-bold text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 px-2 py-1 rounded cursor-pointer">أصل</button>`
                : `<span class="text-slate-300 text-xs">-</span>`
              }
            </td>
          </tr>
        `;
      }).join('');

      const modal = document.getElementById('details-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      lucide.createIcons();
    }

    function printReviewModalForm() {
      const emp = employeesData.find(e => e.empKey === currentModalEmpId);
      if (!emp) return;
      const cfg = getShiftConfig();
      const printArea = document.getElementById('print-area');

      const daysRowsHtml = emp.days.map(d => {
        let badgeStyle = 'background:#ecfdf5; color:#047857; border:1px solid #a7f3d0;';
        if (d.status === 'تأخير' || d.status === 'غياب') badgeStyle = 'background:#fff1f2; color:#be123c; border:1px solid #fecdd3;';
        else if (d.status === 'بصمة ناقصة') badgeStyle = 'background:#fffbeb; color:#b45309; border:1px solid #fde68a;';
        else if (d.status === 'إضافي') badgeStyle = 'background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe;';

        return `
          <tr style="border-bottom: 1px solid #e2e8f0; page-break-inside: avoid;">
            <td style="padding: 6px 8px; font-family: monospace; font-size: 11px; font-weight: bold; color: #334155;">${d.date}</td>
            <td style="padding: 6px 8px; font-size: 11px; color: #475569;">${d.dayName}</td>
            <td style="padding: 6px 8px; text-align: center; font-family: monospace; font-size: 11px; font-weight: bold; color: #0f172a;">${minutesToTimeStr(d.checkIn)}</td>
            <td style="padding: 6px 8px; text-align: center; font-family: monospace; font-size: 11px; font-weight: bold; color: #0f172a;">${minutesToTimeStr(d.checkOut)}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 11px; font-weight: bold; color: #334155;">${formatDuration(d.workedMins)}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 11px; font-weight: bold; color: ${d.totalLateMins > 0 ? '#e11d48' : '#94a3b8'};">${d.totalLateMins > 0 ? formatDuration(d.totalLateMins) : '-'}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 11px; font-weight: 800; color: ${d.dayDeduction > 0 ? '#be123c' : '#94a3b8'}; background: ${d.dayDeduction > 0 ? '#fff1f2' : 'transparent'};">${d.dayDeduction > 0 ? '-' + formatMoney(d.dayDeduction) : '0.00'}</td>
            <td style="padding: 6px 8px; text-align: center; font-size: 11px; font-weight: bold; color: ${d.otMins > 0 ? '#059669' : '#94a3b8'};">${d.otMins > 0 ? '+' + formatDuration(d.otMins) : '-'}</td>
            <td style="padding: 6px 8px; text-align: center;"><span style="padding: 2px 8px; border-radius: 999px; font-size: 10px; font-weight: bold; ${badgeStyle}">${d.status}</span></td>
            <td style="padding: 6px 8px; font-size: 10.5px; color: #334155;">${d.note || '-'}</td>
          </tr>
        `;
      }).join('');

      printArea.innerHTML = `
        <div dir="rtl" style="font-family: 'Cairo', sans-serif; border: 1px solid #cbd5e1; border-radius: 14px; overflow: hidden; background: #ffffff;">
          <div style="background: #061524; color: #ffffff; padding: 14px 20px; border-bottom: 2px solid rgba(16,185,129,0.4);">
            <div style="color: #6ee7b7; font-size: 16px; font-weight: 800;">ورقة مراجعة الموظف: ${emp.empName} (كود: ${emp.empId})</div>
            <div style="color: #cbd5e1; font-size: 11px; margin-top: 3px;">
              Ofaq Systems - Humans Resources • الحضور الفعلي: ${emp.presentDays} يوم | الإجازات المسموحة: ${cfg.allowedLeaves} أيام | الغياب الزائد: ${emp.unexcusedAbsenceDays} يوم | إجمالي التأخير: ${formatDuration(emp.lateMins)}
            </div>
          </div>

          <div style="background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 10px 16px; font-size: 11px; color: #1e293b; line-height: 1.7;">
            <div><strong>الأساسي:</strong> ${formatMoney(emp.baseSalary)} ج.م | <strong>خصم غياب:</strong> -${formatMoney(emp.absenceDeduction)} | <strong>خصم تأخير:</strong> -${formatMoney(emp.lateDeduction)} | <strong>السلف:</strong> -${formatMoney(emp.advance)} | <strong>خصم يدوي:</strong> -${formatMoney(emp.manualDeduction)}</div>
            <div><strong>إضافي:</strong> +${formatMoney(emp.overtimePay)} | <strong>بدل سهر:</strong> +${formatMoney(emp.nightShiftAllowance)} | <strong>عمولات بيع:</strong> +${formatMoney(emp.salesCommission)} | <strong>حوافز:</strong> +${formatMoney(emp.bonus)} | <strong>الصافي المستحق:</strong> <strong style="color:#047857; font-size:12.5px;">${formatMoney(emp.netSalary)} ج.م</strong></div>
            ${emp.notes ? `<div><strong>ملاحظات:</strong> ${emp.notes}</div>` : ''}
          </div>

          <div style="padding: 12px 18px;">
            <table style="width: 100%; border-collapse: collapse; text-align: right;">
              <thead>
                <tr style="background: #f1f5f9; color: #334155; font-size: 11px; font-weight: 700; border-bottom: 1px solid #cbd5e1;">
                  <th style="padding: 8px;">التاريخ</th>
                  <th style="padding: 8px;">اليوم</th>
                  <th style="padding: 8px; text-align: center;">وقت الحضور</th>
                  <th style="padding: 8px; text-align: center;">وقت الانصراف</th>
                  <th style="padding: 8px; text-align: center;">ساعات العمل</th>
                  <th style="padding: 8px; text-align: center;">التأخير / المبكر</th>
                  <th style="padding: 8px; text-align: center; color: #be123c;">خصم اليوم (ج.م)</th>
                  <th style="padding: 8px; text-align: center; color: #047857;">الإضافي</th>
                  <th style="padding: 8px; text-align: center;">الحالة</th>
                  <th style="padding: 8px;">ملاحظة / تسوية</th>
                </tr>
              </thead>
              <tbody>${daysRowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;

      printArea.classList.remove('hidden');
      window.print();
      printArea.classList.add('hidden');
    }

    function closeDetailsModal() {
      const modal = document.getElementById('details-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function openBulkSalaryModal() {
      if (!hasPermission('payroll')) return;
      if (employeesData.length === 0) {
        alert('يرجى رفع ملف البصمة أو تحميل البيانات التجريبية أولاً.');
        return;
      }
      const m = document.getElementById('bulk-salary-modal');
      m.classList.remove('hidden');
      m.classList.add('flex');
    }

    function closeBulkSalaryModal() {
      const m = document.getElementById('bulk-salary-modal');
      m.classList.add('hidden');
      m.classList.remove('flex');
    }

    function applyBulkSalary() {
      if (!hasPermission('payroll')) return;
      const val = parseFloat(document.getElementById('bulk-salary-input').value);
      if (isNaN(val) || val < 0) {
        alert('يرجى إدخال مبلغ صحيح.');
        return;
      }
      employeesData.forEach(emp => {
        emp.baseSalary = val;
        if (currentMonthKey) {
          if (!monthsArchive[currentMonthKey]) monthsArchive[currentMonthKey] = { records: rawAttendanceRecords, meta: {} };
          if (!monthsArchive[currentMonthKey].meta) monthsArchive[currentMonthKey].meta = {};
          monthsArchive[currentMonthKey].meta[emp.empKey] = normalizeMetaObj(emp);
        }
      });
      persistArchiveToLocal();
      recalculateAll();
      closeBulkSalaryModal();
    }

    function exportPayrollExcel() {
      if (employeesData.length === 0) {
        alert('لا توجد بيانات لتصديرها.');
        return;
      }
      const cfg = getShiftConfig();
      const selectedEmpKey = document.getElementById('employee-select').value;
      const listToExport = selectedEmpKey === 'ALL'
        ? employeesData
        : employeesData.filter(emp => emp.empKey === selectedEmpKey);

      const exportRows = listToExport.map((emp, idx) => ({
        'م': idx + 1,
        'كود الموظف': emp.empId,
        'اسم الموظف': emp.empName,
        'أيام الحضور الفعلية': emp.presentDays,
        'الإجازات المسموحة': cfg.allowedLeaves,
        'أيام الغياب غير المبرر': emp.unexcusedAbsenceDays,
        'ساعات العمل الفعلية': +(emp.workedMins / 60).toFixed(2),
        'دقائق التأخير': emp.lateMins,
        'ساعات الإضافي': +(emp.overtimeMins / 60).toFixed(2),
        'الراتب الأساسي (ج.م)': emp.baseSalary,
        'خصم الغياب (ج.م)': +emp.absenceDeduction.toFixed(2),
        'خصم التأخير (ج.م)': +emp.lateDeduction.toFixed(2),
        'قيمة الإضافي (ج.م)': +emp.overtimePay.toFixed(2),
        'بدل السهر (ج.م)': emp.nightShiftAllowance,
        'عمولات البيع (ج.م)': emp.salesCommission,
        'السلف (ج.م)': emp.advance,
        'بدلات وحوافز': emp.bonus,
        'خصومات يدوية': emp.manualDeduction,
        'ملاحظات': emp.notes || '',
        'صافي الراتب المستحق (ج.م)': +emp.netSalary.toFixed(2)
      }));

      const ws = XLSX.utils.json_to_sheet(exportRows);
      ws['!views'] = [{ rightToLeft: true }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'رواتب Ofaq Systems');
      XLSX.writeFile(wb, `كشف_رواتب_OfaqSystems_${currentMonthKey || new Date().toISOString().slice(0, 10)}.xlsx`);
    }

    function downloadTemplateExcel() {
      const sampleRows = [
        { 'كود الموظف': '101', 'اسم الموظف': 'أ. أحمد محمود عبد الله', 'التاريخ': '2026-11-01', 'وقت الحضور': '08:55', 'وقت الانصراف': '17:10' },
        { 'كود الموظف': '101', 'اسم الموظف': 'أ. أحمد محمود عبد الله', 'التاريخ': '2026-11-02', 'وقت الحضور': '09:25', 'وقت الانصراف': '17:00' },
        { 'كود الموظف': '102', 'اسم الموظف': 'أ. سارة إبراهيم حسن', 'التاريخ': '2026-11-01', 'وقت الحضور': '09:00', 'وقت الانصراف': '18:30' },
        { 'كود الموظف': '102', 'اسم الموظف': 'أ. سارة إبراهيم حسن', 'التاريخ': '2026-11-02', 'وقت الحضور': '09:05', 'وقت الانصراف': '17:05' },
        { 'كود الموظف': '103', 'اسم الموظف': 'أ. محمد طارق السيد', 'التاريخ': '2026-11-01', 'وقت الحضور': '09:40', 'وقت الانصراف': '16:45' },
        { 'كود الموظف': '103', 'اسم الموظف': 'أ. محمد طارق السيد', 'التاريخ': '2026-11-02', 'وقت الحضور': '09:10', 'وقت الانصراف': '17:00' }
      ];

      const ws = XLSX.utils.json_to_sheet(sampleRows);
      ws['!views'] = [{ rightToLeft: true }];
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'سجل البصمة');
      XLSX.writeFile(wb, 'نموذج_بصمة_OfaqSystems.xlsx');
    }

    function loadDemoData() {
      if (!hasPermission('attendance')) return;
      const demoRows = [];
      const staff = [
        { id: '101', name: 'أ. أحمد محمود (مهندس دعم فني)', presentCount: 26, salary: 9000, night: 400, comm: 0, adv: 1000, latePattern: [2, 12], otPattern: [3, 18], notes: 'مراجعة أذون الصرف' },
        { id: '102', name: 'أ. سارة إبراهيم (محاسبة)', presentCount: 26, salary: 8400, night: 250, comm: 0, adv: 500, latePattern: [], otPattern: [2, 10, 20], notes: '' },
        { id: '103', name: 'أ. محمود طارق (فني شبكات)', presentCount: 24, salary: 5400, night: 600, comm: 0, adv: 800, latePattern: [1, 8, 15], otPattern: [], notes: 'تحت المتابعة' },
        { id: '104', name: 'أ. نورهان عادل (مبيعات)', presentCount: 25, salary: 4800, night: 0, comm: 1850, adv: 400, latePattern: [5], otPattern: [4], notes: 'تحقيق التارجت' }
      ];

      const demoMeta = {};
      staff.forEach(emp => {
        let added = 0;
        for (let day = 1; day <= 30 && added < emp.presentCount; day++) {
          if (day === 6 || day === 13 || day === 20 || day === 27) continue;
          added++;
          const dateStr = `2026-11-${String(day).padStart(2, '0')}`;
          const inTime = emp.latePattern.includes(day) ? '09:30' : '08:58';
          const outTime = emp.otPattern.includes(day) ? '18:30' : '17:00';
          demoRows.push({
            'كود الموظف': emp.id,
            'اسم الموظف': emp.name,
            'التاريخ': dateStr,
            'وقت الحضور': inTime,
            'وقت الانصراف': outTime
          });
        }
        const key = `${emp.id}__${emp.name}`;
        demoMeta[key] = normalizeMetaObj({
          baseSalary: emp.salary,
          nightShiftAllowance: emp.night,
          salesCommission: emp.comm,
          advance: emp.adv,
          bonus: 0,
          manualDeduction: 0,
          notes: emp.notes
        });
      });

      const demoMonthKey = '2026-11';
      monthsArchive[demoMonthKey] = {
        monthKey: demoMonthKey,
        fileName: 'بيانات تجريبية لشهر كامل (Ofaq Systems)',
        records: [],
        meta: demoMeta,
        updatedAt: new Date().toISOString()
      };
      persistArchiveToLocal();

      document.getElementById('selected-filename').textContent = 'بيانات تجريبية لشهر كامل (Ofaq Systems)';
      const badge = document.getElementById('file-badge');
      badge.classList.remove('hidden');
      badge.textContent = 'بيانات تجريبية';

      processRawRows(demoRows, '2026-11-demo');
    }

    function printSelectedEmployeeReport() {
      if (employeesData.length === 0) {
        alert('يرجى رفع ملف البصمة أو تحميل البيانات التجريبية أولاً.');
        return;
      }
      const selectedKey = document.getElementById('employee-select').value;
      if (selectedKey === 'ALL') {
        alert('يرجى اختيار موظف محدد من القائمة المنسدلة بجوار زر الطباعة لطباعة ورقته الخاصة.');
        return;
      }
      currentModalEmpId = selectedKey;
      printEmployeeAuditSheet();
    }

    function printEmployeeAuditSheet() {
      const emp = employeesData.find(e => e.empKey === currentModalEmpId);
      if (!emp) return;
      const cfg = getShiftConfig();
      const printArea = document.getElementById('print-area');

      const daysRows = emp.days.map((d, i) => `
        <tr style="border-bottom: 1px solid #cbd5e1; page-break-inside: avoid;">
          <td style="padding: 5px;">${i + 1}</td>
          <td style="padding: 5px; font-family: monospace;">${d.date}</td>
          <td style="padding: 5px;">${d.dayName}</td>
          <td style="padding: 5px; text-align: center; font-family: monospace;">${minutesToTimeStr(d.checkIn)}</td>
          <td style="padding: 5px; text-align: center; font-family: monospace;">${minutesToTimeStr(d.checkOut)}</td>
          <td style="padding: 5px; text-align: center;">${formatDuration(d.workedMins)}</td>
          <td style="padding: 5px; text-align: center; color: ${d.totalLateMins > 0 ? '#be123c' : '#64748b'}; font-weight: ${d.totalLateMins > 0 ? 'bold' : 'normal'};">${d.totalLateMins > 0 ? formatDuration(d.totalLateMins) : '-'}</td>
          <td style="padding: 5px; text-align: center; color: #be123c; font-weight: bold;">${d.dayDeduction > 0 ? '-' + formatMoney(d.dayDeduction) : '0.00'}</td>
          <td style="padding: 5px; text-align: center; color: #047857;">${d.otMins > 0 ? '+' + formatDuration(d.otMins) : '-'}</td>
          <td style="padding: 5px; font-size: 10px; color: #334155;">${d.note || '-'}</td>
        </tr>
      `).join('');

      printArea.innerHTML = `
        <div dir="rtl" style="font-family: 'Cairo', sans-serif; border: 2px solid #061524; border-radius: 12px; padding: 18px;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #047857; padding-bottom: 10px; margin-bottom: 12px;">
            <div>
              <h2 style="margin: 0; color: #047857; font-size: 20px; font-weight: 900;">Ofaq Systems <span style="color:#061524; font-size:14px;">- Humans Resources</span></h2>
              <p style="margin: 2px 0 0; font-size: 12px; color: #334155; font-weight: bold;">كشف تحركات الحضور والانصراف والتأخيرات والإضافي واحتساب الراتب</p>
            </div>
            <div style="text-align: left; font-size: 12px; color: #334155;">
              <div><strong>الموظف:</strong> ${emp.empName}</div>
              <div><strong>الكود:</strong> ${emp.empId} | <strong>الشهر:</strong> ${currentMonthKey || new Date().toLocaleDateString('ar-EG')}</div>
            </div>
          </div>

          <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 9px; margin-bottom: 12px; font-size: 11.5px; line-height: 1.7;">
            <div><strong>الراتب الأساسي:</strong> ${formatMoney(emp.baseSalary)} ج.م | <strong>أيام الحضور:</strong> ${emp.presentDays} يوم | <strong>إجازات مسموحة:</strong> ${cfg.allowedLeaves} أيام | <strong>غياب مخصوم:</strong> ${emp.unexcusedAbsenceDays} يوم</div>
            <div><strong>إضافي:</strong> <strong style="color:#047857;">+${formatMoney(emp.overtimePay)}</strong> | <strong>بدل سهر:</strong> <strong style="color:#b45309;">+${formatMoney(emp.nightShiftAllowance)}</strong> | <strong>عمولات بيع:</strong> <strong style="color:#0e7490;">+${formatMoney(emp.salesCommission)}</strong> | <strong>حوافز:</strong> <strong style="color:#047857;">+${formatMoney(emp.bonus)}</strong></div>
            <div><strong>خصم تأخير:</strong> <strong style="color:#be123c;">-${formatMoney(emp.lateDeduction)}</strong> | <strong>خصم غياب:</strong> <strong style="color:#be123c;">-${formatMoney(emp.absenceDeduction)}</strong> | <strong>السلف:</strong> <strong style="color:#be123c;">-${formatMoney(emp.advance)}</strong> | <strong>خصم يدوي:</strong> <strong style="color:#be123c;">-${formatMoney(emp.manualDeduction)}</strong></div>
            ${emp.notes ? `<div><strong>ملاحظات:</strong> ${emp.notes}</div>` : ''}
          </div>

          <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: right; margin-bottom: 12px;">
            <thead>
              <tr style="background: #061524; color: white;">
                <th style="padding: 6px;">#</th>
                <th style="padding: 6px;">التاريخ</th>
                <th style="padding: 6px;">اليوم</th>
                <th style="padding: 6px; text-align: center;">حضور</th>
                <th style="padding: 6px; text-align: center;">انصراف</th>
                <th style="padding: 6px; text-align: center;">ساعات العمل</th>
                <th style="padding: 6px; text-align: center;">التأخير</th>
                <th style="padding: 6px; text-align: center;">خصم اليوم</th>
                <th style="padding: 6px; text-align: center;">الإضافي</th>
                <th style="padding: 6px;">ملاحظة / تسوية</th>
              </tr>
            </thead>
            <tbody>${daysRows}</tbody>
          </table>

          <div style="page-break-inside: avoid;">
            <div style="display: flex; justify-content: space-between; align-items: center; background: #ecfdf5; border: 1.5px solid #10b981; border-radius: 8px; padding: 10px 14px; font-size: 12px; font-weight: bold;">
              <span>إجمالي الخصومات والسلف: <span style="color:#be123c;">-${formatMoney(emp.totalDeductions)} ج.م</span></span>
              <span>إجمالي الإضافات والبدلات والعمولات: <span style="color:#047857;">+${formatMoney(emp.totalAdditions)} ج.م</span></span>
              <span style="font-size: 14px; color: #061524;">صافي المستحق: <span style="color:#047857;">${formatMoney(emp.netSalary)} ج.م</span></span>
            </div>

            <div style="display: flex; justify-content: space-between; margin-top: 24px; font-size: 12px; color: #475569;">
              <div>إقرار الموظف بالاطلاع والمطابقة: ........................</div>
              <div>اعتماد الموارد البشرية: ........................</div>
            </div>
          </div>
        </div>
      `;

      printArea.classList.remove('hidden');
      window.print();
      printArea.classList.add('hidden');
    }

    function printFullReport() {
      if (employeesData.length === 0) return;
      const cfg = getShiftConfig();
      const printArea = document.getElementById('print-area');
      const rowsHtml = employeesData.map((emp, i) => `
        <tr style="border-bottom: 1px solid #cbd5e1; page-break-inside: avoid;">
          <td style="padding: 6px;">${i + 1}</td>
          <td style="padding: 6px; font-weight: bold;">${emp.empName}</td>
          <td style="padding: 6px; text-align: center;">${emp.presentDays} (+${cfg.allowedLeaves})</td>
          <td style="padding: 6px; text-align: center; color: #be123c;">${emp.unexcusedAbsenceDays}</td>
          <td style="padding: 6px; text-align: center;">${formatMoney(emp.baseSalary)}</td>
          <td style="padding: 6px; text-align: center; color: #be123c;">-${formatMoney(emp.totalAttendanceDeduction)}</td>
          <td style="padding: 6px; text-align: center; color: #047857;">+${formatMoney(emp.overtimePay)}</td>
          <td style="padding: 6px; text-align: center; color: #b45309;">+${formatMoney(emp.nightShiftAllowance)}</td>
          <td style="padding: 6px; text-align: center; color: #0e7490;">+${formatMoney(emp.salesCommission)}</td>
          <td style="padding: 6px; text-align: center; color: #be123c;">-${formatMoney(emp.advance)}</td>
          <td style="padding: 6px; font-size: 10px; color: #334155;">${emp.notes || '-'}</td>
          <td style="padding: 6px; text-align: center; font-weight: bold;">${formatMoney(emp.netSalary)} ج.م</td>
        </tr>
      `).join('');

      printArea.innerHTML = `
        <div dir="rtl" style="font-family: 'Cairo', sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #047857; padding-bottom: 12px; margin-bottom: 20px;">
            <div>
              <h1 style="margin: 0; color: #047857; font-size: 22px; font-weight: 900;">Ofaq Systems <span style="color:#061524; font-size:16px;">- Humans Resources</span></h1>
              <p style="margin: 4px 0 0; color: #475569; font-size: 13px;">كشف الحضور والانصراف ومستحقات الرواتب (${currentMonthKey ? 'شهر ' + currentMonthKey : 'شامل ' + cfg.allowedLeaves + ' أيام إجازة مدفوعة'})</p>
            </div>
            <div style="text-align: left; font-size: 12px; color: #475569;">
              تاريخ الطباعة: ${new Date().toLocaleDateString('ar-EG')}
            </div>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: right;">
            <thead>
              <tr style="background-color: #061524; color: white;">
                <th style="padding: 7px;">#</th>
                <th style="padding: 7px;">اسم الموظف</th>
                <th style="padding: 7px; text-align: center;">الحضور (+إجازة)</th>
                <th style="padding: 7px; text-align: center;">الغياب</th>
                <th style="padding: 7px; text-align: center;">الأساسي</th>
                <th style="padding: 7px; text-align: center;">خصم غياب/تأخير</th>
                <th style="padding: 7px; text-align: center;">الإضافي</th>
                <th style="padding: 7px; text-align: center;">بدل سهر</th>
                <th style="padding: 7px; text-align: center;">عمولات بيع</th>
                <th style="padding: 7px; text-align: center;">السلف</th>
                <th style="padding: 7px;">ملاحظات</th>
                <th style="padding: 7px; text-align: center;">الصافي المستحق</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
      printArea.classList.remove('hidden');
      window.print();
      printArea.classList.add('hidden');
    }

    function printPayslip() {
      const emp = employeesData.find(e => e.empKey === currentModalEmpId);
      if (!emp) return;
      const cfg = getShiftConfig();
      const printArea = document.getElementById('print-area');
      printArea.innerHTML = `
        <div dir="rtl" style="font-family: 'Cairo', sans-serif; max-width: 650px; margin: 0 auto; border: 2px solid #047857; border-radius: 12px; padding: 24px; page-break-inside: avoid;">
          <div style="text-align: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 14px; margin-bottom: 18px;">
            <h2 style="margin: 0; color: #047857; font-weight: 900;">Ofaq Systems <span style="color:#061524; font-size:15px;">- Humans Resources</span></h2>
            <p style="margin: 4px 0 0; color: #061524; font-weight: bold;">بيان مفردات راتب موظف (Payslip)</p>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px;">
            <div><strong>اسم الموظف:</strong> ${emp.empName}</div>
            <div><strong>الكود الوظيفي:</strong> ${emp.empId}</div>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">أيام الحضور الفعلية + الإجازات المسموحة</td><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">${emp.presentDays} يوم حضور + ${cfg.allowedLeaves} أيام إجازة</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1;">أيام الغياب غير المبرر (بعد الإجازة)</td><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; color: #e11d48;">${emp.unexcusedAbsenceDays} يوم</td></tr>
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">الراتب الأساسي</td><td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold;">${formatMoney(emp.baseSalary)} ج.م</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1;">إضافي ساعات عمل (${formatDuration(emp.overtimeMins)})</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #059669; font-weight: bold;">+${formatMoney(emp.overtimePay)} ج.م</td></tr>
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">بدل سهر</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #b45309; font-weight: bold;">+${formatMoney(emp.nightShiftAllowance)} ج.م</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1;">عمولات البيع</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #0e7490; font-weight: bold;">+${formatMoney(emp.salesCommission)} ج.م</td></tr>
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">حوافز وبدلات أخرى</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #059669; font-weight: bold;">+${formatMoney(emp.bonus)} ج.م</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1;">خصم الغياب غير المبرر</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #e11d48; font-weight: bold;">-${formatMoney(emp.absenceDeduction)} ج.م</td></tr>
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">خصم تأخيرات (${formatDuration(emp.lateMins)})</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #e11d48; font-weight: bold;">-${formatMoney(emp.lateDeduction)} ج.م</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #cbd5e1;">السلف المستحقة الخصم</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #e11d48; font-weight: bold;">-${formatMoney(emp.advance)} ج.م</td></tr>
            <tr style="background: #f1f5f9;"><td style="padding: 8px; border: 1px solid #cbd5e1;">خصومات أخرى</td><td style="padding: 8px; border: 1px solid #cbd5e1; color: #e11d48; font-weight: bold;">-${formatMoney(emp.manualDeduction)} ج.م</td></tr>
            ${emp.notes ? `<tr><td style="padding: 8px; border: 1px solid #cbd5e1;">ملاحظات</td><td style="padding: 8px; border: 1px solid #cbd5e1;">${emp.notes}</td></tr>` : ''}
            <tr style="background: #061524; color: #34d399;"><td style="padding: 10px; border: 1px solid #061524; font-weight: bold;">صافي الراتب المستحق للصرف</td><td style="padding: 10px; border: 1px solid #061524; font-weight: bold; font-size: 16px;">${formatMoney(emp.netSalary)} ج.م</td></tr>
          </table>
          <div style="display: flex; justify-content: space-between; margin-top: 30px; font-size: 12px; color: #64748b;">
            <div>توقيع الموظف المستلم: ........................</div>
            <div>اعتماد إدارة الموارد البشرية: ........................</div>
          </div>
        </div>
      `;
      printArea.classList.remove('hidden');
      window.print();
      printArea.classList.add('hidden');
    }

    // Theme preference: one source of truth on <html> and <body>.
    function applyTheme(theme) {
      const dark = false;
      const root = document.documentElement;
      root.setAttribute('data-ofaq-theme', dark ? 'dark' : 'light');
      root.style.colorScheme = dark ? 'dark' : 'light';
      root.classList.toggle('ofaq-dark-start', dark);
      document.body.classList.toggle('dark-mode', dark);
      document.body.classList.toggle('light-mode', !dark);

      const controls = [
        document.getElementById('theme-toggle'),
        document.getElementById('theme-toggle-showcase')
      ].filter(Boolean);
      controls.forEach((button) => {
        const iconName = dark ? 'sun' : 'moon';
        const label = dark ? 'الوضع النهاري' : 'الوضع الليلي';
        button.setAttribute('aria-label', `تفعيل ${label}`);
        button.setAttribute('title', `تفعيل ${label}`);
        button.setAttribute('aria-pressed', dark ? 'true' : 'false');
        button.innerHTML = `<i data-lucide="${iconName}" class="w-4 h-4" aria-hidden="true"></i><span>${label}</span>`;
      });
      try { ofaqLocalStorage.setItem('ofaq_hr_theme', dark ? 'dark' : 'light'); } catch (e) {}
      if (window.lucide && typeof window.lucide.createIcons === 'function') window.lucide.createIcons();
    }

    function toggleTheme() { applyTheme('light'); }

    // Apply before the remaining application initialization.
    applyTheme('light');

    restoreShiftSettings();
    persistShiftSettings(false);
    window.addEventListener('load', () => {
      const loader = document.getElementById('ofaq-startup-loader');
      window.setTimeout(() => {
        if (loader) {
          loader.classList.add('is-hidden');
          window.setTimeout(() => loader.remove(), 650);
        }
      }, 1450);
    });
    initBrandLogos();
    getShiftConfig();
    populateMonthArchiveDropdown();
    syncLoginScreenVisibility();
    applyPermissionsToUI();
    updateKPIs();
    lucide.createIcons();

// OFAQ Phase 4 — Employee directory (local profile layer; attendance/payroll calculations remain unchanged)
const EMPLOYEE_PROFILES_KEY = 'ofaq_hr_employee_profiles_v1';
let employeeProfiles = {};
try { employeeProfiles = JSON.parse(ofaqLocalStorage.getItem(EMPLOYEE_PROFILES_KEY) || '{}') || {}; } catch (_) { employeeProfiles = {}; }

function ofaqEscape(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}
function saveEmployeeProfilesStore() {
  ofaqLocalStorage.setItem(EMPLOYEE_PROFILES_KEY, JSON.stringify(employeeProfiles));
}
function getEmployeeDirectoryRows() {
  const rows = new Map();
  (Array.isArray(employeesData) ? employeesData : []).forEach(emp => {
    const key = String(emp.empKey || emp.empId || emp.empName);
    const profile = employeeProfiles[key] || {};
    rows.set(key, { key, code: String(emp.empId || profile.code || key), name: profile.name || emp.empName || 'موظف بدون اسم', title: profile.title || '', department: profile.department || '', phone: profile.phone || '', email: profile.email || '', hireDate: profile.hireDate || '', status: profile.status || 'active', notes: profile.notes || '', attendance: true });
  });
  Object.entries(employeeProfiles).forEach(([key, profile]) => {
    if (!rows.has(key)) rows.set(key, { key, code: profile.code || key, name: profile.name || '', title: profile.title || '', department: profile.department || '', phone: profile.phone || '', email: profile.email || '', hireDate: profile.hireDate || '', status: profile.status || 'active', notes: profile.notes || '', attendance: false });
  });
  return [...rows.values()].sort((a,b) => a.name.localeCompare(b.name, 'ar'));
}
function showEmployeeDirectory() {
  if (!currentUser) return;
  document.getElementById('sidebar-employees')?.classList.add('active');
  document.getElementById('sidebar-dashboard')?.classList.remove('active');
  const main = document.getElementById('app-main');
  const screen = document.getElementById('employee-management-screen');
  if (!main || !screen) return;
  [...main.children].forEach(child => { if (child !== screen) child.classList.add('hidden'); });
  screen.classList.remove('hidden');
  renderEmployeeDirectory();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (window.lucide) lucide.createIcons();
}
function showDashboardHome() {
  document.getElementById('sidebar-dashboard')?.classList.add('active');
  document.getElementById('sidebar-employees')?.classList.remove('active');
  const main = document.getElementById('app-main');
  const screen = document.getElementById('employee-management-screen');
  if (!main || !screen) return;
  screen.classList.add('hidden');
  [...main.children].forEach(child => { if (child !== screen) child.classList.remove('hidden'); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (window.lucide) lucide.createIcons();
}
function renderEmployeeDirectory() {
  const tbody = document.getElementById('directory-tbody');
  if (!tbody) return;
  const query = (document.getElementById('directory-search')?.value || '').trim().toLocaleLowerCase('ar');
  const status = document.getElementById('directory-status')?.value || 'all';
  const all = getEmployeeDirectoryRows();
  const active = all.filter(row => row.status !== 'archived').length;
  const archived = all.length - active;
  document.getElementById('directory-total').textContent = all.length;
  document.getElementById('directory-active').textContent = active;
  document.getElementById('directory-archived').textContent = archived;
  const filtered = all.filter(row => {
    const text = `${row.name} ${row.code} ${row.department} ${row.title}`.toLocaleLowerCase('ar');
    return (!query || text.includes(query)) && (status === 'all' || row.status === status);
  });
  document.getElementById('directory-count').textContent = `${filtered.length} من ${all.length} موظف`;
  document.getElementById('directory-empty').classList.toggle('hidden', filtered.length > 0);
  tbody.innerHTML = filtered.map(row => `<tr class="hover:bg-slate-50"><td class="p-4"><div class="font-extrabold text-slate-900">${ofaqEscape(row.name)}</div><div class="text-[11px] text-slate-400">${row.email ? ofaqEscape(row.email) : (row.attendance ? 'مسجل من ملف البصمة' : 'ملف يدوي')}</div></td><td class="p-4 font-mono text-slate-600">${ofaqEscape(row.code)}</td><td class="p-4">${ofaqEscape(row.title || '—')}</td><td class="p-4">${ofaqEscape(row.department || '—')}</td><td class="p-4" dir="ltr">${row.phone ? `<a class="text-emerald-700 font-bold hover:underline" href="tel:${ofaqEscape(row.phone)}">${ofaqEscape(row.phone)}</a>` : '—'}</td><td class="p-4"><span class="px-2.5 py-1 rounded-full text-xs font-bold ${row.status === 'archived' ? 'bg-slate-100 text-slate-600' : 'bg-emerald-50 text-emerald-700'}">${row.status === 'archived' ? 'مؤرشف' : 'على رأس العمل'}</span></td><td class="p-4"><button type="button" onclick="openEmployeeProfileModal('${encodeURIComponent(row.key)}')" class="text-teal-700 hover:text-teal-900 font-extrabold text-xs">عرض / تعديل</button></td></tr>`).join('');
}
function openEmployeeProfileModal(encodedKey = '') {
  if (!hasPermission('payroll') && !hasPermission('settings')) { alert('ليس لديك صلاحية إدارة بيانات الموظفين.'); return; }
  const key = encodedKey ? decodeURIComponent(encodedKey) : '';
  const row = key ? getEmployeeDirectoryRows().find(item => item.key === key) : null;
  const profile = row || {};
  document.getElementById('employee-profile-modal-title').textContent = row ? 'بيانات الموظف' : 'إضافة موظف جديد';
  document.getElementById('profile-original-key').value = key;
  document.getElementById('profile-name').value = profile.name || '';
  document.getElementById('profile-code').value = profile.code || '';
  document.getElementById('profile-title').value = profile.title || '';
  document.getElementById('profile-department').value = profile.department || '';
  document.getElementById('profile-phone').value = profile.phone || '';
  document.getElementById('profile-email').value = profile.email || '';
  document.getElementById('profile-hire-date').value = profile.hireDate || '';
  document.getElementById('profile-status').value = profile.status || 'active';
  document.getElementById('profile-notes').value = profile.notes || '';
  const modal = document.getElementById('employee-profile-modal');
  modal.classList.remove('hidden'); modal.classList.add('flex');
  if (window.lucide) lucide.createIcons();
}
function closeEmployeeProfileModal() {
  const modal = document.getElementById('employee-profile-modal');
  modal.classList.add('hidden'); modal.classList.remove('flex');
}
function saveEmployeeProfile(event) {
  event.preventDefault();
  if (!hasPermission('payroll') && !hasPermission('settings')) { alert('ليس لديك صلاحية إدارة بيانات الموظفين.'); return; }
  const originalKey = document.getElementById('profile-original-key').value;
  const code = document.getElementById('profile-code').value.trim();
  const name = document.getElementById('profile-name').value.trim();
  if (!code || !name) return;
  const all = getEmployeeDirectoryRows();
  const duplicate = all.find(row => row.code.toLocaleLowerCase() === code.toLocaleLowerCase() && row.key !== originalKey);
  if (duplicate) { alert('كود الموظف مستخدم بالفعل. اختر كودًا آخر.'); return; }
  const key = originalKey || `manual:${code}`;
  if (originalKey && originalKey !== key && employeeProfiles[originalKey]) delete employeeProfiles[originalKey];
  employeeProfiles[key] = {
    code, name,
    title: document.getElementById('profile-title').value.trim(),
    department: document.getElementById('profile-department').value.trim(),
    phone: document.getElementById('profile-phone').value.trim(),
    email: document.getElementById('profile-email').value.trim(),
    hireDate: document.getElementById('profile-hire-date').value,
    status: document.getElementById('profile-status').value,
    notes: document.getElementById('profile-notes').value.trim(),
    updatedAt: new Date().toISOString()
  };
  saveEmployeeProfilesStore();
  closeEmployeeProfileModal();
  renderEmployeeDirectory();
}

document.addEventListener('DOMContentLoaded', initOfaqSidebar);
