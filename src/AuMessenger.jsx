import React, { useMemo, useState, useEffect } from "react";
import { MessageCircle, Users, UserRound, Plus, Send, Link2, FileText, Image, Wallet, ShieldCheck, Check, X, Search, Armchair, Route } from "lucide-react";
import { trailNames, journeyDestinations, loadJourneyTrails, auStatusOptions } from "./JourneyTrail.jsx";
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
const auStatusKey = "mountain-mail-au-status-preview-v1";
const readAuStatus = () => { try { const text = JSON.parse(localStorage.getItem(auStatusKey) || "null")?.text || ""; return auStatusOptions.includes(text) ? text : ""; } catch { return ""; } };
const trailRoutes = {
  Leisure: {d:"M52 355C130 320 143 255 226 264S321 337 401 280 477 194 564 219 655 262 747 148", checkpoints:[[64,81],[28,60],[50,64],[70,51],[93,34]]},
  Growth: {d:"M45 365C100 320 127 340 175 289S228 235 279 248 341 275 390 218 443 154 495 174 565 215 607 152 677 112 750 62", checkpoints:[[6,83],[22,66],[35,57],[49,43],[62,45]]},
  Trajectory: {d:"M47 371C105 339 145 360 191 309S247 261 300 269 353 235 401 201 447 123 513 137 578 176 626 113 683 91 750 48", checkpoints:[[6,85],[24,71],[38,61],[52,46],[66,33]]}
};
const initial = plan => { try { const v = JSON.parse(localStorage.getItem(storageKey(plan)) || "null"); return Array.isArray(v) ? v : seed[plan]; } catch { return seed[plan]; } };
function TrailInviteModal({onClose,onNotice,journeyPaths,conversations,activeId,onMessageInvite}) {
  const [placed,setPlaced]=useState(false);
  const [deliveryMode,setDeliveryMode]=useState("message");
  const [conversationId,setConversationId]=useState(activeId||conversations[0]?.id||"");
  const [inviteEmail,setInviteEmail]=useState("");
  const [portalCreated,setPortalCreated]=useState(false);
  const selectedConversation=conversations.find(item=>item.id===conversationId)||conversations[0];
  const [journeyPath,setJourneyPath]=useState(trailNames[0]);
  const [seat,setSeat]=useState({x:52,y:53});
  const pathData=journeyPaths[journeyPath]||{};
  const pathGoals=Array.isArray(pathData.goals)?pathData.goals:[];
  const checkpoints=trailRoutes[journeyPath]?.checkpoints||[];
  const route=trailRoutes[journeyPath]?.d||trailRoutes[trailNames[0]].d;
  function placeSeat(event) {
    const bounds=event.currentTarget.getBoundingClientRect();
    const x=Math.max(7,Math.min(93,((event.clientX-bounds.left)/bounds.width)*100));
    const y=Math.max(10,Math.min(90,((event.clientY-bounds.top)/bounds.height)*100));
    setSeat({x,y}); setPlaced(true);
  }
  function dropSeat(event) { event.preventDefault(); placeSeat(event); }
  return <div className="modal-overlay au-trail-overlay" onClick={onClose}>
    <section className="au-trail-dialog" role="dialog" aria-modal="true" aria-labelledby="au-trail-title" onClick={event=>event.stopPropagation()}>
      <header className="au-trail-header">
        <div><p className="eyebrow">AU MESSENGER · MOUNTAIN MAIL</p><h2 id="au-trail-title">Get them on the trail</h2></div>
        <button type="button" className="icon-button" aria-label="Close trail invitation" onClick={onClose}><X size={20}/></button>
      </header>
      <p className="au-trail-intro">Choose how to invite them, then place the science seat on the mountain trail. Messenger invitations stay in the conversation; email invitations open a Journey portal.</p>
      <div className="au-trail-path-select" aria-label="Invitation delivery"><span>Send through</span><button type="button" className={deliveryMode==="message"?"active":""} onClick={()=>{setDeliveryMode("message");setPortalCreated(false)}}>Au Messenger message</button><button type="button" className={deliveryMode==="email"?"active":""} onClick={()=>{setDeliveryMode("email");setPortalCreated(false)}}>Email invite portal</button></div>
      {deliveryMode==="message"?<label className="au-trail-friend">Conversation
        <select value={conversationId} onChange={event=>setConversationId(event.target.value)}>{conversations.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
      </label>:<label className="au-trail-friend">Email recipient<input type="email" value={inviteEmail} onChange={event=>{setInviteEmail(event.target.value);setPortalCreated(false)}} placeholder="name@example.com"/></label>}
      <div className="au-trail-path-select" aria-label="Choose a Journey path">
        <span>Journey path</span>
        {trailNames.map(name=><button key={name} type="button" className={journeyPath===name?"active":""} onClick={()=>{setJourneyPath(name);setPlaced(false)}}>{name}</button>)}
      </div>
      <div className="au-trail-workspace">
        <div className="au-trail-seat-source">
          <span className="au-trail-source-label">YOUR SCIENCE SEAT</span>
          <button type="button" className="au-science-seat" draggable onDragStart={event=>event.dataTransfer.setData("text/plain","science-seat")} onClick={()=>{setSeat({x:52,y:53});setPlaced(true)}}>
            <span><Armchair size={23}/></span><strong>Science seat</strong>
          </button>
          <small>Drag the seat onto the map, or tap it and then tap a location.</small>
        </div>
        <div className="au-trail-map" role="region" aria-label={"Bird's-eye view of the "+journeyPath+" Journey trail. Drop or place the science seat on the map."} tabIndex={0} onDragOver={event=>event.preventDefault()} onDrop={dropSeat} onClick={placeSeat} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setSeat({x:52,y:53});setPlaced(true)}}}>
          <svg viewBox="0 0 800 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs><linearGradient id="au-terrain" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e2ebd1"/><stop offset=".48" stopColor="#c6d7ae"/><stop offset="1" stopColor="#9ab996"/></linearGradient><linearGradient id="au-river" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#c8e8eb"/><stop offset="1" stopColor="#8ec6d7"/></linearGradient></defs>
            <rect width="800" height="440" fill="url(#au-terrain)"/>
            <path d="M0 118Q130 54 256 110T500 89Q651 45 800 103V0H0Z" fill="#afc49a" opacity=".65"/>
            <path d="M0 333Q127 264 274 328T536 305Q690 257 800 320V440H0Z" fill="#8faf8a" opacity=".52"/>
            <path d="M545 -10Q496 54 537 106T506 206Q466 274 516 334T495 455" fill="none" stroke="url(#au-river)" strokeWidth="23" opacity=".8"/>
            <g fill="none" stroke="#6d8c70" strokeWidth="2" opacity=".45">
              <path d="M-30 73Q85 20 174 67T342 61Q457 12 581 54T830 42"/><path d="M-28 91Q73 44 170 86T338 80Q464 33 580 75T828 62"/><path d="M-28 109Q73 63 166 105T333 99Q464 51 579 95T828 82"/>
              <path d="M-20 362Q91 306 192 353T377 348Q493 293 607 340T826 324"/><path d="M-16 381Q91 326 189 373T374 369Q491 312 605 360T820 344"/><path d="M-12 400Q90 345 186 393T370 389Q488 333 602 380T816 364"/>
              <path d="M195 -18Q148 60 207 123T186 248Q142 327 203 459"/><path d="M216 -17Q170 61 229 125T208 250Q164 330 225 459"/><path d="M237 -16Q191 62 251 127T230 252Q186 332 247 459"/>
            </g>
            <path d={route} fill="none" stroke="#f7f4e8" strokeWidth="22" strokeLinecap="round" opacity=".9"/>
            <path d={route} fill="none" stroke="#8d704c" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round"/>
            {pathGoals.slice(0,checkpoints.length).map((goal,index)=>{const [cx,cy]=checkpoints[index];return <g key={goal.id||index}><circle cx={cx*8} cy={cy*4.4} r="14" fill="#fff" stroke="#5a64bd" strokeWidth="3"/><text x={cx*8} y={cy*4.4+5} textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="13" fontWeight="700" fill="#434a99">{index+1}</text><title>{goal.label}</title></g>})}
            <g fill="#456f54" opacity=".8"><circle cx="104" cy="115" r="7"/><circle cx="128" cy="130" r="5"/><circle cx="685" cy="93" r="8"/><circle cx="716" cy="112" r="6"/><circle cx="124" cy="394" r="7"/><circle cx="674" cy="352" r="8"/><circle cx="705" cy="371" r="6"/></g>
            <g fontFamily="Arial,sans-serif" fontSize="14" fill="#405d4a" opacity=".85"><text x="54" y="215">PINE RIDGE</text><text x="565" y="176">{journeyPath.toUpperCase()} TRAIL</text><text x="603" y="302">CREEK</text></g>
            <g transform="translate(750 28)" fill="#405d4a"><path d="M0 24V0M0 0L-6 10M0 0L6 10"/><text x="-4" y="39" fontFamily="Arial,sans-serif" fontSize="12">N</text></g>
          </svg>
          {placed&&<span className="au-trail-seat-marker" style={{left:seat.x+"%",top:seat.y+"%"}} aria-label="Science seat placed on trail"><Armchair size={21}/></span>}
          {!placed&&<span className="au-trail-map-hint">Drop the science seat anywhere on the trail</span>}
        </div>
      </div>
      <section className="au-trail-path-summary" aria-live="polite">
        <div><strong>{journeyPath} path</strong><small>{journeyDestinations[journeyPath].join(" · ")}</small><small>{pathGoals.length} active goals · pace {pathData.pace||"not set"} · {(pathData.achievements||[]).length} achievements</small></div>
        <div className="au-trail-goal-summary">{pathGoals.length?pathGoals.map((goal,index)=><span key={goal.id||index} className={goal.done?"done":""}>{index+1}. {goal.label}</span>):<span>No goals configured yet. Add goals in Journey to shape this path.</span>}</div>
        {pathData.priorities&&<small className="au-trail-priority">Priority: {pathData.priorities}</small>}
      </section>
      {portalCreated&&<section className="au-trail-path-summary" role="status"><div><strong>Email invitation portal preview</strong><small>Prepared for {inviteEmail}</small><small>The portal opens your {journeyPath} Journey path with its trail and goal checkpoints.</small></div><div className="au-trail-goal-summary"><span>{(pathData.priorities||"Journey priorities")} · {pathGoals.length} active goals · pace {pathData.pace||"not set"}</span></div></section>}
      <p className="au-trail-status" role="status">{placed?(deliveryMode==="message"?"Science seat placed in "+(selectedConversation?.name||"your conversation")+" on your "+journeyPath+" path.":"Seat placed on your "+journeyPath+" path. "+(inviteEmail?"Create the email invitation portal preview.":"Enter an email address to prepare its invitation portal.")):"Choose a trail spot on the "+journeyPath+" path to continue."}</p>
      <div className="au-trail-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="button" className="primary-button" disabled={!placed||(deliveryMode==="email"&&!inviteEmail.trim())} onClick={()=>{if(deliveryMode==="message"){onMessageInvite({conversationId,journeyPath,destinations:journeyDestinations[journeyPath],goals:pathGoals,pace:pathData.pace||"",seat,priorities:pathData.priorities||""});onNotice("Trail invitation added to "+(selectedConversation?.name||"the conversation")+" in Au Messenger.");onClose()}else setPortalCreated(true)}}>{deliveryMode==="message"?"Add invite to message":portalCreated?"Portal preview ready":"Create email invite portal"}</button></div>
      <p className="au-trail-note">Messenger invitations appear in the selected conversation. Email invitations create a portal for the Journey path. This preview does not deliver email or messages.</p>
    </section>
  </div>;
}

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
  const [trailOpen,setTrailOpen] = useState(false);
  const [journeyPaths,setJourneyPaths] = useState(loadJourneyTrails);
  const [userStatus,setUserStatus] = useState(readAuStatus);
  const [statusDraft,setStatusDraft] = useState(readAuStatus);
  const [editingStatus,setEditingStatus] = useState(false);
  const conversations = mode === "business" ? business : personal;
  const setConversations = mode === "business" ? setBusiness : setPersonal;
  useEffect(()=>{try{localStorage.setItem(storageKey("personal"),JSON.stringify(personal))}catch{}},[personal]);
  useEffect(()=>{try{localStorage.setItem(storageKey("business"),JSON.stringify(business))}catch{}},[business]);
  function saveAuStatus(event) {
    event.preventDefault();
    const text = statusDraft;
    if (!auStatusOptions.includes(text)) return;
    try { const previous = JSON.parse(localStorage.getItem(auStatusKey) || "null"); localStorage.setItem(auStatusKey, JSON.stringify({ text, connectionId: previous?.connectionId || null, updatedAt: new Date().toISOString() })); } catch {}
    setUserStatus(text);
    setStatusDraft(text);
    setEditingStatus(false);
  }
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
    {mode==="personal"&&<section className="panel" aria-label="Au Messenger status" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,flexWrap:"wrap",padding:"14px 16px"}}>
      <div style={{minWidth:180,flex:1}}><small style={{color:"#727d93"}}>Your status</small>{editingStatus?<form onSubmit={saveAuStatus} style={{display:"flex",gap:8,marginTop:6}}><select aria-label="Your Au Messenger status" value={statusDraft} onChange={event=>setStatusDraft(event.target.value)} style={{flex:1,minWidth:0,padding:"10px 12px",border:"1px solid #dfe4ed",borderRadius:9,background:"#fff",color:"#39445a"}}><option value="">Choose a status</option>{auStatusOptions.map(status=><option key={status} value={status}>{status}</option>)}</select><button className="secondary-button" type="submit" disabled={!auStatusOptions.includes(statusDraft)}>Save</button></form>:<p style={{margin:"5px 0 0",color:"#4f5b72"}}>{userStatus||"No status set"}</p>}</div>
      {!editingStatus&&<button className="secondary-button" type="button" onClick={()=>{setStatusDraft(userStatus);setEditingStatus(true)}}>{userStatus?"Change status":"Set status"}</button>}
      {editingStatus&&<button className="secondary-button" type="button" onClick={()=>{setStatusDraft(userStatus);setEditingStatus(false)}}>Cancel</button>}
    </section>}
    <div className="au-workspace">
      <div className="au-sidebar">
        <div className="au-sidebar-head"><h2>Conversations</h2><button aria-label="Create conversation" title="Create a demo conversation" onClick={()=>setNewChat(true)}><Plus size={18}/></button></div>
        <div className="au-search"><Search size={15}/><input aria-label="Find conversation" placeholder="Search chats" value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <div className="au-switches">{[["all","All"],["direct","Messages"],["group","Groups"]].map(([value,label])=><button key={value} className={filter===value?"active":""} onClick={()=>setFilter(value)}>{label}</button>)}</div>
        {mode==="personal"&&<button type="button" className="au-trail-launch" onClick={()=>{setJourneyPaths(loadJourneyTrails());setTrailOpen(true)}}><Route size={18}/><span><strong>Get them on the trail</strong><small>Explore science together</small></span></button>}
        <div className="au-chat-list">{visible.length ? visible.map(c=><button key={c.id} className={"au-chat-choice "+(active?.id===c.id?"active":"")} onClick={()=>setActiveId(c.id)}><span className="au-chat-avatar">{c.kind==="group"?<Users size={19}/>:<UserRound size={19}/>}</span><span><strong>{c.name}</strong><small>{c.kind==="group"?"Group conversation":"Direct message"} · Preview</small></span></button>):<p className="muted">No matching chats.</p>}</div>
        {mode==="business"&&<div className="au-sidebar-tip"><Users size={18}/><span>Teammate invitations and permissions will use secure business accounts when the backend is connected.</span></div>}
      </div>
      <div className="au-thread">
        {active ? <><div className="au-thread-title"><span className="au-chat-avatar">{active.kind==="group"?<Users size={20}/>:<UserRound size={20}/>}</span><div><h2>{active.name}</h2><p>{active.participants.length} participant{active.participants.length===1?"":"s"} · Local demo</p></div></div>
        <div className="au-thread-messages">{active.messages.length?active.messages.map(m=><div key={m.id} className={"au-msg "+(m.author.startsWith("You")?"mine":"")}><strong>{m.author}</strong>{m.invite?<div className="au-trail-message"><div><Route size={15}/><strong>{m.invite.journeyPath} trail invitation</strong></div><p>You are invited to explore this Journey path with {m.invite.goals.length} active goal checkpoints.</p><small>Path: {m.invite.destinations.join(" · ")} · Pace {m.invite.pace||"not set"}</small></div>:<p>{m.text}</p>}<small>{m.time}</small></div>):<div className="au-empty"><MessageCircle size={29}/><p>Start a sample conversation. Messages are not delivered to anyone.</p></div>}</div>
        <form className="au-composer" onSubmit={send}><div className="au-attachments">{[[Link2,"Add link"],[FileText,"Attach document"],[Image,"Attach photo"]].map(([Icon,label])=><button key={label} type="button" title={label+" (not connected)"} onClick={()=>setNotice(label+" will be enabled after secure storage is connected.")}><Icon size={17}/></button>)}</div><div className="au-compose-row"><input aria-label="Preview chat message" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type a demo message..."/><button className="primary-button" type="submit" disabled={!draft.trim()}><Send size={17}/></button></div><small>No live chat, contact access, or payments are enabled.</small></form>
        </> : <div className="au-empty">Create your first example conversation.</div>}
      </div>
    </div>
    {mode==="personal"&&<div className="au-payments-preview"><div><Wallet size={22}/><span><strong>Friends & family payments — future feature</strong><small>Proposed Dwolla integration. Only verified, mutually approved personal contacts would be eligible, subject to provider approval, identity checks and applicable regulations.</small></span></div><button disabled title="Money transfers are not connected">Transfer unavailable</button></div>}
    {trailOpen&&mode==="personal"&&<TrailInviteModal onClose={()=>setTrailOpen(false)} onNotice={setNotice} journeyPaths={journeyPaths} conversations={conversations} activeId={active?.id} onMessageInvite={invite=>{const message={id:"trail-"+Date.now(),author:"You (local preview)",invite,time:new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})};setConversations(prev=>prev.map(chat=>chat.id===invite.conversationId?{...chat,messages:[...chat.messages,message]}:chat));setActiveId(invite.conversationId)}}/>}
    {newChat&&<div className="modal-overlay" onClick={()=>setNewChat(false)}><form className="modal au-new-chat" onClick={e=>e.stopPropagation()} onSubmit={createChat}><header><h2>New {mode==="business"?"team":""} conversation</h2><button aria-label="Close" type="button" className="icon-button" onClick={()=>setNewChat(false)}><X size={20}/></button></header><label className="form-label">Conversation type<select value={chatType} onChange={e=>setChatType(e.target.value)}><option value="direct">Direct message</option><option value="group">Group conversation</option></select></label><label className="form-label">Conversation name<input value={chatName} onChange={e=>setChatName(e.target.value)} maxLength={70} required placeholder={chatType==="group"?"Team or group name":"Contact name"}/></label><label className="form-label">Participants (optional, separated by commas)<input value={participants} onChange={e=>setParticipants(e.target.value)} placeholder={mode==="business"?"Teammate names":"Friend or family names"}/></label><p className="disclaimer">This creates an example chat locally. It does not invite anyone or access an address book.</p><button className="primary-button" type="submit">Create demo chat</button></form></div>}
    {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={16}/></button></div>}
  </div>;
}
