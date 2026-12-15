/* ==========================================================================
   UIU Rent — Shared Frontend State, Navigation, Modals, and PDF Generator
   ========================================================================== */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'uiu_rent_state_v1';

  const DEFAULT_STATE = {
    currentUser: {
      role: 'guest', // 'guest' | 'student' | 'landlord' | 'admin'
      name: 'Guest view',
      initials: 'GV',
      email: ''
    },
    selectedPropertyId: 'bashundhara-garden-studio',
    categories: [
      { id: 'single-room', name: 'Single room', description: 'A private room for an individual tenant.', status: 'Active' },
      { id: 'shared', name: 'Shared', description: 'A room or flat shared with other tenants.', status: 'Active' },
      { id: 'mess', name: 'Mess', description: 'A student boarding arrangement with shared services.', status: 'Active' },
      { id: 'sublet', name: 'Sublet', description: 'A rental offered for part of an existing lease.', status: 'Active' }
    ],
    properties: [
      {
        id: 'bashundhara-garden-studio',
        name: 'Bashundhara Garden Studio',
        area: 'Bashundhara R/A',
        category: 'Single room',
        badge: 'Single room · Opens Sep 1',
        distanceKm: 0.8,
        rent: 8500,
        availableFrom: '1 September 2026',
        image: 'assets/b2cb37a6dc2de92d.png',
        facilities: ['Wi-Fi', 'Furnished', 'Attached bath', 'Study desk'],
        description: 'A furnished single room with a study desk and attached bath in Bashundhara R/A, 0.8 km from campus.',
        landlord: 'Farhana Ahmed',
        ownerId: 'farhana',
        status: 'Available',
        rentedBy: '',
        rating: 4.8,
        reviewCount: 6,
        mapPin: { leftPct: 55.3, topPct: 31.8 },
        reviews: [
          {
            author: 'Verified student',
            propertyRating: 5,
            landlordRating: 5,
            comment: '“The walk to campus is easy, and the landlord replies quickly.”'
          }
        ]
      },
      {
        id: 'vatara-shared-flat',
        name: 'Vatara Shared Flat',
        area: 'Vatara',
        category: 'Shared',
        badge: 'Shared',
        distanceKm: 1.2,
        rent: 6000,
        availableFrom: '1 September 2026',
        image: 'assets/1868e00668e16b00.png',
        facilities: ['Wi-Fi', 'Shared kitchen', 'Balcony'],
        description: 'A bright shared flat in Vatara with shared kitchen access and balcony, 1.2 km from UIU.',
        landlord: 'Farhana Ahmed',
        ownerId: 'farhana',
        status: 'Available',
        rating: 4.7,
        reviewCount: 4,
        mapPin: { leftPct: 68.0, topPct: 53.5 },
        reviews: [
          {
            author: 'Verified student',
            propertyRating: 5,
            landlordRating: 4,
            comment: '“Quiet roommates and convenient grocery access along Vatara.”'
          }
        ]
      },
      {
        id: 'notun-bazar-student-mess',
        name: 'Notun Bazar Student Mess',
        area: 'Notun Bazar',
        category: 'Mess',
        badge: 'Mess',
        distanceKm: 1.8,
        rent: 4800,
        availableFrom: '1 September 2026',
        image: 'assets/df476d7b2f2654a8.png',
        facilities: ['Meals available', 'Wi-Fi', 'Security'],
        description: 'Organized student mess near Notun Bazar with optional daily meals, Wi-Fi, and 24-hour building security.',
        landlord: 'Rafiq Islam',
        ownerId: 'rafiq',
        status: 'Available',
        rating: 4.6,
        reviewCount: 9,
        mapPin: { leftPct: 22.8, topPct: 67.7 },
        reviews: [
          {
            author: 'Verified student',
            propertyRating: 5,
            landlordRating: 5,
            comment: '“Affordable monthly rate with clean common dining.”'
          }
        ]
      }
    ],
    studentApplications: [
      {
        id: 'app-1',
        propertyId: 'bashundhara-garden-studio',
        propertyName: 'Bashundhara Garden Studio',
        submitted: '18 April 2026',
        moveIn: '1 May 2026',
        note: 'Quiet study space near UIU.',
        status: 'Approved'
      },
      {
        id: 'app-2',
        propertyId: 'vatara-shared-flat',
        propertyName: 'Vatara Shared Flat',
        submitted: '16 April 2026',
        moveIn: '1 May 2026',
        note: '',
        status: 'Withdrawn'
      }
    ],
    landlordRequests: [
      {
        id: 'req-1',
        studentName: 'Nafis Hasan',
        studentId: '011 24 118',
        verified: true,
        propertyId: 'vatara-shared-flat',
        propertyName: 'Vatara Shared Flat',
        moveIn: '1 September 2026',
        note: 'Looking for a room for Fall 2026.',
        status: 'Pending' // 'Pending' | 'Approved' | 'Rejected'
      }
    ],
    payments: [
      {
        id: 'pay-aug',
        month: 'August 2026',
        dueDate: '5 Aug 2026',
        dueDateLong: '5 August 2026',
        amount: 8500,
        status: 'Awaiting payment', // 'Awaiting payment' | 'Paid'
        paidDate: '',
        txRef: '',
        tenant: 'Tania Noor',
        property: 'Bashundhara Garden Studio'
      },
      {
        id: 'pay-jul',
        month: 'July 2026',
        dueDate: '—',
        dueDateLong: '5 July 2026',
        amount: 8500,
        status: 'Paid',
        paidDate: '4 July 2026',
        txRef: 'DEMO-UIU-20260704',
        tenant: 'Tania Noor',
        property: 'Bashundhara Garden Studio'
      },
      {
        id: 'pay-jun',
        month: 'June 2026',
        dueDate: '—',
        dueDateLong: '5 June 2026',
        amount: 8500,
        status: 'Paid',
        paidDate: '3 June 2026',
        txRef: 'DEMO-UIU-20260603',
        tenant: 'Tania Noor',
        property: 'Bashundhara Garden Studio'
      },
      {
        id: 'pay-may',
        month: 'May 2026',
        dueDate: '—',
        dueDateLong: '5 May 2026',
        amount: 8500,
        status: 'Paid',
        paidDate: '2 May 2026',
        txRef: 'DEMO-UIU-20260502',
        tenant: 'Tania Noor',
        property: 'Bashundhara Garden Studio'
      }
    ],
    maintenance: [
      {
        id: 'mnt-1',
        title: 'Bathroom tap leak',
        description: 'The tap in the attached bath continues dripping when closed.',
        property: 'Bashundhara Garden Studio',
        tenant: 'Tania Noor',
        updated: '2 August 2026',
        status: 'In progress', // 'In progress' | 'Resolved'
        response: 'Plumber scheduled for Thursday morning.'
      },
      {
        id: 'mnt-2',
        title: 'Bedroom light',
        description: 'Main ceiling LED bulb flickered and stopped working.',
        property: 'Bashundhara Garden Studio',
        tenant: 'Tania Noor',
        updated: '12 July 2026',
        status: 'Resolved',
        response: 'Replaced LED bulb and checked switch.'
      }
    ],
    messages: [
      {
        id: 'msg-1',
        sender: 'student', // 'student' | 'landlord'
        senderName: 'Tania',
        time: '9:17 AM',
        text: 'The tap is still dripping. Could you send someone this week?'
      },
      {
        id: 'msg-2',
        sender: 'landlord',
        senderName: 'Farhana',
        time: '10:24 AM',
        text: 'The plumber can come on Thursday morning. Does that work for you?'
      },
      {
        id: 'msg-3',
        sender: 'student',
        senderName: 'Tania',
        time: '10:31 AM',
        text: 'Yes, Thursday morning works. Thank you!'
      }
    ],
    rentPost: {
      status: 'none', // 'none' | 'pending' | 'approved' | 'declined'
      title: 'September studio availability',
      property: 'Bashundhara Garden Studio · Bashundhara R/A',
      rentAmount: 8500,
      rentLabel: '8,500 BDT / month',
      availableFrom: '1 September 2026',
      description: 'Furnished single room with Wi-Fi and an attached bath, 0.8 km from UIU.',
      image: 'assets/b2cb37a6dc2de92d.png',
      studentName: 'Tania Noor',
      ownerName: 'Farhana Ahmed',
      declineMessage: 'I declined your request to publish September studio availability. Your post will stay private.'
    },
    verifications: {
      landlord: {
        name: 'Rafiq Islam',
        address: 'Notun Bazar · 1.8 km from UIU',
        documentName: 'Holding Tax & Deed — Notun Bazar Plot 14.pdf',
        status: 'Pending' // 'Pending' | 'Approved' | 'Rejected'
      },
      student: {
        name: 'Maliha Hasan',
        studentId: '011 26 047',
        documentName: 'UIU Student ID Card — 011 26 047.png',
        status: 'Pending' // 'Pending' | 'Approved' | 'Rejected'
      }
    },
    areaStats: [
      { id: 'bashundhara', name: 'Bashundhara R/A', renters: 24, share: 50, rank: '1 OF 3', dot: 'assets/fe8772efe2fa3421.svg' },
      { id: 'vatara', name: 'Vatara', renters: 15, share: 31, rank: '2 OF 3', dot: 'assets/710af93627d5148b.svg' },
      { id: 'notun-bazar', name: 'Notun Bazar', renters: 9, share: 19, rank: '3 OF 3', dot: 'assets/52c81adf559da8dd.svg' }
    ]
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return deepClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return Object.assign(deepClone(DEFAULT_STATE), parsed);
    } catch (e) {
      return deepClone(DEFAULT_STATE);
    }
  }

  const liveChannel = (typeof window.BroadcastChannel === 'function')
    ? new window.BroadcastChannel('uiu_rent_live_channel')
    : null;

  const stateListeners = [];

  function saveState(state, reason) {
    try {
      state._updatedAt = Date.now();
      state._lastReason = reason || '';
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (liveChannel) {
        liveChannel.postMessage({ type: 'state_updated', reason: state._lastReason, ts: state._updatedAt });
      }
    } catch (e) {
      // Ignore storage quota issues in restricted contexts
    }
  }

  function notifyListeners(reason) {
    const fresh = loadState();
    stateListeners.forEach(function (fn) {
      try { fn(fresh, reason); } catch (e) {}
    });
  }

  if (liveChannel) {
    liveChannel.addEventListener('message', function (ev) {
      if (ev.data && ev.data.type === 'state_updated') {
        notifyListeners(ev.data.reason || '');
      }
    });
  }

  window.addEventListener('storage', function (ev) {
    if (ev.key === STORAGE_KEY) {
      let reason = '';
      try {
        const parsed = JSON.parse(ev.newValue || '{}');
        reason = parsed._lastReason || '';
      } catch (e) {}
      notifyListeners(reason);
    }
  });

  function onStateChange(callback) {
    if (typeof callback === 'function') {
      stateListeners.push(callback);
    }
  }

  function isValidGmail(email) {
    return /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(String(email || '').trim());
  }

  const OWNER_EMAIL = 'mainuddishakib05@gmail.com';
  const OWNER_PASSWORD_SHA256 = '20b3c8266523332d4da2e069f7b1e014a2d652acdbaad8b0ffd5cdc2dc65443b';

  function resetState() {
    const fresh = deepClone(DEFAULT_STATE);
    saveState(fresh, 'reset');
    return fresh;
  }

  function formatBDT(amount) {
    const num = Number(amount) || 0;
    return '৳ ' + num.toLocaleString('en-US');
  }

  function formatBDTPlain(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString('en-US') + ' BDT';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getQueryParam(key) {
    try {
      return new URLSearchParams(window.location.search).get(key);
    } catch (e) {
      return null;
    }
  }

  function showToast(message) {
    let existing = document.getElementById('uiu-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'uiu-toast';
    toast.className = 'toast';
    toast.innerHTML = '<span class="toast-dot"></span><span>' + escapeHtml(message) + '</span>';
    document.body.appendChild(toast);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 3200);
  }

  function openModal(html, opts) {
    closeModal();
    const backdrop = document.createElement('div');
    backdrop.id = 'uiu-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    const cardClass = opts && opts.wide ? 'modal-card wide' : 'modal-card';
    backdrop.innerHTML = '<div class="' + cardClass + '" role="dialog" aria-modal="true">' + html + '</div>';
    backdrop.addEventListener('click', function (ev) {
      if (ev.target === backdrop) closeModal();
    });
    document.body.appendChild(backdrop);
    return backdrop;
  }

  function closeModal() {
    const backdrop = document.getElementById('uiu-modal-backdrop');
    if (backdrop) backdrop.remove();
  }

  function formatNowTime() {
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + m + ' ' + ampm;
  }

  function formatTodayLong() {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const now = new Date();
    return now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();
  }

  /* --------------------------------------------------------------------------
     Minimal Zero-Dependency PDF 1.4 Generator (produces real downloadable .pdf)
     -------------------------------------------------------------------------- */
  function pdfEscape(str) {
    return String(str)
      .replace(/[^\x20-\x7E]/g, function (ch) {
        if (ch === '৳') return 'BDT ';
        if (ch === '·') return '-';
        if (ch === '–' || ch === '—') return '-';
        return ' ';
      })
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function buildPdfBlob(title, subtitle, lines) {
    const contentOps = [];
    // Dark green header band
    contentOps.push('0.106 0.267 0.212 rg');
    contentOps.push('48 722 516 74 re f');
    // Header text in white
    contentOps.push('1 1 1 rg');
    contentOps.push('BT /F2 18 Tf 64 764 Td (' + pdfEscape(title) + ') Tj ET');
    contentOps.push('0.839 0.902 0.863 rg');
    contentOps.push('BT /F1 10 Tf 64 742 Td (' + pdfEscape(subtitle) + ') Tj ET');

    // Body lines
    let y = 690;
    lines.forEach(function (item) {
      if (y < 64) return;
      if (item.type === 'heading') {
        y -= 8;
        contentOps.push('0.106 0.267 0.212 rg');
        contentOps.push('BT /F2 12 Tf 48 ' + y + ' Td (' + pdfEscape(item.text) + ') Tj ET');
        y -= 8;
        contentOps.push('0.875 0.902 0.871 RG 0.8 w 48 ' + y + ' m 564 ' + y + ' l S');
        y -= 16;
      } else if (item.type === 'kv') {
        contentOps.push('0.322 0.400 0.365 rg');
        contentOps.push('BT /F2 10 Tf 48 ' + y + ' Td (' + pdfEscape(item.label + ':') + ') Tj ET');
        contentOps.push('0.090 0.165 0.137 rg');
        contentOps.push('BT /F1 10 Tf 190 ' + y + ' Td (' + pdfEscape(item.value) + ') Tj ET');
        y -= 18;
      } else if (item.type === 'row') {
        contentOps.push('0.090 0.165 0.137 rg');
        contentOps.push('BT /F1 10 Tf 48 ' + y + ' Td (' + pdfEscape(item.text) + ') Tj ET');
        y -= 16;
      } else if (item.type === 'spacer') {
        y -= 10;
      }
    });

    // Footer
    contentOps.push('0.322 0.400 0.365 rg');
    contentOps.push('BT /F1 9 Tf 48 36 Td (' + pdfEscape('Generated by UIU Rent · United International University Rental System · ' + formatTodayLong()) + ') Tj ET');

    const streamStr = contentOps.join('\n');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
      '4 0 obj\n<< /Length ' + streamStr.length + ' >>\nstream\n' + streamStr + '\nendstream\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n'
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objects.forEach(function (obj) {
      offsets.push(pdf.length);
      pdf += obj;
    });
    const xrefOffset = pdf.length;
    pdf += 'xref\n0 ' + (objects.length + 1) + '\n';
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefOffset + '\n%%EOF';

    return new Blob([pdf], { type: 'application/pdf' });
  }

  function downloadPdf(filename, title, subtitle, lines) {
    const blob = buildPdfBlob(title, subtitle, lines);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast('Downloaded ' + filename);
  }

  function downloadRentReceiptPdf(payment) {
    downloadPdf(
      'UIU-Rent-Receipt-' + payment.month.replace(/\s+/g, '-') + '.pdf',
      'UIU Rent — Official Demo Rent Receipt',
      'United International University Student Housing',
      [
        { type: 'heading', text: 'Receipt Details' },
        { type: 'kv', label: 'Receipt Reference', value: payment.txRef || 'DEMO-UIU-RECEIPT' },
        { type: 'kv', label: 'Billing Period', value: payment.month },
        { type: 'kv', label: 'Payment Status', value: payment.status },
        { type: 'kv', label: 'Payment Date', value: payment.paidDate || formatTodayLong() },
        { type: 'spacer' },
        { type: 'heading', text: 'Tenancy & Property' },
        { type: 'kv', label: 'Tenant', value: payment.tenant + ' (Verified UIU Student)' },
        { type: 'kv', label: 'Property', value: payment.property },
        { type: 'kv', label: 'Landlord', value: 'Farhana Ahmed (Verified Landlord)' },
        { type: 'kv', label: 'Amount Paid', value: formatBDTPlain(payment.amount) },
        { type: 'spacer' },
        { type: 'row', text: 'Note: Demo transaction generated inside UIU Rent frontend.' }
      ]
    );
  }

  function downloadServiceHistoryPdf(state) {
    const lines = [
      { type: 'heading', text: 'Service & Maintenance Summary' },
      { type: 'kv', label: 'Total Requests', value: String(state.maintenance.length) },
      { type: 'kv', label: 'Resolved', value: String(state.maintenance.filter(function (m) { return m.status === 'Resolved'; }).length) },
      { type: 'kv', label: 'In Progress', value: String(state.maintenance.filter(function (m) { return m.status !== 'Resolved'; }).length) },
      { type: 'spacer' },
      { type: 'heading', text: 'Maintenance Log' }
    ];
    state.maintenance.forEach(function (m, idx) {
      lines.push({
        type: 'row',
        text: (idx + 1) + '. ' + m.title + ' [' + m.status + '] - ' + m.property + ' (' + m.updated + ')'
      });
      lines.push({
        type: 'row',
        text: '   Response: ' + (m.response || 'Pending landlord review')
      });
    });
    downloadPdf(
      'UIU-Rent-Service-Maintenance-History.pdf',
      'UIU Rent — Service & Maintenance History',
      'Maintenance requests, updates, and resolution status',
      lines
    );
  }

  function downloadAdminReportPdf(kind, state) {
    if (kind === 'occupancy') {
      const total = state.properties.length;
      const occupied = state.properties.filter(function (p) { return p.status === 'Occupied'; }).length;
      const pct = total ? Math.round((occupied / total) * 100) : 0;
      const lines = [
        { type: 'heading', text: 'Occupancy Summary (May-August 2026)' },
        { type: 'kv', label: 'Active Listings', value: String(total) },
        { type: 'kv', label: 'Occupied Listings', value: occupied + ' of ' + total + ' (' + pct + '%)' },
        { type: 'spacer' },
        { type: 'heading', text: 'Listings Breakdown' }
      ];
      state.properties.forEach(function (p) {
        lines.push({
          type: 'row',
          text: p.name + ' | ' + p.category + ' | ' + p.distanceKm + ' km | ' + p.status
        });
      });
      downloadPdf('UIU-Rent-Occupancy-Report.pdf', 'UIU Rent — Occupancy Report', 'May-August 2026 Portfolio Summary', lines);
    } else if (kind === 'revenue') {
      const paidTotal = state.payments
        .filter(function (p) { return p.status === 'Paid'; })
        .reduce(function (acc, p) { return acc + p.amount; }, 0);
      const pendingTotal = state.payments
        .filter(function (p) { return p.status !== 'Paid'; })
        .reduce(function (acc, p) { return acc + p.amount; }, 0);
      const lines = [
        { type: 'heading', text: 'Demo Revenue Summary (May-August 2026)' },
        { type: 'kv', label: 'Total Collected', value: formatBDTPlain(paidTotal) },
        { type: 'kv', label: 'Outstanding Balance', value: formatBDTPlain(pendingTotal) },
        { type: 'spacer' },
        { type: 'heading', text: 'Monthly Payment Ledger' }
      ];
      state.payments.forEach(function (p) {
        lines.push({
          type: 'row',
          text: p.month + ' | ' + p.tenant + ' | ' + formatBDTPlain(p.amount) + ' | ' + p.status
        });
      });
      downloadPdf('UIU-Rent-Revenue-Report.pdf', 'UIU Rent — Revenue Report', 'Completed demo rent payments & balances', lines);
    } else {
      downloadServiceHistoryPdf(state);
    }
  }

  window.UIURent = {
    OWNER_EMAIL: OWNER_EMAIL,
    OWNER_PASSWORD_SHA256: OWNER_PASSWORD_SHA256,
    isValidGmail: isValidGmail,
    loadState: loadState,
    saveState: saveState,
    onStateChange: onStateChange,
    resetState: resetState,
    formatBDT: formatBDT,
    formatBDTPlain: formatBDTPlain,
    escapeHtml: escapeHtml,
    getQueryParam: getQueryParam,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    formatNowTime: formatNowTime,
    formatTodayLong: formatTodayLong,
    downloadRentReceiptPdf: downloadRentReceiptPdf,
    downloadServiceHistoryPdf: downloadServiceHistoryPdf,
    downloadAdminReportPdf: downloadAdminReportPdf
  };
})(window);
