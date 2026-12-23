const states=["Pending", "In progress", "Completed"];
const money=v=>(v/100).toLocaleString("en-IN",{style:"currency",currency:"INR"});
import React,{useState} from "react";
import {createRoot} from "react-dom/client";

function App(){
  const [me,setMe]=useState(null), [rows,setRows]=useState([]), [msg,message]=useState("");
  const [busy,lock]=useState(false);
  const token=React.useRef("");
  function logout(){edit(null);setQ("");filter("All");token.current=""; setMe(null);setRows([]);message("")}
  async function api(path,method="GET",body){
    const headers={"Content-Type":"application/json"};
    if(token.current) headers.Authorization="Bearer "+token.current;
    const r=await fetch("/api/"+path,{method,headers,body:JSON.stringify(body)});
    if(!r.ok){
      if(r.status===401 && token.current)logout();
      throw Error(({400:"Check your inputs.",401:"Check your login or sign in again.",403:"Administrator access required.",404:"Item unavailable.",409:"Account already registered. Choose Sign in."})[r.status]||"Request failed. Check the backend terminal.");
    }
    const text=await r.text();
    return text?JSON.parse(text):null;
  }
  async function run(fn){
    lock(true);message("");
    try{await fn()}catch(e){message(e.message)}finally{lock(false)}
  }
  async function reload(){setRows(await api("items"))}
  function login(e){
    e.preventDefault();
    const credentials=Object.fromEntries(new FormData(e.currentTarget));
    const register=e.nativeEvent.submitter?.value==="register";
    run(async()=>{
      if(register)await api("register","POST",credentials);
      token.current=(await api("login","POST",credentials)).token;
      setMe(await api("me"));
      await reload()
    })
  }

  const [q,setQ]=useState(""),[level,filter]=useState("All"),[draft,edit]=useState(null)
  const modal=React.useRef(null)
  React.useEffect(()=>{if(draft&&modal.current&&!modal.current.open)modal.current.showModal()},[draft])
  const levels=["High","Medium","Low"]
  const today=new Date().toLocaleDateString("sv-SE")
  const done=rows.filter(t=>t.stage==="Completed").length
  const late=t=>t.due&&t.due<today&&t.stage!=="Completed"
  const visible=rows.filter(t=>(level==="All"||t.priority===level)&&t.title.toLowerCase().includes(q.trim().toLowerCase()))
  function save(t){
    if(busy||!t.title.trim())return
    run(async()=>{
      await api(t.id?"items/"+t.id:"items",t.id?"PUT":"POST",{title:t.title.trim(),status:t.stage,amount:0,priority:t.priority,due:t.due||null})
      edit(null);await reload()
    })
  }
  const add=stage=>edit({title:"",stage,priority:"Medium",due:""})
  return <main>
    <header><b>◫ TaskFlow</b><span className="grow">ARROWSTACK / 02</span>
    {me&&<><span>{me.email}</span><button disabled={busy} className="soft" onClick={logout}>Sign out</button></>}</header>
    {!draft&&msg&&<p role="alert">{msg}</p>}
    {!me?<form className="login" onSubmit={login}>
      <h1>My workspace</h1><p>Sign in or create a local test account.</p>
      <label>Email<input name="email" type="email" required maxLength={180}/></label>
      <label>Password · 10 characters minimum<input name="password" type="password" required minLength={10}/></label>
      <button disabled={busy}>Sign in</button><button className="soft" value="register" disabled={busy}>Create account</button>
    </form>:<>
    <div className="line"><h1 className="grow">My board</h1><button disabled={busy} onClick={()=>add(states[0])}>＋ New task</button></div>
    <div className="line summary"><strong>{done} of {rows.length} complete</strong><progress aria-label="Completion" value={done} max={rows.length||1}/><span>{rows.filter(late).length} overdue</span></div>
    <div className="line tools"><input type="search" className="grow" aria-label="Search tasks" placeholder="Search tasks" value={q} onChange={e=>setQ(e.target.value)}/>
    <select aria-label="Priority filter" value={level} onChange={e=>filter(e.target.value)}><option value="All">All priorities</option>{levels.map(l=><option key={l}>{l}</option>)}</select>
    <button className="soft" onClick={()=>{setQ("");filter("All")}}>Clear</button></div>
    <div className="board">{states.map(stage=>{
      const list=visible.filter(t=>t.stage===stage)
      return <section key={stage} onDragOver={e=>e.preventDefault()} onDrop={e=>{
        e.preventDefault();const id=e.dataTransfer.getData("application/x-taskflow")
        const t=rows.find(r=>String(r.id)===id)
        if(t&&t.stage!==stage)save({...t,stage})
      }}>
        <div className="line"><h2 className="grow">{stage} · {list.length}</h2><button disabled={busy} aria-label={"Add to "+stage} className="soft" onClick={()=>add(stage)}>＋</button></div>
        {!list.length&&<p className="empty">{q||level!=="All"?"No matches":"Drop a task here"}</p>}
        {list.map(t=><article key={t.id} draggable={!busy} onDragStart={e=>e.dataTransfer.setData("application/x-taskflow",String(t.id))}>
          <small className={t.priority}>{t.priority}</small>
          <h3>{t.title}</h3><p className={late(t)?"late":""}>{late(t)?"Overdue · ":""}{t.due||"No deadline"}</p>
          <select disabled={busy} aria-label={"Move "+t.title} value={t.stage} onChange={e=>save({...t,stage:e.target.value})}>{states.map(s=><option key={s}>{s}</option>)}</select>
          <div className="line"><button disabled={busy} className="soft grow" onClick={()=>edit(t)}>Edit</button><button disabled={busy} className="danger" onClick={()=>edit({...t,remove:true})}>Delete</button></div>
        </article>)}
      </section>
    })}</div>
    {draft&&<dialog aria-labelledby="dialogTitle" ref={modal} onCancel={e=>{e.preventDefault();if(!busy)edit(null)}}>
      <form onSubmit={e=>{e.preventDefault();if(draft.remove)run(async()=>{await api("items/"+draft.id,"DELETE");edit(null);await reload()});else save(draft)}}>
        <h2 id="dialogTitle">{draft.remove?"Delete task?":draft.id?"Edit task":"New task"}</h2>
        {msg&&<p role="alert">{msg}</p>}
        {draft.remove?<p>{draft.title}</p>:<>
        <label>Title<input required autoFocus maxLength={100} value={draft.title} onChange={e=>edit({...draft,title:e.target.value})}/></label>
        <label>Priority<select value={draft.priority} onChange={e=>edit({...draft,priority:e.target.value})}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
        <label>Deadline<input type="date" value={draft.due||""} onChange={e=>edit({...draft,due:e.target.value})}/></label></>}
        <div className="line"><button type="button" disabled={busy} className="soft" onClick={()=>edit(null)}>Cancel</button>
        <button className={draft.remove?"danger":"grow"} disabled={busy||!draft.title.trim()}>{draft.remove?"Delete":"Save task"}</button></div>
      </form></dialog>}
    </>}
  </main>
}
createRoot(document.getElementById("root")).render(<App/>)
