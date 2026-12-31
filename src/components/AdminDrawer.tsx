import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  Sparkles,
  Pin,
  Eye,
  EyeOff,
  Trash2,
  ShieldCheck,
  Users,
  Send,
  Flame,
  StopCircle,
  Play,
  RefreshCw,
} from 'lucide-react';
import {
  CARD_PALETTES,
  CEREMONIAL_EMOJIS,
  type CardColor,
  type FireworksIntensity,
  type SecurityStatus,
  type StageState,
  type Wish,
  type WishCategory,
} from '../types';

interface AdminUserRow {
  uid: string;
  displayName: string;
  nickname: string;
  email: string;
  role: 'member' | 'admin';
  photoURL: string;
}

interface AdminStats {
  totalWishes: number;
  visibleWishes: number;
  hiddenWishes: number;
  pinnedWishes: number;
  totalBlessings: number;
  totalUsers: number;
}

interface AdminDrawerProps {
  open: boolean;
  stage: StageState;
  getToken: () => Promise<string | null>;
  onClose: () => void;
  onPreviewFinale: (draft: StageState) => void;
  onNotify: (msg: string) => void;
}

export const AdminDrawer: React.FC<AdminDrawerProps> = ({
  open,
  stage,
  getToken,
  onClose,
  onPreviewFinale,
  onNotify,
}) => {
  const [tab, setTab] = useState<'finale' | 'wishes' | 'security'>('finale');
  const [loading, setLoading] = useState(false);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [security, setSecurity] = useState<SecurityStatus | null>(null);

  // Finale form state
  const [finaleTitle, setFinaleTitle] = useState(stage.finaleTitle);
  const [finaleSubtitle, setFinaleSubtitle] = useState(stage.finaleSubtitle);
  const [fireworksIntensity, setFireworksIntensity] = useState<FireworksIntensity>(
    stage.fireworksIntensity,
  );
  const [busyAction, setBusyAction] = useState(false);

  // Official Admin Wish form
  const [officialAuthor, setOfficialAuthor] = useState('Ban Quản Trị SSC');
  const [officialMessage, setOfficialMessage] = useState('');
  const [officialEmoji, setOfficialEmoji] = useState('🎋');
  const [officialColor, setOfficialColor] = useState<CardColor>('gold');
  const [officialCategory, setOfficialCategory] = useState<WishCategory>('ssc');
  const [officialPinned, setOfficialPinned] = useState(true);

  useEffect(() => {
    setFinaleTitle(stage.finaleTitle);
    setFinaleSubtitle(stage.finaleSubtitle);
    setFireworksIntensity(stage.fireworksIntensity);
  }, [stage]);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const token = await getToken();
      if (!token) throw new Error('Không lấy được mã xác thực.');
      const res = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          ...(options.headers || {}),
        },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Thao tác quản trị thất bại.');
      }
      return data;
    },
    [getToken],
  );

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [adminRes, secRes] = await Promise.all([
        authFetch('/api/admin/wishes'),
        fetch('/api/security/status').then((r) => r.json()),
      ]);
      setWishes(adminRes.wishes || []);
      setUsers(adminRes.users || []);
      setStats(adminRes.stats || null);
      setSecurity(secRes || null);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể tải dữ liệu quản trị.');
    } finally {
      setLoading(false);
    }
  }, [authFetch, onNotify]);

  useEffect(() => {
    if (open) {
      loadAdminData();
    }
  }, [open, loadAdminData]);

  if (!open) return null;

  const triggerFinale = async (mode: 'finale' | 'normal') => {
    setBusyAction(true);
    try {
      await authFetch('/api/admin/finale', {
        method: 'POST',
        body: JSON.stringify({
          mode,
          finaleTitle,
          finaleSubtitle,
          fireworksIntensity: mode === 'finale' ? 'grand' : fireworksIntensity,
        }),
      });
      onNotify(
        mode === 'finale'
          ? 'Đã bật trình chiếu cao trào cho mọi người cùng xem.'
          : 'Đã quay về chế độ xem Cây Nêu bình thường.',
      );
      if (mode === 'finale') onClose();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Lỗi điều khiển sân khấu.');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePublishOfficial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!officialMessage.trim()) return;
    setBusyAction(true);
    try {
      await authFetch('/api/admin/wishes', {
        method: 'POST',
        body: JSON.stringify({
          authorName: officialAuthor,
          message: officialMessage.trim(),
          emoji: officialEmoji,
          category: officialCategory,
          cardColor: officialColor,
          pinned: officialPinned,
        }),
      });
      setOfficialMessage('');
      onNotify('Đã treo thông điệp từ SSC lên Cây Nêu.');
      await loadAdminData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể đăng thông điệp.');
    } finally {
      setBusyAction(false);
    }
  };

  const handlePatchWish = async (wishId: string, patch: Record<string, unknown>) => {
    try {
      await authFetch(`/api/admin/wishes/${wishId}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      await loadAdminData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Cập nhật thất bại.');
    }
  };

  const handleDeleteWish = async (wishId: string) => {
    if (!window.confirm('Xóa vĩnh viễn lời chúc này?')) return;
    try {
      await authFetch(`/api/admin/wishes/${wishId}`, { method: 'DELETE' });
      onNotify('Đã xóa lời chúc.');
      await loadAdminData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể xóa lời chúc.');
    }
  };

  const handleSeedStarters = async () => {
    setBusyAction(true);
    try {
      const res = await authFetch('/api/admin/seed', { method: 'POST' });
      onNotify(
        res.count > 0
          ? `Đã thêm ${res.count} lời chúc mở màn lên Cây Nêu.`
          : res.message || 'Các lời chúc mở màn đã có sẵn trên Cây Nêu.',
      );
      await loadAdminData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể thêm lời chúc mở màn.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleRole = async (row: AdminUserRow) => {
    const nextRole = row.role === 'admin' ? 'member' : 'admin';
    try {
      await authFetch('/api/admin/roles', {
        method: 'POST',
        body: JSON.stringify({ uid: row.uid, role: nextRole }),
      });
      onNotify(
        nextRole === 'admin'
          ? `Đã cấp quyền Quản trị viên cho ${row.displayName}.`
          : `Đã chuyển ${row.displayName} về thành viên thường.`,
      );
      await loadAdminData();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Không thể cập nhật quyền.');
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Bảng Điều Khiển Admin SSC">
      <div className="modal-sheet admin-sheet">
        <div className="modal-header">
          <div>
            <p className="modal-eyebrow">QUẢN TRỊ SỰ KIỆN · SSC ADMIN</p>
            <h2>Điều Khiển Cây Nêu &amp; Cao Trào</h2>
          </div>
          <div className="admin-head-actions">
            <button
              type="button"
              className="icon-pill-btn"
              onClick={loadAdminData}
              disabled={loading}
              aria-label="Làm mới dữ liệu"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
            </button>
            <button type="button" className="icon-pill-btn" onClick={onClose} aria-label="Đóng quản trị">
              <X size={18} />
            </button>
          </div>
        </div>

        {stats && (
          <div className="admin-stats-strip">
            <div>
              <strong>{stats.visibleWishes}</strong>
              <span>Đang hiển thị</span>
            </div>
            <div>
              <strong>{stats.hiddenWishes}</strong>
              <span>Đã ẩn</span>
            </div>
            <div>
              <strong>{stats.pinnedWishes}</strong>
              <span>Đang ghim</span>
            </div>
            <div>
              <strong>{stats.totalBlessings}</strong>
              <span>Chúc lành</span>
            </div>
            <div>
              <strong>{stats.totalUsers}</strong>
              <span>Tài khoản</span>
            </div>
          </div>
        )}

        <div className="admin-tabs" role="tablist">
          <button
            type="button"
            className={`admin-tab ${tab === 'finale' ? 'active' : ''}`}
            onClick={() => setTab('finale')}
          >
            <Flame size={15} /> Sân Khấu Cao Trào
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'wishes' ? 'active' : ''}`}
            onClick={() => setTab('wishes')}
          >
            <Sparkles size={15} /> Quản Lý Lời Chúc ({wishes.length})
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === 'security' ? 'active' : ''}`}
            onClick={() => setTab('security')}
          >
            <ShieldCheck size={15} /> Tài Khoản &amp; Bảo Mật
          </button>
        </div>

        <div className="admin-body">
          {tab === 'finale' && (
            <div className="admin-section-stack">
              <div className="finale-control-box">
                <div className="finale-status-row">
                  <span className={`status-dot ${stage.mode === 'finale' ? 'live' : ''}`} />
                  <strong>
                    Trạng thái hiện tại:{' '}
                    {stage.mode === 'finale'
                      ? 'ĐANG PHÁT CAO TRÀO TOÀN MÀN HÌNH'
                      : 'Chế độ tham quan bình thường'}
                  </strong>
                </div>

                <div className="field-group">
                  <label htmlFor="admin-finale-title">Tiêu đề Khoảnh Khắc Cao Trào</label>
                  <input
                    id="admin-finale-title"
                    type="text"
                    maxLength={120}
                    value={finaleTitle}
                    onChange={(e) => setFinaleTitle(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="admin-finale-sub">Lời kết chúc mừng gửi toàn thể SSC</label>
                  <textarea
                    id="admin-finale-sub"
                    rows={3}
                    maxLength={280}
                    value={finaleSubtitle}
                    onChange={(e) => setFinaleSubtitle(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="admin-fireworks">Mức pháo hoa nền (chế độ thường)</label>
                  <select
                    id="admin-fireworks"
                    value={fireworksIntensity}
                    onChange={(e) => setFireworksIntensity(e.target.value as FireworksIntensity)}
                  >
                    <option value="calm">Êm dịu (thi thoảng bắn)</option>
                    <option value="festive">Lễ hội giao thừa (mặc định)</option>
                    <option value="grand">Rực rỡ liên tục</option>
                  </select>
                </div>

                <div className="finale-action-buttons">
                  <button
                    type="button"
                    className="btn-ceremonial-primary"
                    disabled={busyAction}
                    onClick={() => triggerFinale('finale')}
                  >
                    <Flame size={16} />
                    Kích Hoạt Cao Trào Toàn Bộ Màn Hình
                  </button>

                  {stage.mode === 'finale' ? (
                    <button
                      type="button"
                      className="btn-ceremonial-danger"
                      disabled={busyAction}
                      onClick={() => triggerFinale('normal')}
                    >
                      <StopCircle size={16} /> Kết Thúc Cao Trào
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-ceremonial-ghost"
                      disabled={busyAction}
                      onClick={() => triggerFinale('normal')}
                    >
                      Lưu Cài Đặt Pháo Hoa
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn-ceremonial-ghost"
                    onClick={() =>
                      onPreviewFinale({
                        mode: 'finale',
                        finaleTitle,
                        finaleSubtitle,
                        fireworksIntensity: 'grand',
                        finaleStartedAt: Date.now(),
                      })
                    }
                  >
                    <Play size={15} /> Xem Thử Riêng
                  </button>
                </div>
              </div>

              <form onSubmit={handlePublishOfficial} className="official-publish-box">
                <h3>Đăng thông điệp từ SSC lên Cây Nêu</h3>
                <div className="field-row-two">
                  <div className="field-group">
                    <label htmlFor="off-author">Tên hiển thị</label>
                    <input
                      id="off-author"
                      type="text"
                      maxLength={60}
                      value={officialAuthor}
                      onChange={(e) => setOfficialAuthor(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="off-emoji">Biểu tượng</label>
                    <select
                      id="off-emoji"
                      value={officialEmoji}
                      onChange={(e) => setOfficialEmoji(e.target.value)}
                    >
                      {CEREMONIAL_EMOJIS.map((em) => (
                        <option key={em} value={em}>
                          {em}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="field-group">
                  <label htmlFor="off-msg">Nội dung thông điệp</label>
                  <textarea
                    id="off-msg"
                    rows={3}
                    maxLength={420}
                    value={officialMessage}
                    onChange={(e) => setOfficialMessage(e.target.value)}
                    placeholder="Viết lời chúc đầu năm hoặc thông báo gửi mọi người ở SSC..."
                  />
                </div>
                <div className="field-row-two">
                  <div className="field-group">
                    <label htmlFor="off-color">Màu thẻ</label>
                    <select
                      id="off-color"
                      value={officialColor}
                      onChange={(e) => setOfficialColor(e.target.value as CardColor)}
                    >
                      {(Object.keys(CARD_PALETTES) as CardColor[]).map((k) => (
                        <option key={k} value={k}>
                          {CARD_PALETTES[k].name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="off-cat">Chủ đề</label>
                    <select
                      id="off-cat"
                      value={officialCategory}
                      onChange={(e) => setOfficialCategory(e.target.value as WishCategory)}
                    >
                      <option value="ssc">Đồng hành cùng SSC</option>
                      <option value="peace">Bình an &amp; Thịnh vượng</option>
                      <option value="effort">Nỗ lực &amp; Học tập</option>
                      <option value="memory">Kí ức &amp; Biết ơn</option>
                      <option value="dream">Ước mơ năm mới</option>
                    </select>
                  </div>
                </div>
                <label className="checkbox-inline">
                  <input
                    type="checkbox"
                    checked={officialPinned}
                    onChange={(e) => setOfficialPinned(e.target.checked)}
                  />
                  Ghim nổi bật trên Cây Nêu và trong Triển lãm
                </label>
                <div className="official-publish-actions">
                  <button
                    type="submit"
                    className="btn-ceremonial-primary"
                    disabled={busyAction || !officialMessage.trim()}
                  >
                    <Send size={15} /> Treo thông điệp lên Cây
                  </button>
                  <button
                    type="button"
                    className="btn-ceremonial-ghost"
                    disabled={busyAction}
                    onClick={handleSeedStarters}
                  >
                    <Sparkles size={15} /> Thêm 20 lời chúc mở màn
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'wishes' && (
            <div className="admin-wish-list">
              {wishes.length === 0 ? (
                <p className="admin-empty-note">Chưa có lời chúc nào trên hệ thống.</p>
              ) : (
                wishes.map((w) => (
                  <div
                    key={w.id}
                    className={`admin-wish-row ${w.status === 'hidden' ? 'is-hidden' : ''}`}
                  >
                    <div className="admin-wish-main">
                      <div className="admin-wish-head">
                        <span>{w.emoji}</span>
                        <strong>{w.authorName}</strong>
                        {w.pinned && <span className="mini-tag gold">Đang ghim</span>}
                        {w.status === 'hidden' && <span className="mini-tag muted">Đã ẩn</span>}
                      </div>
                      <p>{w.message}</p>
                    </div>
                    <div className="admin-wish-controls">
                      <button
                        type="button"
                        className={`icon-pill-btn ${w.pinned ? 'active' : ''}`}
                        title={w.pinned ? 'Bỏ ghim' : 'Ghim nổi bật'}
                        onClick={() => handlePatchWish(w.id, { pinned: !w.pinned })}
                      >
                        <Pin size={14} />
                      </button>
                      <button
                        type="button"
                        className="icon-pill-btn"
                        title={w.status === 'visible' ? 'Gỡ / Ẩn khỏi cây' : 'Hiển thị lại lên cây'}
                        onClick={() =>
                          handlePatchWish(w.id, {
                            status: w.status === 'visible' ? 'hidden' : 'visible',
                          })
                        }
                      >
                        {w.status === 'visible' ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        className="icon-pill-btn danger"
                        title="Xóa vĩnh viễn"
                        onClick={() => handleDeleteWish(w.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'security' && (
            <div className="admin-section-stack">
              <div className="security-card-box">
                <h3>
                  <ShieldCheck size={16} /> Lớp Bảo Mật Đang Hoạt Động (Miễn Phí)
                </h3>
                {security ? (
                  <ul className="security-checklist">
                    <li>
                      <strong>Đường truyền:</strong> {security.transport}
                    </li>
                    <li>
                      <strong>Tuyến đầu &amp; Chống DDoS:</strong> {security.edgeProtection}
                    </li>
                    <li>
                      <strong>Trình duyệt (Client):</strong> {security.browserDefense}
                    </li>
                    <li>
                      <strong>Xác thực (Auth):</strong> {security.authentication}
                    </li>
                    <li>
                      <strong>Dữ liệu &amp; Zero Trust:</strong> {security.dataZeroTrust}
                    </li>
                  </ul>
                ) : (
                  <p className="admin-empty-note">Đang kiểm tra trạng thái bảo mật…</p>
                )}
              </div>

              <div className="security-card-box">
                <h3>
                  <Users size={16} /> Quản Lý Vai Trò Thành Viên ({users.length})
                </h3>
                <div className="admin-users-list">
                  {users.map((u) => (
                    <div key={u.uid} className="admin-user-row">
                      <div>
                        <strong>{u.displayName}</strong>
                        <span className="admin-user-email">{u.email || u.uid}</span>
                      </div>
                      <button
                        type="button"
                        className={`btn-compact ${
                          u.role === 'admin' ? 'btn-ceremonial-primary' : 'btn-ceremonial-ghost'
                        }`}
                        onClick={() => handleToggleRole(u)}
                      >
                        {u.role === 'admin' ? 'Admin SSC' : 'Thành viên · Cấp quyền'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
