const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const QRCode = require('qrcode');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Data Storage ───────────────────────────────────────
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'groups.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf8');

// ─── Constants ──────────────────────────────────────────
const BASE_PRICE = 288;       // 原价
const DISCOUNT_RATE = 0.8;    // 每人打八折
const MAX_MEMBERS = 6;        // 每团最多6人
const EXPIRE_MS = 6 * 7 * 24 * 60 * 60 * 1000; // 6周有效期（毫秒）

// ─── Helpers ────────────────────────────────────────────
function calculatePrice(memberCount) {
  return BASE_PRICE * Math.pow(DISCOUNT_RATE, memberCount);
}

function isExpired(group) {
  if (!group.expiresAt) return false;
  return new Date(group.expiresAt).getTime() < Date.now();
}

function readGroups() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function writeGroups(groups) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(groups, null, 2), 'utf8');
}

function getGroupPublic(group) {
  const memberCount = 1 + group.members.length;
  const expired = isExpired(group);
  return {
    id: group.id,
    leaderName: group.leaderName,
    course: group.course || '创意美术',
    members: group.members.map(m => ({
      name: m.name,
      childName: m.childName,
      joinedAt: m.joinedAt
    })),
    memberCount,
    currentPrice: Math.round(calculatePrice(memberCount) * 100) / 100,
    maxMembers: MAX_MEMBERS,
    status: expired ? 'expired' : (memberCount >= MAX_MEMBERS ? 'full' : 'active'),
    createdAt: group.createdAt,
    expiresAt: group.expiresAt
  };
}

// ─── Middleware ─────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── API Routes ─────────────────────────────────────────

// 创建拼团（团长申请）
app.post('/api/groups', (req, res) => {
  const { name, phone, course, childName, childAge } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: '请填写姓名和手机号' });
  }
  if (!course) {
    return res.status(400).json({ error: '请选择课程' });
  }
  if (!/^1\d{10}$/.test(phone)) {
    return res.status(400).json({ error: '请输入正确的手机号' });
  }

  const now = new Date();
  const group = {
    id: crypto.randomUUID().slice(0, 8),
    leaderName: name,
    leaderPhone: phone,
    course: course,
    leaderChildName: childName || '',
    leaderChildAge: childAge || '',
    members: [],
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + EXPIRE_MS).toISOString(),
    status: 'active'
  };

  const groups = readGroups();
  groups.push(group);
  writeGroups(groups);

  res.json({
    success: true,
    group: getGroupPublic(group)
  });
});

// 获取拼团详情
app.get('/api/groups/:id', (req, res) => {
  const groups = readGroups();
  const group = groups.find(g => g.id === req.params.id);

  if (!group) {
    return res.status(404).json({ error: '拼团不存在或已失效' });
  }

  res.json({ group: getGroupPublic(group) });
});

// 加入拼团
app.post('/api/groups/:id/join', (req, res) => {
  const { name, phone, childName, childAge } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: '请填写姓名和手机号' });
  }
  if (!/^1\d{10}$/.test(phone)) {
    return res.status(400).json({ error: '请输入正确的手机号' });
  }

  const groups = readGroups();
  const group = groups.find(g => g.id === req.params.id);

  if (!group) {
    return res.status(404).json({ error: '拼团不存在或已失效' });
  }

  if (isExpired(group)) {
    return res.status(400).json({ error: '拼团已过期，请重新开团' });
  }

  const memberCount = 1 + group.members.length;
  if (memberCount >= MAX_MEMBERS) {
    return res.status(400).json({ error: '拼团已满，请加入其他团或开新团' });
  }

  // 防重复加入
  const allPhones = [group.leaderPhone, ...group.members.map(m => m.phone)];
  if (allPhones.includes(phone)) {
    return res.status(400).json({ error: '您已加入此拼团' });
  }

  group.members.push({
    name,
    phone,
    childName: childName || '',
    childAge: childAge || '',
    joinedAt: new Date().toISOString()
  });
  writeGroups(groups);

  res.json({
    success: true,
    group: getGroupPublic(group)
  });
});

// 生成二维码
app.get('/api/qrcode', async (req, res) => {
  try {
    const url = req.query.url;
    if (!url) return res.status(400).json({ error: '缺少 url 参数' });

    const qrDataUrl = await QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      color: { dark: '#2D3436', light: '#FFFFFF' }
    });
    res.json({ qrCode: qrDataUrl });
  } catch {
    res.status(500).json({ error: '二维码生成失败' });
  }
});

// ─── Start ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  童画镇美术馆 · 拼好课服务已启动`);
  console.log(`  访问地址: http://localhost:${PORT}\n`);
});
