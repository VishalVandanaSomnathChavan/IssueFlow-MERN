import React, {useEffect,useMemo,useRef,useState} from 'react';
import {api} from './api';
const STATUSES=['Open','In Progress','Resolved'];
const PRIORITIES=['Low','Medium','High','Critical'];
const AREAS=['Frontend','Backend','Database','Testing','Other'];
const initial={title:'',description:'',assignee:'',status:'Open',priority:'Medium',area:'Other'};
const statusClass=x=>x.toLowerCase().replaceAll(' ','-');
const fmtDate=value=>new Intl.DateTimeFormat('en-IN',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
const shortId=id=>id.slice(-6).toUpperCase();
function Icon({name,size=20}) {
  const paths={grid:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,list:<><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01" strokeWidth="3"/></>,plus:<path d="M12 5v14M5 12h14"/>,search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,edit:<><path d="M12 20h9M4 20l4-1 11-11-3-3L5 16z"/><path d="m15 6 3 3"/></>,trash:<><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>,close:<path d="m6 6 12 12M18 6 6 18"/>,check:<path d="m5 12 4 4L19 6"/>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></>,circle:<circle cx="12" cy="12" r="8"/>,refresh:<><path d="M20 11a8 8 0 1 0-2 7M20 4v7h-7"/></>,arrow:<path d="m9 18 6-6-6-6"/>};
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
function Badge({value,type}) {return <span className={'badge '+type+' '+statusClass(value)}>{type==='status'&&<span className="badge-dot"/>}{value}</span>}
function IssueForm({issue,onClose,onSave,saving,error,fieldErrors}){
  const [form,setForm]=useState(issue ? Object.fromEntries(Object.keys(initial).map(k=>[k,issue[k]??initial[k]])):initial);
  const dialog=useRef(null);
  useEffect(()=>{dialog.current?.showModal();return()=>dialog.current?.close()},[]);
  const field=(key)=>({value:form[key],onChange:e=>setForm(f=>({...f,[key]:e.target.value})),id:key, 'aria-invalid':!!fieldErrors[key]});
  return <dialog ref={dialog} className="issue-dialog" onCancel={e=>{e.preventDefault();if(!saving)onClose()}}>
    <form onSubmit={e=>{e.preventDefault();onSave(form)}} noValidate>
      <div className="dialog-head"><div><h2>{issue?'Edit issue':'Create issue'}</h2><p>{issue?'Update the issue details and progress.':'Capture the work that needs attention.'}</p></div><button type="button" className="icon-btn" disabled={saving} onClick={onClose} aria-label="Close"><Icon name="close"/></button></div>
      {error&&<div role="alert" className="alert">{error}</div>}
      <div className="form-grid">
        <div className="field full"><label htmlFor="title">Title <span className="required">*</span></label><input autoFocus placeholder="e.g. Prevent duplicate form submissions" maxLength={100} {...field('title')}/>{fieldErrors.title&&<small className="field-error">{fieldErrors.title}</small>}</div>
        <div className="field full"><label htmlFor="description">Description</label><textarea rows={4} placeholder="Describe the issue, expected behavior, or next steps…" maxLength={1500} {...field('description')}/>{fieldErrors.description&&<small className="field-error">{fieldErrors.description}</small>}</div>
        { [['area','Area',AREAS],['priority','Priority',PRIORITIES],['status','Status',STATUSES]].map(([key,label,options])=><div className="field" key={key}><label htmlFor={key}>{label}</label><select {...field(key)}>{options.map(v=><option key={v}>{v}</option>)}</select>{fieldErrors[key]&&<small className="field-error">{fieldErrors[key]}</small>}</div>) }
        <div className="field"><label htmlFor="assignee">Assignee</label><input placeholder="Unassigned" maxLength={60} {...field('assignee')}/>{fieldErrors.assignee&&<small className="field-error">{fieldErrors.assignee}</small>}</div>
      </div>
      <div className="dialog-actions"><button className="secondary" type="button" disabled={saving} onClick={onClose}>Cancel</button><button className="primary" type="submit" disabled={saving}>{saving?'Saving…':issue?'Save changes':'Create issue'}</button></div>
    </form>
  </dialog>
}
export default function App(){
  const [issues,setIssues]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[connected,setConnected]=useState(undefined);
  const [query,setQuery]=useState(''),[status,setStatus]=useState('All'),[priority,setPriority]=useState('All'),[area,setArea]=useState('All');
  const [editing,setEditing]=useState(null),[saving,setSaving]=useState(false),[formError,setFormError]=useState(''),[fieldErrors,setFieldErrors]=useState({});
  const [busy,setBusy]=useState(null),[notice,setNotice]=useState('');
  async function refresh(){
    setLoading(true);setError('');
    try{const data=await api('/issues');setIssues(data);setConnected(true)}catch(e){setError(e.message);setConnected(false)}finally{setLoading(false)}
  }
  useEffect(()=>{refresh()},[]);
  const counts=useMemo(()=>({total:issues.length,open:issues.filter(x=>x.status==='Open').length,progress:issues.filter(x=>x.status==='In Progress').length,resolved:issues.filter(x=>x.status==='Resolved').length}),[issues]);
  const visible=useMemo(()=>issues.filter(x=>{
    const q=query.trim().toLowerCase();return (!q||[x.title,x.description,x.assignee].some(v=>v.toLowerCase().includes(q)))&&(status==='All'||x.status===status)&&(priority==='All'||x.priority===priority)&&(area==='All'||x.area===area);
  }),[issues,query,status,priority,area]);
  function open(issue){setEditing({issue});setFormError('');setFieldErrors({})}
  async function save(form){
    setSaving(true);setFormError('');setFieldErrors({});
    try{
      const id=editing.issue?.id;
      const record=await api(id?'/issues/'+id:'/issues',{method:id?'PATCH':'POST',body:JSON.stringify(form)});
      setIssues(prev=>id?prev.map(x=>x.id===id?record:x):[record,...prev]);setNotice(id?'Issue updated.':'Issue created.');setEditing(null);setError('');
    }catch(e){setFormError(e.message);setFieldErrors(e.fields||{})}finally{setSaving(false)}
  }
  async function remove(issue){
    if(!window.confirm('Delete "'+issue.title+'"? This cannot be undone.'))return;
    setBusy(issue.id);setError('');
    try{await api('/issues/'+issue.id,{method:'DELETE'});setIssues(prev=>prev.filter(x=>x.id!==issue.id));setNotice('Issue deleted.')}catch(e){setError(e.message)}finally{setBusy(null)}
  }
  async function changeStatus(issue,value){
    if(value===issue.status)return;
    setBusy(issue.id);setError('');
    try{const updated=await api('/issues/'+issue.id,{method:'PATCH',body:JSON.stringify({status:value})});setIssues(prev=>prev.map(x=>x.id===issue.id?updated:x));setNotice('Status updated.')}catch(e){setError(e.message)}finally{setBusy(null)}
  }
  const summary=[['Total issues',counts.total,'grid','All'],['Open',counts.open,'circle','Open'],['In progress',counts.progress,'clock','In Progress'],['Resolved',counts.resolved,'check','Resolved']];
  const filterActive=query||status!=='All'||priority!=='All'||area!=='All';
  const reset=()=>{setQuery('');setStatus('All');setPriority('All');setArea('All')};
  return <div className="layout">
    <aside className="sidebar"><div className="brand"><div className="brand-symbol"><Icon name="list" size={23}/></div><div>IssueFlow<small>Developer workspace</small></div></div>
      <nav aria-label="Issue navigation"><button className={'nav-item '+(status==='All'?'active':'')} onClick={reset}><Icon name="grid"/> All issues <span>{counts.total}</span></button>
      {STATUSES.map(s=><button key={s} className={'nav-item '+(status===s?'active':'')} onClick={()=>{reset();setStatus(s)}}><Icon name={s==='Open'?'circle':s==='In Progress'?'clock':'check'}/>{s}<span>{s==='Open'?counts.open:s==='In Progress'?counts.progress:counts.resolved}</span></button>)}</nav>
      <div className="sidebar-bottom"><span className={'connection-dot '+(connected===true?'online':connected===false?'offline':'')}/><span>{connected===true?'API connected':connected===false?'Connection unavailable':'Checking connection…'}</span></div>
    </aside>
    <main><header className="topbar"><div><h1>Issue tracker</h1><p>Track bugs and development work from open to resolved.</p></div><button className="primary" onClick={()=>open(null)} disabled={loading||connected===false}><Icon name="plus" size={18}/> New issue</button></header>
      <section className="summary" aria-label="Issue statistics">
        {summary.map(([label,count,icon,s])=><button className={'stat '+(s==='Resolved'?'success-stat':'')} key={label} onClick={()=>{reset();setStatus(s)}}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon name={icon} size={18}/></span></div><strong>{loading?'–':count}</strong><span className="stat-caption">{s==='All'?'Across this workspace':s==='Open'?'Needs attention':s==='In Progress'?'Currently being worked on':'Completed'}</span></button>)}
      </section>
      <section className="issue-panel">
        <div className="panel-head"><div><h2>{status==='All'?'All issues':status+' issues'}</h2><p>{visible.length} of {issues.length} issues</p></div><button className="icon-btn refresh" onClick={refresh} disabled={loading} aria-label="Refresh issues" title="Refresh issues"><Icon name="refresh"/></button></div>
        <div className="toolbar"><label className="search"><Icon name="search" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search issues…" aria-label="Search issues"/></label>
          <label className="select-label"><span>Status</span><select value={status} onChange={e=>setStatus(e.target.value)} aria-label="Filter by status"><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label>
          <label className="select-label"><span>Priority</span><select value={priority} onChange={e=>setPriority(e.target.value)} aria-label="Filter by priority"><option>All</option>{PRIORITIES.map(s=><option key={s}>{s}</option>)}</select></label>
          <label className="select-label"><span>Area</span><select value={area} onChange={e=>setArea(e.target.value)} aria-label="Filter by area"><option>All</option>{AREAS.map(s=><option key={s}>{s}</option>)}</select></label>
          {filterActive&&<button className="text-btn" onClick={reset}>Clear</button>}
        </div>
        {error&&<div className="alert panel-alert" role="alert">{error} <button className="text-btn" onClick={refresh}>Retry</button></div>}
        {loading?<div className="empty">Loading issues…</div>:visible.length===0?<div className="empty"><div className="empty-icon"><Icon name={filterActive?'search':'list'} size={26}/></div><h3>{filterActive?'No matching issues':'No issues yet'}</h3><p>{filterActive?'Try clearing filters or changing the search.':'Create an issue to start tracking work.'}</p><button className="secondary" onClick={filterActive?reset:()=>open(null)} disabled={!filterActive&&connected===false}>{filterActive?'Clear filters':'Create issue'}</button></div>:
          <div className="table-scroll"><table><thead><tr><th>Issue</th><th>Area</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Created</th><th aria-label="Actions"/></tr></thead><tbody>{visible.map(issue=><tr key={issue.id}>
          <td className="issue-title"><button className="title-button" onClick={()=>open(issue)}>{issue.title}</button><div className="issue-id">IF-{shortId(issue.id)}{issue.description?' · '+issue.description.slice(0,55)+(issue.description.length>55?'…':''):''}</div></td><td>{issue.area}</td><td><Badge value={issue.priority} type="priority"/></td><td><div className="status-cell"><select className={"status-select "+statusClass(issue.status)} aria-label={'Change status for '+issue.title} value={issue.status} disabled={busy===issue.id} onChange={e=>changeStatus(issue,e.target.value)}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></div></td><td><span className="assignee">{issue.assignee?<><span className="avatar">{issue.assignee[0].toUpperCase()}</span>{issue.assignee}</>:<span className="muted">Unassigned</span>}</span></td><td className="date">{fmtDate(issue.createdAt)}</td><td><div className="row-actions"><button className="icon-btn" aria-label={'Edit '+issue.title} onClick={()=>open(issue)}><Icon name="edit" size={17}/></button><button className="icon-btn danger" disabled={busy===issue.id} aria-label={'Delete '+issue.title} onClick={()=>remove(issue)}><Icon name="trash" size={17}/></button></div></td>
          </tr>)}</tbody></table></div>}
        <footer className="panel-foot">Showing {visible.length} {visible.length===1?'issue':'issues'}<span>Newest first</span></footer>
      </section>
      <footer className="app-footer">IssueFlow <span>Local development workspace</span></footer>
    </main>
    {editing&&<IssueForm issue={editing.issue} onClose={()=>setEditing(null)} onSave={save} saving={saving} error={formError} fieldErrors={fieldErrors}/>}
    {notice&&<div className="toast" role="status"><Icon name="check"/>{notice}<button className="icon-btn" onClick={()=>setNotice('')} aria-label="Dismiss notification"><Icon name="close" size={16}/></button></div>}
  </div>
}
