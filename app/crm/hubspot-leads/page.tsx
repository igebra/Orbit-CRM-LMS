"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import OrbitSidebar from "../../components/OrbitSidebar";
import styles from "../leads/leads.module.css";
import archiveStyles from "./archive.module.css";

const supabase=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
const PAGE_SIZE=25;
const READ_SIZE=500;
type ArchivedLead={
  source_key:string;source_row:number;create_date:string|null;student_name:string|null;
  grade_first:string|null;grade_second:string|null;email:string|null;phone_number:string|null;
  state_city:string|null;student_country:string|null;partner_id:string|null;
  lead_source:string|null;traffic_source_detail:string|null;
};
const FIELDS="source_key,source_row,create_date,student_name,grade_first,grade_second,email,phone_number,state_city,student_country,partner_id,lead_source,traffic_source_detail";
const show=(v:string|null)=>v?.trim()||"—";
const has=(v:string|null)=>Boolean(v?.trim());
function gradeValues(row:ArchivedLead){
  return [row.grade_first,row.grade_second].filter((v):v is string=>Boolean(v?.trim())).flatMap(v=>v.split(/[,;]/).map(g=>g.trim()).filter(Boolean));
}

export default function HubSpotLeadsPage(){
  const router=useRouter();
  const [email,setEmail]=useState("");
  const [authorized,setAuthorized]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [rows,setRows]=useState<ArchivedLead[]>([]);
  const [search,setSearch]=useState("");
  const [grade,setGrade]=useState("");
  const [source,setSource]=useState("");
  const [contact,setContact]=useState("");
  const [page,setPage]=useState(1);
  const [refresh,setRefresh]=useState(0);
  useEffect(()=>{
    let alive=true;
    async function load(){
      setLoading(true);setError("");setRows([]);
      try{
        const {data:auth,error:authError}=await supabase.auth.getUser();
        if(authError||!auth.user){router.replace("/");return;}
        const permission=await supabase.rpc("can_view_crm");
        if(!alive)return;
        if(permission.error||permission.data!==true){router.replace("/dashboard");return;}
        setEmail(auth.user.email||"");setAuthorized(true);
        const result:ArchivedLead[]=[];
        for(let start=0;;start+=READ_SIZE){
          const {data,error}=await supabase.from("hubspot_leads").select(FIELDS)
            .order("source_row",{ascending:true}).range(start,start+READ_SIZE-1);
          if(error)throw new Error(error.message);
          const chunk=(data||[]) as ArchivedLead[];
          result.push(...chunk);
          if(chunk.length<READ_SIZE)break;
        }
        if(alive){setRows(result);setPage(1);}
      }catch{if(alive)setError("Unable to load HubSpot leads. Please refresh and try again.");}
      finally{if(alive)setLoading(false);}
    }
    void load();return()=>{alive=false;};
  },[router,refresh]);
  const grades=useMemo(()=>[...new Set(rows.flatMap(gradeValues))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),[rows]);
  const sources=useMemo(()=>[...new Set(rows.map(r=>r.lead_source?.trim()||"").filter(Boolean))].sort(),[rows]);
  const filtered=useMemo(()=>{
    const q=search.trim().toLowerCase();
    const phoneQuery=q.replace(/\D/g,"");
    return rows.filter(r=>(!q||[r.student_name,r.email,r.phone_number,r.state_city,r.student_country,r.partner_id,r.lead_source,r.traffic_source_detail,r.source_key,r.grade_first,r.grade_second].some(v=>v?.toLowerCase().includes(q))||(phoneQuery.length>=4&&r.phone_number?.replace(/\D/g,"").includes(phoneQuery)))
      &&(!grade||gradeValues(r).includes(grade))
      &&(!source||r.lead_source?.trim()===source)
      &&(!contact||(contact==="phone"?has(r.phone_number):contact==="email"?has(r.email):!has(r.phone_number)&&!has(r.email))));
  },[rows,search,grade,source,contact]);
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  const current=Math.min(page,pages);
  const visible=filtered.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE);
  function reset(){setSearch("");setGrade("");setSource("");setContact("");setPage(1);}
  if(!authorized)return <main className={archiveStyles.checking}>{error||"Checking CRM access…"}</main>;
  return <div className={styles.shell}>
    <OrbitSidebar email={email} active="hubspot-leads"/>
    <main className={styles.main}>
      <header className={styles.header}>
        <div><h1>HubSpot Leads</h1><p className={styles.subtitle}>Historical US enquiries · separate from your active CRM leads.</p></div>
        <button type="button" className={styles.secondaryButton} disabled={loading} onClick={()=>setRefresh(n=>n+1)}>Refresh</button>
      </header>
      <section className={archiveStyles.metrics} aria-label="HubSpot leads summary">
        {[["Total leads",rows.length],["With phone number",rows.filter(r=>has(r.phone_number)).length],["With email",rows.filter(r=>has(r.email)).length],["With grade details",rows.filter(r=>has(r.grade_first)||has(r.grade_second)).length]].map(([label,value])=>
          <div className={styles.statCard} key={label}><span>{label}</span><strong>{loading?"—":value}</strong></div>)}
      </section>
      {error&&<p className={styles.message} role="alert">{error}</p>}
      <section className={archiveStyles.tableCard}>
        <div className={archiveStyles.filters}>
          <label>Search<input type="search" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Student, email, phone or location"/></label>
          <label>Grade<select value={grade} onChange={e=>{setGrade(e.target.value);setPage(1);}}><option value="">All grades</option>{grades.map(g=><option key={g}>{g}</option>)}</select></label>
          <label>Lead source<select value={source} onChange={e=>{setSource(e.target.value);setPage(1);}}><option value="">All sources</option>{sources.map(s=><option key={s}>{s}</option>)}</select></label>
          <label>Contact details<select value={contact} onChange={e=>{setContact(e.target.value);setPage(1);}}><option value="">All records</option><option value="phone">Has phone</option><option value="email">Has email</option><option value="missing">No phone or email</option></select></label>
          <button type="button" className={styles.secondaryButton} onClick={reset}>Reset filters</button>
        </div>
        <p className={archiveStyles.note}>Historical leads · Read-only. Scroll horizontally to see all columns.</p>
        <div className={archiveStyles.tableViewport} tabIndex={0} role="region" aria-label="Historical leads table, scroll to see all columns"><table className={archiveStyles.table}>
          <colgroup>{Array.from({length:11},(_,i)=><col key={i}/>)}</colgroup>
          <thead><tr><th>S.no.</th><th>Student</th><th>Grade details</th><th>Phone</th><th>Email</th><th>State / City</th><th>Country</th><th>Created date</th><th>Lead source</th><th>Partner ID</th><th>Source detail</th></tr></thead>
          <tbody>{loading?<tr><td colSpan={11} className={archiveStyles.empty}>Loading HubSpot leads…</td></tr>:visible.length===0?<tr><td colSpan={11} className={archiveStyles.empty}>No matching records.</td></tr>:visible.map((r,i)=>
            <tr key={r.source_key}><td>{(current-1)*PAGE_SIZE+i+1}</td><td><strong>{show(r.student_name)}</strong></td>
            <td>{show(r.grade_first)}{has(r.grade_second)&&<small>Second grade: {show(r.grade_second)}</small>}</td>
            <td>{show(r.phone_number)}</td><td>{show(r.email)}</td><td>{show(r.state_city)}</td><td>{show(r.student_country)}</td><td>{show(r.create_date)}</td><td>{show(r.lead_source)}</td><td>{show(r.partner_id)}</td><td>{show(r.traffic_source_detail)}</td></tr>)}</tbody>
        </table></div>
        <div className={archiveStyles.pagination}><span>{filtered.length?"Showing "+((current-1)*PAGE_SIZE+1)+"–"+Math.min(current*PAGE_SIZE,filtered.length)+" of "+filtered.length:"0 records"}</span>
          <div><button type="button" className={styles.secondaryButton} disabled={current<=1} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current} of {pages}</span><button type="button" className={styles.secondaryButton} disabled={current>=pages} onClick={()=>setPage(current+1)}>Next</button></div></div>
      </section>
    </main>
  </div>;
}
