import { useEffect, useMemo, useState } from "react";
import { mountainMailSupabase } from "./lib/supabase.js";

const folders = ["Inbox", "Starred", "Sent", "Drafts", "Archive", "Spam", "Trash"];
const favoriteColors = ["none", "blue", "green", "orange"];

function asMessageRows(inbox, drafts, outbox, preferences) {
  const prefs = new Map(preferences.map(item => [item.message_id, item]));
  const incoming = inbox.map(item => {
    const pref = prefs.get(item.id);
    return {
      id: item.id,
      from: item.sender,
      email: item.reply_address,
      subject: item.subject,
      preview: item.body_text.slice(0, 120),
      body: item.body_text,
      date: new Date(item.received_at).toLocaleString(),
      folder: pref?.folder || (pref?.is_spam ? "Spam" : "Inbox"),
      unread: !pref?.is_read,
      flagged: !!pref?.flagged,
      favorite_color: pref?.favorite_color || "none",
      attachments: item.attachment_metadata || [],
      source: "inbox"
    };
  });
  const draftRows = drafts.map(item => ({
    id: item.id,
    from: "Draft",
    email: (item.recipients || []).join(", "),
    subject: item.subject || "(No subject)",
    preview: item.body_text.slice(0, 120),
    body: item.body_text,
    date: new Date(item.updated_at || item.created_at).toLocaleString(),
    folder: "Drafts",
    unread: false,
    flagged: false,
    favorite_color: "none",
    source: "draft"
  }));
  const sentRows = outbox.map(item => {
    const snapshot = item.snapshot || {};
    return {
      id: item.id,
      from: snapshot.from || "You",
      email: (snapshot.to || []).join(", "),
      subject: snapshot.subject || "(No subject)",
      preview: String(snapshot.body || "").slice(0, 120),
      body: snapshot.body || "",
      date: new Date(item.accepted_at || item.created_at).toLocaleString(),
      folder: "Sent",
      unread: false,
      flagged: false,
      favorite_color: "none",
      source: "outbox"
    };
  });
  return [...incoming, ...draftRows, ...sentRows];
}

export default function ConsumerMail({ session }) {
  const userId = session?.user?.id;
  const [mailbox, setMailbox] = useState(null);
  const [messages, setMessages] = useState([]);
  const [preferences, setPreferences] = useState([]);
  const [folder, setFolder] = useState("Inbox");
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [compose, setCompose] = useState(null);

  async function reload() {
    if (!userId || !mountainMailSupabase) return;
    setLoading(true);
    setNotice("");
    try {
      const [mailboxResult, inboxResult, draftsResult, outboxResult, preferenceResult] = await Promise.all([
        mountainMailSupabase.from("consumer_mailboxes").select("id,address,status").eq("user_id", userId).maybeSingle(),
        mountainMailSupabase.from("consumer_mail_inbox").select("id,mailbox_id,sender,reply_address,recipients,subject,body_text,attachment_metadata,received_at").eq("user_id", userId).order("received_at", { ascending: false }).limit(100),
        mountainMailSupabase.from("consumer_mail_drafts").select("id,recipients,subject,body_text,created_at,updated_at").eq("user_id", userId).order("updated_at", { ascending: false }).limit(50),
        mountainMailSupabase.from("consumer_mail_outbox").select("id,snapshot,status,created_at,accepted_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
        mountainMailSupabase.from("consumer_mail_preferences").select("id,message_id,is_read,flagged,favorite_color,is_spam,folder").eq("user_id", userId)
      ]);
      const firstError = [mailboxResult, inboxResult, draftsResult, outboxResult, preferenceResult].find(result => result.error)?.error;
      if (firstError) throw firstError;
      const prefs = preferenceResult.data || [];
      setMailbox(mailboxResult.data || null);
      setPreferences(prefs);
      const rows = asMessageRows(inboxResult.data || [], draftsResult.data || [], outboxResult.data || [], prefs);
      setMessages(rows);
      setSelectedId(current => rows.some(row => row.id === current && row.folder === folder) ? current : rows.find(row => row.folder === folder)?.id || null);
    } catch (error) {
      setNotice(error?.message || "Could not load this inbox.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { reload(); }, [userId]);

  const incoming = messages.filter(message => message.source === "inbox");
  const unreadCount = incoming.filter(message => message.unread && message.folder === "Inbox").length;
  const favoriteCount = incoming.filter(message => message.favorite_color !== "none").length;
  const filtered = useMemo(() => messages.filter(message => {
    const matchesFolder = folder === "Starred"
      ? message.source === "inbox" && message.favorite_color !== "none"
      : message.folder === folder;
    const matchesTab = tab !== "Unread" || message.unread;
    const matchesSearch = [message.from, message.email, message.subject, message.preview, message.body].join(" ").toLowerCase().includes(search.trim().toLowerCase());
    return matchesFolder && matchesTab && matchesSearch;
  }), [messages, folder, tab, search]);
  const selected = filtered.find(message => message.id === selectedId) || filtered[0] || null;

  async function savePreference(message, patch) {
    if (message.source !== "inbox") return;
    const previous = preferences.find(item => item.message_id === message.id) || {};
    const next = {
      user_id: userId,
      message_id: message.id,
      is_read: previous.is_read ?? !message.unread,
      flagged: previous.flagged ?? !!message.flagged,
      favorite_color: previous.favorite_color || message.favorite_color || "none",
      is_spam: previous.is_spam ?? message.folder === "Spam",
      folder: previous.folder || message.folder.toLowerCase()
    };
    Object.assign(next, patch);
    const { data, error } = await mountainMailSupabase.from("consumer_mail_preferences")
      .upsert(next, { onConflict: "user_id,message_id" }).select("id,message_id,is_read,flagged,favorite_color,is_spam,folder").single();
    if (error) throw error;
    setPreferences(current => [...current.filter(item => item.message_id !== message.id), data]);
  }

  async function updateMessage(message, patch) {
    const updated = { ...message, ...patch };
    setMessages(current => current.map(item => item.id === message.id ? updated : item));
    try { await savePreference(message, {
      is_read: !updated.unread,
      flagged: !!updated.flagged,
      favorite_color: updated.favorite_color || "none",
      is_spam: updated.folder === "Spam",
      folder: updated.folder.toLowerCase()
    }); } catch (error) {
      setNotice(error?.message || "Could not save this message change.");
      await reload();
    }
  }

  function openCompose() {
    setCompose({ to: "", subject: "", body: "" });
    setNotice("");
  }

  async function saveDraft() {
    if (!compose || saving) return;
    const recipients = compose.to.split(/[;,]/).map(value => value.trim()).filter(Boolean);
    setSaving(true);
    try {
      const { error } = await mountainMailSupabase.from("consumer_mail_drafts").insert({
        user_id: userId,
        recipients,
        subject: compose.subject.trim(),
        body_text: compose.body
      });
      if (error) throw error;
      setCompose(null);
      setNotice("Draft saved to your Mountain Mail account.");
      await reload();
      setFolder("Drafts");
    } catch (error) {
      setNotice(error?.message || "Could not save the draft.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="mail-view" style={{ minHeight: 580 }}>
    <div className="mail-heading">
      <div><p className="eyebrow">MOUNTAIN MAIL</p><h1>Inbox</h1><p className="muted">{mailbox?.address || "Your Mountain Mail mailbox"}</p></div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="secondary-button" onClick={reload} disabled={loading}>Refresh</button>
        <button className="primary-button" onClick={openCompose}>New Email</button>
      </div>
    </div>
    {mailbox?.status !== "active" && <p className="disclaimer">Mailbox provisioning is pending. You can save drafts; receiving and sending will become available when the mail provider is connected.</p>}
    {!mailbox && !loading && <p className="disclaimer">Your Mountain Mail address has not been provisioned yet. Inbox data is private to your signed-in account.</p>}
    {notice && <p className="disclaimer" role="status">{notice}</p>}
    <div className="mail-tabs">{folders.map(name => <button key={name} className={folder === name ? "on" : ""} onClick={() => setFolder(name)}>{name}{name === "Inbox" ? ` (${unreadCount})` : name === "Starred" ? ` (${favoriteCount})` : ""}</button>)}</div>
    <div className="mail-search"><input aria-label="Search Mountain Mail" placeholder="Search your mail…" value={search} onChange={event => setSearch(event.target.value)}/></div>
    <div style={{ display: "flex", gap: 12, borderBottom: "1px solid #e8eafa" }}>
      {["All", "Unread"].map(name => <button key={name} onClick={() => setTab(name)} className={tab === name ? "primary-button" : "secondary-button"} style={{ padding: "8px 12px", margin: "8px 0" }}>{name}{name === "Unread" ? ` (${unreadCount})` : ""}</button>)}
    </div>
    {loading ? <p role="status">Loading your mailbox…</p> : <div className="message-list">
      {filtered.length ? filtered.map(message => <article className={"email-row " + (message.unread ? "is-unread" : "")} key={message.id}>
        <button className="email-details" style={{ textAlign: "left" }} onClick={() => updateMessage(message, { unread: false })}>
          <span className="email-from">{message.from}{message.email ? ` · ${message.email}` : ""}</span>
          <strong>{message.subject}</strong><span className="email-preview">{message.preview}</span>
        </button>
        <span className="message-date">{message.date}</span>
        {message.source === "inbox" && <button type="button" onClick={() => updateMessage(message, { favorite_color: message.favorite_color === "none" ? "blue" : "none" })} aria-label="Toggle favorite" style={{ border: 0, background: "transparent", color: message.favorite_color === "none" ? "#8991a8" : "#6657be" }}>★</button>}
      </article>) : <p className="empty">{mailbox?.status === "active" ? `No messages in ${folder.toLowerCase()}.` : "No mailbox messages yet."}</p>}
    </div>}
    {selected && <section style={{ marginTop: 18, padding: 18, border: "1px solid #e8eafa", borderRadius: 12 }}>
      <p className="eyebrow">{selected.folder}</p><h2 style={{ color: "#38396e" }}>{selected.subject}</h2>
      <p className="muted">From {selected.from}{selected.email ? ` · ${selected.email}` : ""} · {selected.date}</p>
      <div style={{ whiteSpace: "pre-wrap", lineHeight: 1.65, color: "#525775" }}>{selected.body}</div>
      {selected.source === "inbox" && <div style={{ display: "flex", gap: 8, marginTop: 15 }}>
        <button className="secondary-button" onClick={() => updateMessage(selected, { flagged: !selected.flagged })}>{selected.flagged ? "Unflag" : "Flag"}</button>
        <button className="secondary-button" onClick={() => updateMessage(selected, { folder: selected.folder === "Archive" ? "Inbox" : "Archive" })}>{selected.folder === "Archive" ? "Move to Inbox" : "Archive"}</button>
      </div>}
    </section>}
    {compose && <div className="modal-overlay" onClick={() => !saving && setCompose(null)}><section className="modal" role="dialog" aria-modal="true" aria-label="Compose Mountain Mail" onClick={event => event.stopPropagation()}>
      <header><h2>New Email</h2><button className="icon-button" onClick={() => setCompose(null)} aria-label="Close">×</button></header>
      <label className="form-label">To<input type="text" value={compose.to} onChange={event => setCompose(current => ({ ...current, to: event.target.value }))} placeholder="person@example.com"/></label>
      <label className="form-label">Subject<input value={compose.subject} onChange={event => setCompose(current => ({ ...current, subject: event.target.value }))} placeholder="Subject"/></label>
      <label className="form-label">Message<textarea rows={9} value={compose.body} onChange={event => setCompose(current => ({ ...current, body: event.target.value }))} placeholder="Write your message…"/></label>
      <p className="disclaimer">Sending is paused until the Mountain Mail provider is connected. Saving a draft stores it in your account.</p>
      <div className="modal-actions"><button className="secondary-button" onClick={saveDraft} disabled={saving}>{saving ? "Saving…" : "Save Draft"}</button><button className="primary-button" disabled title="Mail provider connection pending">Send (Unavailable)</button></div>
    </section></div>}
  </div>;
}
