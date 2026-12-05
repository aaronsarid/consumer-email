import React, { useEffect, useState } from "react";

export const trailNames = ["Leisure", "Growth", "Trajectory"];
export const journeyStorageKey = "mountain-mail-journey-trails-preview-v1";
export const journeyCalendarStorageKey = "mountain-mail-journey-calendar-preview-v1";
export const auStatusStorageKey = "mountain-mail-au-status-preview-v1";
export const auStatusOptions = ["On Adventure", "Focus", "Available", "Not Available", "Call Me"];
export const journeyDestinations = {
  Leisure: ["Travel & Vacations", "Hobbies & Interests", "Arts & Culture", "Food & Culinary Exploration", "Friendship & Social Life", "Outdoor Adventures"],
  Growth: ["Higher Education", "Learning a Language", "Reading & Knowledge", "Financial Literacy", "Creative Development", "Communication Skills", "Personal Habits"],
  Trajectory: ["Career Exploration", "Career Transition", "Career Advancement", "Entrepreneurship", "Financial Independence", "Homeownership", "Long-Term Life Planning"]
};

const freshTrail = () => ({ priorities: "", goals: [], pace: "", achievements: [], connections: [] });
export const loadJourneyTrails = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(journeyStorageKey) || "null");
    return Object.fromEntries(trailNames.map(name => [name, { ...freshTrail(), ...(saved?.[name] || {}), connections: saved?.[name]?.connections || [] }]));
  } catch {
    return Object.fromEntries(trailNames.map(name => [name, freshTrail()]));
  }
};
const readCalendar = () => {
  try { const value = JSON.parse(window.localStorage.getItem(journeyCalendarStorageKey) || "[]"); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const readStatus = () => {
  try { return JSON.parse(window.localStorage.getItem(auStatusStorageKey) || "null"); }
  catch { return null; }
};
const saveStatus = (text, connectionId) => {
  try { window.localStorage.setItem(auStatusStorageKey, JSON.stringify({ text, connectionId, updatedAt: new Date().toISOString() })); }
  catch {}
};

const styles = {
  shell: { display: "grid", maxWidth: 1280, width: "100%", margin: "0 auto" },
  widget: { display: "grid", gap: 18, padding: "20px 24px", border: "1px solid #e3e7ef", borderRadius: 16, background: "#fff" },
  title: { margin: "2px 0 0", color: "#26324b", fontSize: 24, fontWeight: 550, letterSpacing: "-.02em" },
  titleBar: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 },
  step: { display: "grid", gap: 6, padding: "8px 0", borderBottom: "1px solid #e8ebf1" },
  label: { color: "#536078", fontSize: 13, fontWeight: 550, letterSpacing: ".01em" },
  choices: { display: "grid", gap: 2 },
  choice: { width: "100%", border: 0, borderRadius: 7, background: "transparent", color: "#4f5b72", padding: "8px 10px", textAlign: "left", fontSize: 14, fontWeight: 400, cursor: "pointer" },
  selected: { background: "#f1f3fb", color: "#35436d" },
  field: { width: "100%", minWidth: 0, border: "1px solid #dfe4ed", borderRadius: 10, padding: "10px 12px", background: "#fcfcfe", color: "#39445a", fontSize: 14, fontWeight: 400, outline: "none" },
  row: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, padding: "10px 0", borderBottom: "1px solid #edf0f5", color: "#4a566d", fontSize: 14 },
  action: { border: "1px solid #d8deea", borderRadius: 8, background: "#fff", color: "#485570", padding: "7px 10px", fontSize: 12, fontWeight: 450, cursor: "pointer" },
  save: { justifySelf: "start", border: "1px solid #cfd6e8", borderRadius: 9, background: "#f4f6fb", color: "#39496f", padding: "8px 12px", fontSize: 13, fontWeight: 500, cursor: "pointer" }
};

export default function JourneyTrail({ onCreateAchievement, onUpdateAchievement, onExitFullScreen, onOpenExercise }) {
  const [trails, setTrails] = useState(loadJourneyTrails);
  const [path, setPath] = useState("Leisure");
  const [category, setCategory] = useState("");
  const [connectionDraft, setConnectionDraft] = useState("");
  const [resultDrafts, setResultDrafts] = useState({});
  const [statusDrafts, setStatusDrafts] = useState({});
  const [scheduleFor, setScheduleFor] = useState("");
  const [scheduleDraft, setScheduleDraft] = useState({ date: "", time: "" });
  const [notice, setNotice] = useState("");
  const active = trails[path] || freshTrail();
  const currentAuStatus = readStatus();

  useEffect(() => {
    try { window.localStorage.setItem(journeyStorageKey, JSON.stringify(trails)); }
    catch {}
  }, [trails]);

  const updateActive = patch => setTrails(previous => ({
    ...previous,
    [path]: { ...(previous[path] || freshTrail()), ...patch }
  }));

  const sendToExercise = connection => {
    const include = !connection.exerciseIncluded;
    const updatedConnection = {
      ...connection,
      exerciseIncluded: include,
      exerciseAddedAt: include ? new Date().toISOString() : null
    };
    const nextTrails = {
      ...trails,
      [path]: {
        ...active,
        connections: (active.connections || []).map(item => item.id === connection.id ? updatedConnection : item)
      }
    };
    setTrails(nextTrails);
    try { window.localStorage.setItem(journeyStorageKey, JSON.stringify(nextTrails)); }
    catch {}
    setNotice(include ? "Sent this connection and its tracked results to Exercise." : "Removed this connection from Exercise.");
    if (include) onOpenExercise?.();
  };

  const syncAchievement = (connection, updates = {}) => {
    if (!connection.achievementId) return;
    const status = readStatus();
    const achievement = {
      id: connection.achievementId,
      title: connection.label,
      path: connection.path || path,
      category: connection.category,
      connectionId: connection.id,
      connection: connection.label,
      createdAt: connection.createdAt,
      calendarEvent: connection.calendarEventId ? readCalendar().find(item => item.id === connection.calendarEventId) || null : null,
      sharedStatus: status?.connectionId === connection.id ? status.text : null,
      status: connection.status || (status?.connectionId === connection.id ? status.text : null),
      results: connection.results || [],
      ...updates
    };
    onUpdateAchievement?.(achievement);
  };

  const addConnection = event => {
    event.preventDefault();
    const label = connectionDraft.trim();
    if (!label || !category) return;
    const connection = { id: "connection-" + Date.now() + "-" + Math.random(), label, category, path, createdAt: new Date().toISOString() };
    updateActive({ connections: [...(active.connections || []), connection] });
    setConnectionDraft("");
    setNotice("");
  };

  const addToCalendar = (event, connection) => {
    event.preventDefault();
    const form = event.currentTarget?.closest?.("form");
    const date = form?.querySelector('input[type="date"]')?.value || scheduleDraft.date;
    const time = form?.querySelector('input[type="time"]')?.value || scheduleDraft.time;
    if (!date || !time) { setNotice("Choose a date and time."); return; }
    const calendarEvent = {
      id: "journey-event-" + Date.now() + "-" + Math.random(),
      title: connection.label,
      date,
      time,
      path,
      category: connection.category,
      connectionId: connection.id,
      source: "Journey"
    };
    try {
      window.localStorage.setItem(journeyCalendarStorageKey, JSON.stringify([...readCalendar(), calendarEvent]));
      updateActive({ connections: (active.connections || []).map(item => item.id === connection.id ? { ...item, calendarEventId: calendarEvent.id } : item) });
      syncAchievement({ ...connection, calendarEventId: calendarEvent.id }, { calendarEvent });
      setScheduleFor("");
      setScheduleDraft({ date: "", time: "" });
      setNotice("Added to your Calendar.");
    } catch {
      setNotice("Could not save this Calendar event in the preview.");
    }
  };

  const addResult = connection => {
    const text = (resultDrafts[connection.id] || "").trim();
    if (!text) return;
    const updatedConnection = {
      ...connection,
      results: [...(connection.results || []), {
        id: "result-" + Date.now() + "-" + Math.random(),
        text,
        createdAt: new Date().toISOString()
      }]
    };
    updateActive({ connections: (active.connections || []).map(item => item.id === connection.id ? updatedConnection : item) });
    syncAchievement(updatedConnection);
    if (connection.achievementId) onUpdateAchievement?.(updatedConnection);
    setResultDrafts(previous => ({ ...previous, [connection.id]: "" }));
    setNotice("Result saved to this connection.");
  };

  const createAchievement = connection => {
    if (connection.achievementId) return;
    const calendarEvent = connection.calendarEventId ? readCalendar().find(item => item.id === connection.calendarEventId) || null : null;
    const status = readStatus();
    const achievement = {
      id: "achievement-" + Date.now() + "-" + Math.random(),
      title: connection.label,
      path: connection.path || path,
      category: connection.category,
      connectionId: connection.id,
      connection: connection.label,
      createdAt: connection.createdAt,
      calendarEvent,
      sharedStatus: status?.connectionId === connection.id ? status.text : null,
      status: connection.status || (status?.connectionId === connection.id ? status.text : null),
      results: connection.results || [],
      completedAt: new Date().toISOString()
    };
    updateActive({
      connections: (active.connections || []).map(item => item.id === connection.id ? { ...item, achievementId: achievement.id } : item),
      achievements: [...(active.achievements || []), achievement]
    });
    onCreateAchievement?.(achievement);
    setNotice("Achievement saved to Goals.");
  };

  const shareStatus = (connection, statusText) => {
    if (!auStatusOptions.includes(statusText)) return;
    saveStatus(statusText, connection.id);
    const updatedConnection = { ...connection, status: statusText };
    updateActive({ connections: (active.connections || []).map(item => item.id === connection.id ? updatedConnection : item) });
    setStatusDrafts(previous => ({ ...previous, [connection.id]: statusText }));
    syncAchievement(updatedConnection, { status: statusText, sharedStatus: statusText });
    setNotice("Your Au Messenger status was updated. You can change it in Au whenever you choose.");
  };

  const removeConnection = connection => {
    updateActive({ connections: (active.connections || []).filter(item => item.id !== connection.id) });
    if (connection.calendarEventId) {
      try { window.localStorage.setItem(journeyCalendarStorageKey, JSON.stringify(readCalendar().filter(item => item.id !== connection.calendarEventId))); }
      catch {}
    }
  };

  return <div className="content-view trail-app" style={styles.shell}>
    <section style={styles.widget}>
    <div style={styles.titleBar}><h1 style={styles.title}>Journey</h1><button type="button" style={styles.action} onClick={onExitFullScreen}>Exit full screen</button></div>

    <section style={styles.step}>
      <span style={styles.label}>Connection</span>
      <small style={{ color: "#7a8498" }}>{category ? path + " · " + category : "Add a connection, then choose the path and category below."}</small>
      <form onSubmit={addConnection} style={{ display: "grid", gap: 9, maxWidth: 520 }}>
        <input aria-label="Connection" style={styles.field} value={connectionDraft} onChange={event => setConnectionDraft(event.target.value)} placeholder="Name the person or shared activity" maxLength={120}/>
        <button type="submit" style={styles.save} disabled={!connectionDraft.trim() || !category}>Save to Journey</button>
      </form>
      {(active.connections || []).length > 0 && <div style={{ display: "grid", marginTop: 4 }}>
        {(active.connections || []).map(connection => <div key={connection.id} style={{ ...styles.row, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 210px", display: "grid", gap: 3 }}>
            <span>{connection.label}</span>
            <small style={{ color: "#8992a4", fontSize: 12 }}>{connection.path || path} · {connection.category}</small>
          </div>
          <button type="button" style={styles.action} onClick={() => sendToExercise(connection)}>{connection.exerciseIncluded ? "In Exercise · Remove" : "Send to Exercise"}</button>
          <button type="button" style={styles.action} onClick={() => { setScheduleFor(scheduleFor === connection.id ? "" : connection.id); setScheduleDraft({ date: "", time: "" }); }} disabled={!!connection.calendarEventId}>{connection.calendarEventId ? "Added to Calendar" : "Add to Calendar"}</button>
          <select aria-label={"Au status for " + connection.label} value={statusDrafts[connection.id] ?? (currentAuStatus?.connectionId === connection.id ? currentAuStatus.text : connection.status || "")} onChange={event => setStatusDrafts(previous => ({ ...previous, [connection.id]: event.target.value }))} style={{ ...styles.field, width: 155, padding: "7px 9px", fontSize: 12 }}><option value="">Choose a status</option>{auStatusOptions.map(status => <option key={status} value={status}>{status}</option>)}</select>
          <button type="button" style={styles.action} onClick={() => shareStatus(connection, statusDrafts[connection.id])} disabled={!statusDrafts[connection.id]}>Share status</button>
          <button type="button" style={styles.action} onClick={() => createAchievement(connection)} disabled={!!connection.achievementId}>{connection.achievementId ? "Achievement saved" : "Create achievement"}</button>
          <button type="button" aria-label={"Remove " + connection.label} onClick={() => removeConnection(connection)} style={{ border: 0, background: "transparent", color: "#818ba0", cursor: "pointer" }}>×</button>
          <div style={{ width: "100%", display: "grid", gap: 8, paddingTop: 6 }}>
            <form onSubmit={event => { event.preventDefault(); addResult(connection); }} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <input aria-label={"Result for " + connection.label} style={{ ...styles.field, flex: "1 1 250px" }} value={resultDrafts[connection.id] || ""} onChange={event => setResultDrafts(previous => ({ ...previous, [connection.id]: event.target.value }))} placeholder="Add a result or progress note" maxLength={240}/>
              <button type="submit" style={styles.action} disabled={!(resultDrafts[connection.id] || "").trim()}>Track result</button>
            </form>
            {(connection.results || []).map(result => <small key={result.id} style={{ color: "#778198" }}>{new Date(result.createdAt).toLocaleDateString()} · {result.text}</small>)}
          </div>
          {scheduleFor === connection.id && <form onSubmit={event => addToCalendar(event, connection)} style={{ display: "flex", flexWrap: "wrap", gap: 8, width: "100%", paddingTop: 5 }}>
            <input aria-label="Calendar date" type="date" required value={scheduleDraft.date} onChange={event => setScheduleDraft(value => ({ ...value, date: event.target.value }))} style={{ ...styles.field, width: 170 }}/>
            <input aria-label="Calendar time" type="time" required value={scheduleDraft.time} onChange={event => setScheduleDraft(value => ({ ...value, time: event.target.value }))} style={{ ...styles.field, width: 140 }}/>
            <button type="button" style={styles.action} onClick={event => addToCalendar(event, connection)}>Save to Calendar</button>
          </form>}
        </div>)}
      </div>}
      {notice && <small role="status" style={{ color: "#52647b", paddingTop: 5 }}>{notice}</small>}
    </section>

    <section style={styles.step}>
      <span style={styles.label}>Path</span>
      <div style={styles.choices}>
        {trailNames.map(name => <button key={name} type="button" aria-pressed={path === name} onClick={() => { setPath(name); setCategory(""); setScheduleFor(""); }} style={{ ...styles.choice, ...(path === name ? styles.selected : {}) }}>{name}</button>)}
      </div>
    </section>

    <section style={{ ...styles.step, borderBottom: 0 }}>
      <span style={styles.label}>Category</span>
      <div style={styles.choices}>
        {journeyDestinations[path].map(name => <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} style={{ ...styles.choice, ...(category === name ? styles.selected : {}) }}>{name}</button>)}
      </div>
    </section>
    </section>
  </div>;
}
