/* ═══════════════════════════════════════════════════
   童画镇美术馆 · 八周年庆拼好课
   Frontend Application Logic
   ═══════════════════════════════════════════════════ */

// ─── Constants ──────────────────────────────────────────
const BASE_PRICE = 288;
const DISCOUNT_RATE = 0.8;
const MAX_MEMBERS = 6;

// ─── Course Data ────────────────────────────────────────
const COURSES = [
  {
    icon: '🌱',
    title: '艺术启蒙',
    desc: '面向低龄儿童的艺术启蒙课程，通过涂鸦、撕贴、泥塑等多元媒介，激发孩子的感官力与创造力。',
    features: ['自由涂鸦', '撕贴拼贴', '泥塑体验', '色彩感知'],
    age: '3-5岁',
    duration: '60分钟/节',
    classSize: '6-8人小班'
  },
  {
    icon: '🎨',
    title: '创意美术',
    desc: '综合水粉、线描、版画等多种艺术形式，引导孩子从创意构思到画面表达，培养独立思考与审美力。',
    features: ['创意水粉', '趣味线描', '综合材料', '色彩启蒙'],
    age: '5-10岁',
    duration: '90分钟/节',
    classSize: '6-8人小班'
  },
  {
    icon: '🌿',
    title: '户外美学',
    desc: '走进自然与社区，在真实场景中观察写生、收集素材、创作艺术，让孩子在生活中发现美、表达美。',
    features: ['自然写生', '素材采集', '场景创作', '美学散步'],
    age: '6-12岁',
    duration: '120分钟/节',
    classSize: '6-8人小班'
  },
  {
    icon: '🎭',
    title: '高级动漫',
    desc: '系统学习角色设计、分镜脚本、数字绘画与动画原理，培养孩子的故事创作与视觉表达能力。',
    features: ['角色设计', '分镜脚本', '数字绘画', '动画原理'],
    age: '10-16岁',
    duration: '90分钟/节',
    classSize: '6-8人小班'
  },
  {
    icon: '✏️',
    title: '初级素描',
    desc: '从几何体到静物写生，掌握透视原理与明暗关系，打好扎实的绘画基础。',
    features: ['几何体写生', '静物素描', '透视原理', '明暗关系'],
    age: '8-14岁',
    duration: '90分钟/节',
    classSize: '6-8人小班'
  },
  {
    icon: '🎯',
    title: '中考素描',
    desc: '针对中考美术要求，强化石膏像写生、人像速写与应试技巧，助力艺术升学。',
    features: ['石膏像写生', '人像速写', '应试技巧', '模拟考试'],
    age: '12-18岁',
    duration: '120分钟/节',
    classSize: '6-8人小班'
  }
];

// ─── State ──────────────────────────────────────────────
let currentGroup = null;
let currentMode = 'create'; // 'create' | 'join'
let hasJoined = false;

// ─── Init ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderCourses();
  renderPriceTable();
  renderGallery();
  updateStickyBar(null);

  const params = new URLSearchParams(window.location.search);
  const groupId = params.get('g');

  if (groupId) {
    loadGroup(groupId);
  }
});

// ─── Price Calculation ──────────────────────────────────
function calculatePrice(memberCount) {
  return BASE_PRICE * Math.pow(DISCOUNT_RATE, memberCount);
}

function formatPrice(price) {
  return Math.round(price * 100) / 100;
}

// ─── Render: Courses ─────────────────────────────────────
function renderCourses() {
  const grid = document.getElementById('courseGrid');
  grid.innerHTML = COURSES.map(course => `
    <div class="course-card">
      <div class="course-icon">${course.icon}</div>
      <h3 class="course-title">${course.title} · 4节</h3>
      <p class="course-desc">${course.desc}</p>
      <div class="course-features">
        ${course.features.map(f => `<span class="feature-tag">${f}</span>`).join('')}
      </div>
      <div class="course-meta">
        <div class="meta-item">
          <span class="meta-label">适合年龄</span>
          <span class="meta-value">${course.age}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">课程时长</span>
          <span class="meta-value">${course.duration}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">班级人数</span>
          <span class="meta-value">${course.classSize}</span>
        </div>
      </div>
    </div>
  `).join('');
}

// ─── Render: Price Table ────────────────────────────────
function renderPriceTable() {
  const container = document.getElementById('priceTable');
  let html = '';

  for (let i = 1; i <= MAX_MEMBERS; i++) {
    const price = formatPrice(calculatePrice(i));
    const discount = formatPrice((price / BASE_PRICE) * 10);
    const save = formatPrice(BASE_PRICE - price);
    const isBest = i === MAX_MEMBERS;
    const isActive = currentGroup && i === currentGroup.memberCount;

    html += `
      <div class="price-row-item ${isActive ? 'active' : ''} ${isBest ? 'best' : ''}" style="position:relative;">
        ${isBest ? '<span class="best-tag">最低价</span>' : ''}
        <div class="price-row-people">
          <span class="people-circle">${i}</span>人
        </div>
        <div class="price-row-discount">
          <span class="discount-num">${discount}折</span>
        </div>
        <div class="price-row-amount">
          <span class="amount">¥${price}</span>
          <span class="save">省¥${save}</span>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// ─── Render: Gallery ────────────────────────────────────
function renderGallery() {
  const gallery = document.getElementById('gallery');
  const artworks = [
    { img: 'images/student-1.jpg', title: '课堂风采', student: '画室', tag: '画架创作' },
    { img: 'images/student-2.jpg', title: '小小画家', student: '学员作品', tag: '创意绘画' },
    { img: 'images/student-3.jpg', title: '户外写生', student: '学员风采', tag: '自然探索' },
    { img: 'images/student-4.jpg', title: '艺术创作', student: '学员作品', tag: '综合材料' },
    { img: 'images/student-5.jpg', title: '作品展示', student: '学员风采', tag: '色彩启蒙' }
  ];

  gallery.innerHTML = artworks.map(art => `
    <div class="gallery-item">
      <div class="gallery-art">
        <img src="${art.img}" alt="${art.title}" loading="lazy">
      </div>
      <div class="gallery-info">
        <div class="gallery-title">${art.title} <span class="gallery-tag">${art.tag}</span></div>
        <div class="gallery-meta">${art.student}</div>
      </div>
    </div>
  `).join('');
}

// ─── API: Load Group ───────────────────────────────────
async function loadGroup(groupId) {
  try {
    const res = await fetch(`/api/groups/${groupId}`);
    const data = await res.json();

    if (!res.ok) {
      showToast(data.error || '拼团不存在');
      return;
    }

    currentGroup = data.group;
    renderGroupState();
  } catch (err) {
    showToast('网络错误，请稍后重试');
  }
}

// ─── Render: Group State ────────────────────────────────
function renderGroupState() {
  if (!currentGroup) return;

  const landing = document.getElementById('landingState');
  const groupState = document.getElementById('groupState');
  const successState = document.getElementById('successState');
  const stickyBar = document.getElementById('stickyBar');

  landing.style.display = 'none';
  groupState.style.display = 'block';
  successState.style.display = 'none';
  stickyBar.style.display = 'flex';

  // Status badge
  const badge = document.getElementById('groupStatusBadge');
  if (currentGroup.status === 'full') {
    badge.textContent = '拼团成功';
    badge.classList.add('full');
    groupState.style.display = 'none';
    successState.style.display = 'block';
    stickyBar.style.display = 'none';
  } else if (currentGroup.status === 'expired') {
    badge.textContent = '已过期';
    badge.classList.add('full');
    document.getElementById('groupTitle').textContent = '拼团已过期';
    document.getElementById('groupExpire').textContent = '此拼团已超过6周有效期，请重新开团';
    document.getElementById('groupExpire').classList.add('urgent');
  } else {
    badge.textContent = '拼团中';
    badge.classList.remove('full');
  }

  // Title
  if (currentGroup.status !== 'expired') {
    document.getElementById('groupTitle').textContent =
      hasJoined ? '拼团进度' : `加入${currentGroup.leaderName}的拼团`;
  }

  // Course tag
  const courseTag = document.getElementById('groupCourseTag');
  if (courseTag) {
    courseTag.textContent = currentGroup.course || '创意美术';
  }

  // Leader info
  const leaderAvatar = document.getElementById('leaderAvatar');
  const leaderNameEl = document.getElementById('leaderName');
  const leaderPriceEl = document.getElementById('leaderPrice');
  if (currentGroup.leaderName) {
    leaderAvatar.textContent = currentGroup.leaderName.charAt(0);
    leaderNameEl.textContent = currentGroup.leaderName;
    leaderPriceEl.textContent = `¥${currentGroup.currentPrice}`;
  }

  // Expiration countdown
  if (currentGroup.expiresAt && currentGroup.status !== 'expired') {
    const expireEl = document.getElementById('groupExpire');
    const remaining = getRemainingTime(currentGroup.expiresAt);
    if (remaining.days > 0) {
      expireEl.textContent = `距过期还剩 ${remaining.days}天 ${remaining.hours}小时`;
      expireEl.classList.toggle('urgent', remaining.days <= 3);
    } else if (remaining.hours > 0) {
      expireEl.textContent = `距过期还剩 ${remaining.hours}小时 ${remaining.minutes}分钟`;
      expireEl.classList.add('urgent');
    } else {
      expireEl.textContent = '即将过期，请尽快邀请好友！';
      expireEl.classList.add('urgent');
    }
  }

  // Progress bar
  const progress = (currentGroup.memberCount / MAX_MEMBERS) * 100;
  document.getElementById('progressBarFill').style.width = progress + '%';
  document.getElementById('progressText').textContent = `${currentGroup.memberCount}/${MAX_MEMBERS}人`;
  document.getElementById('progressPrice').textContent = `¥${currentGroup.currentPrice}/人`;

  // Members list
  renderMembers();

  // Buttons
  const joinBtn = document.getElementById('joinBtn');
  const shareBtn = document.getElementById('shareBtn');
  if (hasJoined || currentGroup.status === 'expired') {
    joinBtn.style.display = 'none';
    shareBtn.style.width = '100%';
  } else {
    joinBtn.style.display = 'flex';
    shareBtn.style.width = '';
  }

  // Update price table highlight
  renderPriceTable();

  // Sticky bar
  updateStickyBar(currentGroup);
}

// ─── Expiration Helper ──────────────────────────────────
function getRemainingTime(expiresAt) {
  const now = new Date();
  const expire = new Date(expiresAt);
  const diff = expire - now;

  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, expired: true };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return { days, hours, minutes, expired: false };
}

function renderMembers() {
  const container = document.getElementById('membersList');
  let html = '';

  // Leader
  html += `
    <div class="member-item leader">
      <div class="member-avatar">${currentGroup.leaderName.charAt(0)}</div>
      <div>
        <div class="member-name">${currentGroup.leaderName}</div>
        <div class="member-tag">团长</div>
      </div>
    </div>
  `;

  // Members
  currentGroup.members.forEach(m => {
    html += `
      <div class="member-item">
        <div class="member-avatar">${m.name.charAt(0)}</div>
        <div>
          <div class="member-name">${m.name}</div>
          <div class="member-tag">团员</div>
        </div>
      </div>
    `;
  });

  // Empty slots
  const empty = MAX_MEMBERS - currentGroup.memberCount;
  for (let i = 0; i < empty; i++) {
    html += `
      <div class="member-item member-empty">
        <div class="member-avatar">?</div>
        <div>
          <div class="member-name" style="color:var(--text-lighter)">虚位以待</div>
          <div class="member-tag">待加入</div>
        </div>
      </div>
    `;
  }

  container.innerHTML = html;
}

// ─── Sticky Bar ────────────────────────────────────────
function updateStickyBar(group) {
  const bar = document.getElementById('stickyBar');
  const priceEl = document.getElementById('stickyPrice');
  const btn = document.getElementById('stickyBtn');

  if (!group) {
    // Landing state
    priceEl.innerHTML = `
      <span class="sticky-price-label">团长价</span>
      <span class="sticky-price-value">¥${formatPrice(calculatePrice(1))}</span>
    `;
    btn.textContent = '我要开团';
    btn.onclick = openCreateModal;
    bar.style.display = 'flex';
  } else if (group.status === 'full') {
    bar.style.display = 'none';
  } else if (hasJoined) {
    priceEl.innerHTML = `
      <span class="sticky-price-label">当前价</span>
      <span class="sticky-price-value">¥${group.currentPrice}</span>
    `;
    btn.textContent = '邀请好友';
    btn.onclick = openSharePanel;
    bar.style.display = 'flex';
  } else {
    priceEl.innerHTML = `
      <span class="sticky-price-label">拼团价</span>
      <span class="sticky-price-value">¥${group.currentPrice}</span>
    `;
    btn.textContent = '加入拼团';
    btn.onclick = openJoinModal;
    bar.style.display = 'flex';
  }
}

// ─── Modal: Create / Join ───────────────────────────────
function openCreateModal() {
  currentMode = 'create';
  document.getElementById('modalTitle').textContent = '申请团长';
  document.getElementById('submitBtn').textContent = '确认开团';
  document.getElementById('courseSelectGroup').style.display = 'block';
  document.getElementById('courseDisplayGroup').style.display = 'none';
  document.getElementById('groupForm').reset();
  document.getElementById('formError').textContent = '';
  document.getElementById('modalOverlay').classList.add('active');
}

function openJoinModal() {
  if (!currentGroup) return;
  currentMode = 'join';
  document.getElementById('modalTitle').textContent = '加入拼团';
  document.getElementById('submitBtn').textContent = '确认加入';
  document.getElementById('courseSelectGroup').style.display = 'none';
  document.getElementById('courseDisplayGroup').style.display = 'block';
  document.getElementById('courseDisplay').textContent = currentGroup.course || '创意美术';
  document.querySelector('select[name="course"]').value = currentGroup.course || '创意美术';
  document.getElementById('groupForm').reset();
  document.getElementById('formError').textContent = '';
  document.getElementById('modalOverlay').classList.add('active');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('active');
}

// ─── Form Submit ───────────────────────────────────────
async function submitForm(e) {
  e.preventDefault();
  const form = e.target;
  const formData = new FormData(form);
  const data = {
    name: formData.get('name').trim(),
    phone: formData.get('phone').trim(),
    course: formData.get('course'),
    childName: formData.get('childName').trim(),
    childAge: formData.get('childAge').trim()
  };

  if (!data.name || !data.phone) {
    document.getElementById('formError').textContent = '请填写姓名和手机号';
    return;
  }
  if (currentMode === 'create' && !data.course) {
    document.getElementById('formError').textContent = '请选择课程';
    return;
  }
  if (!/^1\d{10}$/.test(data.phone)) {
    document.getElementById('formError').textContent = '请输入正确的11位手机号';
    return;
  }

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = '提交中...';

  try {
    let res, result;

    if (currentMode === 'create') {
      res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      result = await res.json();

      if (!res.ok) {
        document.getElementById('formError').textContent = result.error || '开团失败';
        return;
      }

      currentGroup = result.group;
      hasJoined = true;

      // Update URL
      const url = new URL(window.location);
      url.searchParams.set('g', currentGroup.id);
      window.history.replaceState({}, '', url);

      closeModal();
      renderGroupState();
      showToast('开团成功！快去邀请好友吧');

      // Auto-open share panel
      setTimeout(() => openSharePanel(), 500);

    } else if (currentMode === 'join') {
      res = await fetch(`/api/groups/${currentGroup.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      result = await res.json();

      if (!res.ok) {
        document.getElementById('formError').textContent = result.error || '加入失败';
        return;
      }

      currentGroup = result.group;
      hasJoined = true;

      closeModal();
      renderGroupState();

      if (currentGroup.status === 'full') {
        showToast('拼团成功！恭喜满团！');
      } else {
        showToast('加入成功！继续邀请好友享更低价格');
      }
    }
  } catch (err) {
    document.getElementById('formError').textContent = '网络错误，请稍后重试';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = currentMode === 'create' ? '确认开团' : '确认加入';
  }
}

// ─── Share Panel ───────────────────────────────────────
function openSharePanel() {
  if (!currentGroup) return;

  // Update current price display
  document.getElementById('shareCurrentPrice').textContent = `¥${currentGroup.currentPrice}`;
  document.getElementById('shareMemberCount').textContent = `${currentGroup.memberCount}人`;

  // Generate share URL
  const shareUrl = `${window.location.origin}${window.location.pathname}?g=${currentGroup.id}`;

  // Show share link
  const linkInput = document.getElementById('shareLinkInput');
  linkInput.value = shareUrl;
  document.getElementById('shareLinkDisplay').style.display = 'block';

  // Generate QR code
  const qrBox = document.getElementById('qrBox');
  qrBox.innerHTML = '<p class="qr-loading">二维码生成中...</p>';

  fetch(`/api/qrcode?url=${encodeURIComponent(shareUrl)}`)
    .then(r => r.json())
    .then(data => {
      if (data.qrCode) {
        qrBox.innerHTML = `<img src="${data.qrCode}" alt="拼团二维码">`;
      } else {
        qrBox.innerHTML = '<p class="qr-loading">二维码生成失败</p>';
      }
    })
    .catch(() => {
      qrBox.innerHTML = '<p class="qr-loading">二维码生成失败</p>';
    });

  document.getElementById('shareOverlay').classList.add('active');
}

function closeSharePanel() {
  document.getElementById('shareOverlay').classList.remove('active');
}

function copyShareLink() {
  const link = document.getElementById('shareLinkInput').value;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(link).then(() => {
      showToast('链接已复制，快去分享给好友吧！');
    }).catch(() => {
      fallbackCopy(link);
    });
  } else {
    fallbackCopy(link);
  }
}

function fallbackCopy(text) {
  const input = document.getElementById('shareLinkInput');
  input.select();
  try {
    document.execCommand('copy');
    showToast('链接已复制，快去分享给好友吧！');
  } catch {
    showToast('请长按链接手动复制');
  }
}

function shareToWeChat() {
  if (navigator.share) {
    navigator.share({
      title: '童画镇美术馆八周年庆 · 拼好课',
      text: `我正在参加童画镇美术馆拼好课活动，${currentGroup.course || '创意美术'}原价288元4节课，现在拼团只要¥${currentGroup.currentPrice}！快来一起拼团吧！`,
      url: document.getElementById('shareLinkInput').value
    }).catch(() => {});
  } else {
    copyShareLink();
    showToast('链接已复制，请在微信中粘贴发送给好友');
  }
}

function shareToMoments() {
  copyShareLink();
  showToast('链接已复制，打开微信朋友圈发布即可分享');
}

// ─── Toast ──────────────────────────────────────────────
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

// ─── Close overlays on backdrop click ───────────────────
document.getElementById('modalOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeModal();
});

document.getElementById('shareOverlay').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) closeSharePanel();
});
