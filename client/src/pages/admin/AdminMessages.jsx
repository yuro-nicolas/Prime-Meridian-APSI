import { useCallback, useEffect, useState } from "react";
import { api, onLoginRestored } from "../../lib/api";
import "./AdminMessages.css";

function countOf(n) {
  return `${n} ${n === 1 ? "message" : "messages"}`;
}

function KeepToggle({ message, onChange }) {
  return (
    <label className="keep-toggle">
      <input type="checkbox" checked={message.keep} onChange={(e) => onChange(message.id, e.target.checked)} />
      Keep (ongoing transaction)
    </label>
  );
}

export function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("loading");
  const [tab, setTab] = useState("unread"); // "unread" | "read"
  const [openMessage, setOpenMessage] = useState(null);
  const [notice, setNotice] = useState(null);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setStatus("loading");
    try {
      const list = await api.listInquiries();
      setMessages(list);
      setStatus("ready");
      return list;
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);
  useEffect(() => onLoginRestored(refresh), [refresh]);

  async function handleToggleRead(id, isRead) {
    try {
      await api.markInquiryRead(id, !isRead);
      await refresh();
      setOpenMessage((m) => (m && m.id === id ? { ...m, is_read: !isRead } : m));
    } catch (err) {
      window.alert("Couldn't update: " + err.message);
    }
  }

  // The tick changes right away, then the server's answer settles
  // whether the message counts as past retention.
  async function handleToggleKeep(id, keep) {
    const apply = (value) => (m) => (m && m.id === id ? { ...m, keep: value } : m);
    setMessages((list) => list.map(apply(keep)));
    setOpenMessage(apply(keep));
    try {
      await api.setInquiryKeep(id, keep);
      const list = await refresh({ silent: true });
      setOpenMessage((m) => (m && m.id === id ? list?.find((row) => row.id === id) ?? m : m));
    } catch (err) {
      setMessages((list) => list.map(apply(!keep)));
      setOpenMessage(apply(!keep));
      window.alert("Couldn't update: " + err.message);
    }
  }

  async function handleDelete(id, keep) {
    const warning = keep ? "This message is marked Keep. " : "";
    if (!window.confirm(`${warning}Delete this message? This can't be undone.`)) return;
    setNotice(null);
    try {
      await api.deleteInquiry(id);
      setOpenMessage((m) => (m && m.id === id ? null : m));
      await refresh();
    } catch (err) {
      window.alert("Couldn't delete: " + err.message);
    }
  }

  // Deletes only the messages in the tab being viewed (all read, or
  // all unread), so clearing one tab never touches the other.
  async function handleDeleteAll() {
    const label = tab === "unread" ? "unread" : "read";
    const kept = shown.length - deletable.length;
    const skipping = kept > 0 ? ` ${kept} marked Keep will be skipped.` : "";
    if (!window.confirm(`Delete all ${deletable.length} ${label} messages?${skipping} This can't be undone.`)) return;
    try {
      const { deleted, skipped } = await api.deleteAllInquiries(tab);
      setOpenMessage(null);
      await refresh();
      setNotice(`Deleted ${deleted} ${label} ${deleted === 1 ? "message" : "messages"}.${skipped > 0 ? ` Skipped ${skipped} marked Keep.` : ""}`);
    } catch (err) {
      window.alert("Couldn't delete all: " + err.message);
    }
  }

  // Runs only from this click, after the confirmation.
  async function handleDeleteExpired() {
    const count = countOf(expired.length);
    if (!window.confirm(`Delete ${count} older than 1 year? Messages marked Keep aren't included. This can't be undone.`)) return;
    try {
      const { deleted } = await api.deleteExpiredInquiries(expired.map((m) => m.id));
      setOpenMessage(null);
      await refresh();
      setNotice(`Deleted ${countOf(deleted)} older than 1 year.`);
    } catch (err) {
      window.alert("Couldn't delete: " + err.message);
    }
  }

  const expired = messages.filter((m) => m.retention_expired);
  const unread = messages.filter((m) => !m.is_read);
  const read = messages.filter((m) => m.is_read);
  const shown = tab === "unread" ? unread : read;
  const deletable = shown.filter((m) => !m.keep);

  return (
    <div className="shell">
      <div className="admin-page__head">
        <div className="section__head" style={{ marginBottom: 0 }}>
          <h2>Messages</h2>
          <p>Everything submitted through the Contact page and the "Let's Connect" popup lands here.</p>
        </div>
       {deletable.length > 0 && (
          <button className="btn btn--ghost admin-card__delete" onClick={handleDeleteAll}>
            Delete all {tab === "unread" ? "unread" : "read"}
          </button>
        )}
      </div>

      {status === "ready" && expired.length > 0 && (
        <div className="retention-banner">
          <p><strong>{countOf(expired.length)} older than 1 year</strong> and not marked Keep.</p>
          <button className="btn btn--primary btn--sm retention-banner__delete" onClick={handleDeleteExpired}>
            Delete {countOf(expired.length)}
          </button>
        </div>
      )}
      <div role="status">{notice && <div className="retention-notice">{notice}</div>}</div>

      <div className="admin-subtabs">
        <button className={`admin-subtab ${tab === "unread" ? "is-active" : ""}`} onClick={() => setTab("unread")}>
          Unread ({unread.length})
        </button>
        <button className={`admin-subtab ${tab === "read" ? "is-active" : ""}`} onClick={() => setTab("read")}>
          Read ({read.length})
        </button>
      </div>

      {status === "loading" && <div className="empty">Loading messages…</div>}
      {status === "error" && <div className="empty empty--error">Couldn't load messages</div>}
      {status === "ready" && shown.length === 0 && (
        <div className="empty">{tab === "unread" ? "No unread messages." : "No read messages yet."}</div>
      )}
      {status === "ready" && shown.length > 0 && (
        <div className="inbox">
          {shown.map((m) => (
            <div className={`inbox-item ${m.retention_expired ? "is-expired" : ""}`} key={m.id}>
              <button className="inbox-item__open" onClick={() => setOpenMessage(m)}>
                <div className="inbox-item__top">
                  <span className="inbox-item__name">{m.name}</span>
                  <span className="inbox-item__date">{new Date(m.created_at).toLocaleDateString()}</span>
                </div>
                {m.retention_expired && <span className="inbox-item__expired">Older than 1 year</span>}
                <p className="inbox-item__preview">{m.message}</p>
              </button>
              <div className="inbox-item__actions">
                <KeepToggle message={m} onChange={handleToggleKeep} />
                <button className="btn btn--ghost btn--sm" onClick={() => handleToggleRead(m.id, m.is_read)}>
                  {m.is_read ? "Mark unread" : "Mark read"}
                </button>
                <button className="btn btn--ghost btn--sm admin-card__delete" onClick={() => handleDelete(m.id, m.keep)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {openMessage && (
        <div className="message-modal__overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpenMessage(null); }}>
          <div className="message-modal" role="dialog" aria-modal="true">
            <button className="message-modal__close" onClick={() => setOpenMessage(null)} aria-label="Close">&times;</button>

            <div className="message-modal__top">
              <h3>{openMessage.name}</h3>
              <span className="inbox-item__date">{new Date(openMessage.created_at).toLocaleString()}</span>
            </div>

            <div className="message-modal__meta">
              <a href={`mailto:${openMessage.email}`}>{openMessage.email}</a>
              {openMessage.phone && <span> · {openMessage.phone}</span>}
              {openMessage.interested_in && <span> · Interested in: {openMessage.interested_in}</span>}
              {openMessage.address && <span> · Re: {openMessage.address}{openMessage.city ? `, ${openMessage.city}` : ""}</span>}
            </div>

            {openMessage.retention_expired && <span className="inbox-item__expired">Older than 1 year</span>}
            <p className="message-modal__body">{openMessage.message}</p>

            <div className="message-modal__actions">
              <KeepToggle message={openMessage} onChange={handleToggleKeep} />
              <button className="btn btn--ghost btn--sm" onClick={() => handleToggleRead(openMessage.id, openMessage.is_read)}>
                {openMessage.is_read ? "Mark unread" : "Mark read"}
              </button>
              <button className="btn btn--ghost btn--sm admin-card__delete" onClick={() => handleDelete(openMessage.id, openMessage.keep)}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
