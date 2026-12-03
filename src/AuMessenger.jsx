import React, { useMemo, useState, useEffect } from "react";
import { MessageCircle, Users, UserRound, Plus, Send, Link2, FileText, Image, Wallet, ShieldCheck, Check, X, Search } from "lucide-react";
const seed = {
  personal: [
    { id:"friend-sample", name:"Friends & family", kind:"direct", participants:["You","Example contact"], sample:true, messages:[{id:"welcome",author:"Mountain Mail",text:"Welcome to Au. This is an example conversation, not a real chat.",time:"Preview"}]},
    { id:"family-sample", name:"Family group", kind:"group", participants:["You","Example contact","Example family member"],sample:true,messages:[]}
  ],
  business: [
    { id:"team-sample", name:"Team Network", kind:"group", participants:["You","Example teammate A","Example teammate B"],sample:true,messages:[{id:"welcome",author:"Mountain Mail",text:"A sample team conversation. Team messaging is not connected yet.",time:"Preview"}]},
    { id:"teammate-sample", name:"Teammate (example)", kind:"direct", participants:["You","Example teammate"],sample:true,messages:[]}
  ]
};
const storageKey = plan => "mountain-mail-au-demo-" + plan + "-v1";
const initial = plan => { try { const v = JSON.parse(localStorage.getItem(storageKey(plan)) || "null"); return Array.isArray(v) ? v : seed[plan]; } catch { return seed[plan]; } };
export default function AuMessenger({plan="personal"}) {
  const mode = plan === "business" ? "business" : "personal";
  const [personal,setPersonal] = useState(() => initial("personal"));
  const [business,setBusiness] = useState(() => initial("business"));
  const [activeId,setActiveId] = useState(null);
  const [filter,setFilter] = useState("all");
  const [query,setQuery] = useState("");
  const [draft,setDraft] = useState("");
  const [newChat,setNewChat] = useState(false);
  const [chatType,setChatType] = useState("direct");
  const [chatName,setChatName] = useState("");
  const [participants,setParticipants] = useState("");
  const [notice,setNotice] = useState("");
  const conversations = mode === "business" ? business : personal;
  const setConversations = mode === "business" ? setBusiness : setPersonal;
  useEffect(()=>{try{localStorage.setItem(storageKey("personal"),JSON.stringify(personal))}catch{}},[personal]);
  useEffect(()=>{try{localStorage.setItem(storageKey("business"),JSON.stringify(business))}catch{}},[business]);
  const active = conversations.find(c => c.id === activeId) || conversations[0];
  const visible = useMemo(()=>conversations.filter(c=>(filter==="all"||filter===c.kind)&&c.name.toLowerCase().includes(query.toLowerCase())),[conversations,filter,query]);
  function send(e) {
    e.preventDefault();
    const value = draft.trim();
    if(!value || !active) return;
    const message={id:"msg-"+Date.now(),author:"You (local preview)",text:value,time:new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})};
    setConversations(prev=>prev.map(c=>c.id===active.id?{...c,messages:[...c.messages,message]}:c));
    setDraft("");
  }
  function createChat(e) {
    e.preventDefault();
    if(!chatName.trim())return;
    const members=participants.split(",").map(s=>s.trim()).filter(Boolean).slice(0,20);
    const chat={id:"chat-"+Date.now(),name:chatName.trim().slice(0,70),kind:chatType,participants:["You",...members],messages:[],sample:true};
    setConversations(prev=>[chat,...prev]);
    setActiveId(chat.id);
    setNewChat(false);
    setChatName("");
    setParticipants("");
  }
  return <div className="au-screen">
    <div className="section-intro"><p className="eyebrow">{mode==="business"?"TEAM COMMUNICATIONS":"FRIENDS & FAMILY"}</p><h1>Au Messenger</h1><p className="muted">{mode==="business"?"Direct messages and group chats for your team, using the same familiar Mountain Mail experience.":"Direct and group messages with your approved friends and family."}</p></div>
    <div className="au-demo-banner"><ShieldCheck size={17}/><span>Development preview: conversations are stored only in this browser. No other person can receive these messages.</span></div>
    <div className="au-workspace">
      <div className="au-sidebar">
        <div className="au-sidebar-head"><h2>Conversations</h2><button aria-label="Create conversation" title="Create a demo conversation" onClick={()=>setNewChat(true)}><Plus size={18}/></button></div>
        <div className="au-search"><Search size={15}/><input aria-label="Find conversation" placeholder="Search chats" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <div className="au-switches">{[["all","All"],["direct","Messages"],["group","Groups"]].map(([value,label])=><button key={value} className={filter===value?"active":""} onClick={()=>setFilter(value)}>{label}</button>)}</div>
        <div className="au-chat-list">{visible.length ? visible.map(c=><button key={c.id} className={"au-chat-choice "+(active?.id===c.id?"active":"")} onClick={()=>setActiveId(c.id)}><span className="au-chat-avatar">{c.kind==="group"?<Users size={19}/>:<UserRound size={19}/>}</span><span><strong>{c.name}</strong><small>{c.kind==="group"?"Group conversation":"Direct message"} · Preview</small></span></button>):<p className="muted">No matching chats.</p>}</div>
        {mode==="business"&&<div className="au-sidebar-tip"><Users size={18}/><span>Teammate invitations and permissions will use secure business accounts when the backend is connected.</span></div>}
      </div>
      <div className="au-thread">
        {active ? <><div className="au-thread-title"><span className="au-chat-avatar">{active.kind==="group"?<Users size={20}/>:<UserRound size={20}/>}</span><div><h2>{active.name}</h2><p>{active.participants.length} participant{active.participants.length===1?"":"s"} · Local demo</p></div></div>
        <div className="au-thread-messages">{active.messages.length?active.messages.map(m=><div key={m.id} className={"au-msg "+(m.author.startsWith("You")?"mine":"")}><strong>{m.author}</strong><p>{m.text}</p><small>{m.time}</small></div>):<div className="au-empty"><MessageCircle size={29}/><p>Start a sample conversation. Messages are not delivered to anyone.</p></div>}</div>
        <form className="au-composer" onSubmit={send}><div className="au-attachments">{[[Link2,"Add link"],[FileText,"Attach document"],[Image,"Attach photo"]].map(([Icon,label])=><button key={label} type="button" title={label+" (not connected)"} onClick={()=>setNotice(label+" will be enabled after secure storage is connected.")}><Icon size={17}/></button>)}</div><div className="au-compose-row"><input aria-label="Preview chat message" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type a demo message..."/><button className="primary-button" type="submit" disabled={!draft.trim()}><Send size={17}/></button></div><small>No live chat, contact access, or payments are enabled.</small></form>
        </> : <div className="au-empty">Create your first example conversation.</div>}
      </div>
    </div>
    {mode==="personal"&&<div className="au-payments-preview"><div><Wallet size={22}/><span><strong>Friends & family payments — future feature</strong><small>Proposed Dwolla integration. Only verified, mutually approved personal contacts would be eligible, subject to provider approval, identity checks and applicable regulations.</small></span></div><button disabled title="Money transfers are not connected">Transfer unavailable</button></div>}
    {newChat&&<div className="modal-overlay" onClick={()=>setNewChat(false)}><form className="modal au-new-chat" onClick={e=>e.stopPropagation()} onSubmit={createChat}><header><h2>New {mode==="business"?"team":""} conversation</h2><button aria-label="Close" type="button" className="icon-button" onClick={()=>setNewChat(false)}><X size={20}/></button></header><label className="form-label">Conversation type<select value={chatType} onChange={e=>setChatType(e.target.value)}><option value="direct">Direct message</option><option value="group">Group conversation</option></select></label><label className="form-label">Conversation name<input value={chatName} onChange={e=>setChatName(e.target.value)} maxLength={70} required placeholder={chatType==="group"?"Team or group name":"Contact name"}/></label><label className="form-label">Participants (optional, separated by commas)<input value={participants} onChange={e=>setParticipants(e.target.value)} placeholder={mode==="business"?"Teammate names":"Friend or family names"}/></label><p className="disclaimer">This creates an example chat locally. It does not invite anyone or access an address book.</p><button className="primary-button" type="submit">Create demo chat</button></form></div>}
    {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={16}/></button></div>}
  </div>;
}
