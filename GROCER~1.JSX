import { useState, useMemo, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import {
  LayoutDashboard, BarChart2, ShoppingCart, ClipboardList,
  Plus, Settings, Package, Tag, Download, Upload,
  Trash2, Edit2, Award, Search, Check, AlertTriangle,
  FileText, Zap, RotateCcw, ChevronRight, TrendingUp,
} from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────
const UNITS      = ["lb","kg","g","oz","unit"];
const CURRENCIES = ["CAD","USD"];
const CATEGORIES = ["Meat","Seafood","Produce","Dairy","Bakery","Household","Frozen","Pantry","Beverage","Other"];
const STORE_DEFS = [
  { name:"BC Costco",              country:"CA", currency:"CAD", color:"#E31837", pastel:"#FEE5E8", pastelBorder:"#FBBDC5" },
  { name:"Costco Business Centre", country:"CA", currency:"CAD", color:"#9B111E", pastel:"#FDEAEC", pastelBorder:"#F6BBBF" },
  { name:"Bellingham Costco",      country:"US", currency:"USD", color:"#0047AB", pastel:"#E5EEFE", pastelBorder:"#B8CFFB" },
  { name:"US Chef Store",          country:"US", currency:"USD", color:"#1B6B3A", pastel:"#E5F5ED", pastelBorder:"#B5DAC5" },
];
const STORE_NAMES = [...STORE_DEFS.map(s => s.name), "Other"];
const EMPTY_FORM  = { product:"",category:"Meat",store:"BC Costco",customStore:"",price:"",weight:"",unit:"lb",currency:"CAD",notes:"" };

// ─── Helpers ──────────────────────────────────────────────────────────────────
const toKg = (w, unit) => {
  if (!w || unit === "unit") return null;
  const n = parseFloat(w);
  if (unit === "kg")  return n;
  if (unit === "lb")  return n * 0.453592;
  if (unit === "g")   return n / 1000;
  if (unit === "oz")  return n * 0.0283495;
  return n;
};
const toDisplay  = (amt, from, to, r) => from === to ? amt : from === "USD" ? amt * r : amt / r;
const storeDef   = name => STORE_DEFS.find(s => s.name === name);
const storeColor = name => storeDef(name)?.color   ?? "#64748b";
const storePastel= name => storeDef(name)?.pastel  ?? "#F5F5F5";
const storeBorder= name => storeDef(name)?.pastelBorder ?? "#E0E0E0";

// ─── Sample Data ──────────────────────────────────────────────────────────────
let _id = 0;
const mk = (product,category,store,price,weight,unit,currency,notes="") =>
  ({id:++_id,product,category,store,price,weight,unit,currency,notes});

const INITIAL = [
  mk("Beef Ribeye Steak",         "Meat",      "BC Costco",              54.99,2.5,"kg","CAD","AAA Grade"),
  mk("Beef Ribeye Steak",         "Meat",      "Bellingham Costco",      19.99,5,  "lb","USD","USDA Choice"),
  mk("Chicken Breast Boneless",   "Meat",      "BC Costco",              28.99,2,  "kg","CAD"),
  mk("Chicken Breast Boneless",   "Meat",      "Bellingham Costco",      12.49,4,  "lb","USD"),
  mk("Chicken Breast Boneless",   "Meat",      "US Chef Store",           1.99,1,  "lb","USD","Per lb bulk"),
  mk("Atlantic Salmon Fillet",    "Seafood",   "BC Costco",              44.99,1.8,"kg","CAD"),
  mk("Atlantic Salmon Fillet",    "Seafood",   "Bellingham Costco",      15.99,3,  "lb","USD"),
  mk("Atlantic Salmon Fillet",    "Seafood",   "US Chef Store",           7.49,1,  "lb","USD","Fresh daily"),
  mk("Ground Beef 80/20",         "Meat",      "BC Costco",              35.99,3,  "kg","CAD"),
  mk("Ground Beef 80/20",         "Meat",      "Costco Business Centre", 39.99,4.5,"kg","CAD","Bulk pack"),
  mk("Ground Beef 80/20",         "Meat",      "US Chef Store",           3.49,1,  "lb","USD","Per lb"),
  mk("Pork Tenderloin",           "Meat",      "Costco Business Centre", 29.99,3,  "kg","CAD"),
  mk("Pork Tenderloin",           "Meat",      "US Chef Store",           2.99,1,  "lb","USD"),
  mk("Pork Tenderloin",           "Meat",      "BC Costco",              32.99,2.5,"kg","CAD"),
  mk("Paper Towels Bounty 12pk",  "Household", "BC Costco",              26.99,1,  "unit","CAD"),
  mk("Paper Towels Bounty 12pk",  "Household", "Bellingham Costco",      19.99,1,  "unit","USD"),
  mk("Olive Oil Extra Virgin 2L", "Pantry",    "BC Costco",              21.99,2,  "kg","CAD"),
  mk("Olive Oil Extra Virgin 2L", "Pantry",    "Bellingham Costco",      14.99,2,  "kg","USD"),
  mk("Shrimp Frozen 1kg",         "Seafood",   "BC Costco",              19.99,1,  "kg","CAD"),
  mk("Shrimp Frozen 1kg",         "Seafood",   "US Chef Store",           9.99,1,  "kg","USD"),
  mk("Whole Milk 4L",             "Dairy",     "BC Costco",               6.99,4,  "kg","CAD"),
  mk("Whole Milk 4L",             "Dairy",     "Bellingham Costco",       4.49,4,  "kg","USD"),
];

// ─── Design tokens — Jasper-inspired ─────────────────────────────────────────
const T = {
  bg:        "#F8F7F4",      // warm off-white
  sidebar:   "#EEECEA",      // cream sidebar
  card:      "#FFFFFF",
  border:    "#E2E0DB",
  divider:   "#F0EEE9",
  shadow:    "0 1px 3px rgba(20,18,16,0.06), 0 1px 2px rgba(20,18,16,0.04)",
  shadowMd:  "0 4px 16px rgba(20,18,16,0.08)",
  // text
  text:      "#141210",
  sub:       "#48443F",
  muted:     "#6B6762",
  faint:     "#9B9793",
  // accent — coral red (Jasper CTA style)
  accent:    "#E8390B",
  accentSoft:"#FEE9E4",
  // status
  green:     "#16A34A",
  greenSoft: "#DCFCE7",
  amber:     "#D97706",
  amberSoft: "#FEF3C7",
  red:       "#DC2626",
  redSoft:   "#FEE2E2",
  // dot-grid texture
  dotGrid: `radial-gradient(rgba(232,57,11,0.12) 1.5px, transparent 1.5px)`,
  dotGridSm: `radial-gradient(rgba(232,57,11,0.08) 1px, transparent 1px)`,
};

// KPI card palette — pastel blocks like Jasper feature cards
const KPI_PALETTE = [
  { bg:"#DCFCE7", border:"#86EFAC", text:"#14532D", accent:"#16A34A" },
  { bg:"#F3E8FF", border:"#D8B4FE", text:"#581C87", accent:"#9333EA" },
  { bg:"#DBEAFE", border:"#93C5FD", text:"#1E3A8A", accent:"#2563EB" },
  { bg:"#FEF9C3", border:"#FDE047", text:"#713F12", accent:"#CA8A04" },
];

const cardBase = { background:T.card, border:`1px solid ${T.border}`, borderRadius:14, boxShadow:T.shadow };
const LS = { display:"block", fontSize:10, fontWeight:700, color:T.faint, marginBottom:5, textTransform:"uppercase", letterSpacing:"0.1em" };
const IS = { width:"100%", border:`1px solid ${T.border}`, borderRadius:8, padding:"9px 12px", fontSize:13.5, color:T.text, outline:"none", background:"#fff", boxSizing:"border-box" };
const COL = { green:T.green, yellow:T.amber, red:T.red };
const BGS = { green:T.greenSoft, yellow:T.amberSoft, red:T.redSoft };

const CoBadge = ({ currency }) => (
  <span style={{
    fontSize:9, fontWeight:700, letterSpacing:"0.06em",
    background: currency==="CAD" ? "#FEE2E2" : "#DBEAFE",
    color:      currency==="CAD" ? "#991B1B"  : "#1E3A8A",
    borderRadius:4, padding:"1px 6px",
    fontFamily:"'JetBrains Mono',monospace",
  }}>
    {currency==="CAD"?"CA":"US"}
  </span>
);

// ─── Main Component ───────────────────────────────────────────────────────────
export default function GroceryPriceComparator() {
  const [entries,   setEntries]   = useState(INITIAL);
  const [tab,       setTab]       = useState("overview");
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [editId,    setEditId]    = useState(null);
  const [sort,      setSort]      = useState({ field:"product", dir:"asc" });
  const [filters,   setFilters]   = useState({ category:"All", store:"All" });
  const [rate,      setRate]      = useState(1.36);
  const [dispCur,   setDispCur]   = useState("CAD");
  const [chartProd, setChartProd] = useState("All");
  const [listItems, setListItems] = useState([]);
  const [search,    setSearch]    = useState("");
  const fileRef = useRef(null);

  const sym      = dispCur==="CAD"?"CA$":"US$";
  const allCats  = useMemo(()=>["All",...new Set(entries.map(e=>e.category))],[entries]);
  const allStores= useMemo(()=>["All",...new Set(entries.map(e=>e.store))],   [entries]);
  const allProds = useMemo(()=>[...new Set(entries.map(e=>e.product))],        [entries]);

  const enriched = useMemo(()=>entries.map(e=>{
    const wkg=toKg(e.weight,e.unit),dp=toDisplay(e.price,e.currency,dispCur,rate);
    const ppkg=wkg?dp/wkg:null,pplb=ppkg?ppkg*0.453592:null;
    return{...e,wkg,dp,ppkg,pplb};
  }),[entries,dispCur,rate]);

  const groups = useMemo(()=>{
    const g={};enriched.forEach(e=>{if(!g[e.product])g[e.product]=[];g[e.product].push(e);});return g;
  },[enriched]);

  const ranked = useMemo(()=>enriched.map(e=>{
    const grp=[...groups[e.product]].sort((a,b)=>(a.ppkg??a.dp)-(b.ppkg??b.dp));
    const bestV=grp[0].ppkg??grp[0].dp,myV=e.ppkg??e.dp;
    const rank=grp.findIndex(x=>x.id===e.id)+1;
    const pct=bestV>0?((myV-bestV)/bestV)*100:0;
    const color=pct<0.5?"green":pct<=20?"yellow":"red";
    return{...e,rank,pct,isBest:rank===1,color,gSize:groups[e.product].length};
  }),[enriched,groups]);

  const tableData = useMemo(()=>{
    let d=ranked;
    if(filters.category!=="All") d=d.filter(e=>e.category===filters.category);
    if(filters.store!=="All")    d=d.filter(e=>e.store===filters.store);
    if(search.trim()){const q=search.toLowerCase();d=d.filter(e=>e.product.toLowerCase().includes(q)||e.store.toLowerCase().includes(q));}
    return[...d].sort((a,b)=>{
      let av=a[sort.field]??-Infinity,bv=b[sort.field]??-Infinity;
      if(typeof av==="string"){av=av.toLowerCase();bv=bv.toLowerCase();}
      return sort.dir==="asc"?(av<bv?-1:av>bv?1:0):(av>bv?-1:av<bv?1:0);
    });
  },[ranked,filters,search,sort]);

  const stats = useMemo(()=>{
    const pw=ranked.filter(e=>e.ppkg!=null);
    const avg=pw.length?pw.reduce((s,e)=>s+e.ppkg,0)/pw.length:0;
    const byStore={};pw.forEach(e=>{if(!byStore[e.store])byStore[e.store]=[];byStore[e.store].push(e.ppkg);});
    const storeAvgs=Object.entries(byStore).map(([store,ps])=>({store,avg:ps.reduce((a,b)=>a+b,0)/ps.length})).sort((a,b)=>a.avg-b.avg);
    return{avg,storeAvgs,cheapest:storeAvgs[0],priciest:storeAvgs[storeAvgs.length-1]};
  },[ranked]);

  const optim = useMemo(()=>Object.entries(groups).map(([product,grp])=>{
    const sorted=[...grp].sort((a,b)=>(a.ppkg??a.dp)-(b.ppkg??b.dp));
    const best=sorted[0],worst=sorted[sorted.length-1];
    const bv=best.ppkg??best.dp,wv=worst.ppkg??worst.dp;
    return{product,best,worst,sorted,saving:wv>0?((wv-bv)/wv)*100:0};
  }).filter(r=>r.sorted.length>1).sort((a,b)=>b.saving-a.saving),[groups]);

  const chartData = useMemo(()=>{
    if(chartProd==="All") return stats.storeAvgs.map(s=>({name:s.store.replace("Bellingham ","").replace("Costco Business Centre","CBC"),[`Avg ${dispCur}/kg`]:+s.avg.toFixed(2)}));
    return ranked.filter(e=>e.product===chartProd&&e.ppkg!=null).map(e=>({name:e.store.replace("Bellingham ","").replace("Costco Business Centre","CBC"),[`${dispCur}/kg`]:+e.ppkg.toFixed(2),[`${dispCur}/lb`]:+e.pplb.toFixed(2)}));
  },[chartProd,stats,ranked,dispCur]);

  // Shopping list
  const isInList = id=>listItems.some(i=>i.entryId===id);
  const addToList = e=>{
    if(isInList(e.id)) return;
    setListItems(p=>[...p,{id:++_id,entryId:e.id,product:e.product,store:e.store,category:e.category,qty:1,qtyUnit:e.unit==="unit"?"unit":"kg",note:"",checked:false,ppkg:e.ppkg,pplb:e.pplb,dp:e.dp}]);
  };
  const addOptimal = ()=>{
    const toAdd=[];
    optim.forEach(r=>{if(!isInList(r.best.id)) toAdd.push({id:++_id,entryId:r.best.id,product:r.best.product,store:r.best.store,category:r.best.category,qty:1,qtyUnit:r.best.unit==="unit"?"unit":"kg",note:"",checked:false,ppkg:r.best.ppkg,pplb:r.best.pplb,dp:r.best.dp});});
    setListItems(p=>[...p,...toAdd]);setTab("list");
  };
  const updList = (id,ch)=>setListItems(p=>p.map(i=>i.id===id?{...i,...ch}:i));
  const remList = id=>setListItems(p=>p.filter(i=>i.id!==id));
  const itemCost = i=>{
    const q=parseFloat(i.qty)||0;
    if(i.qtyUnit==="kg"&&i.ppkg!=null) return q*i.ppkg;
    if(i.qtyUnit==="lb"&&i.pplb!=null) return q*i.pplb;
    if(i.qtyUnit==="unit"&&i.dp!=null) return q*i.dp;
    return 0;
  };
  const listByStore  = useMemo(()=>{const g={};listItems.forEach(i=>{if(!g[i.store])g[i.store]=[];g[i.store].push(i);});return g;},[listItems]);
  const listTotal    = useMemo(()=>listItems.filter(i=>!i.checked).reduce((s,i)=>s+itemCost(i),0),[listItems]);
  const uncheckedCnt = listItems.filter(i=>!i.checked).length;

  const handleSort = f=>setSort(s=>({field:f,dir:s.field===f&&s.dir==="asc"?"desc":"asc"}));
  const handleSubmit = ()=>{
    if(!form.product||!form.price||!form.weight) return;
    const store=form.store==="Other"?form.customStore:form.store;
    const entry={id:editId??++_id,product:form.product.trim(),category:form.category,store,price:parseFloat(form.price),weight:parseFloat(form.weight),unit:form.unit,currency:form.currency,notes:form.notes.trim()};
    setEntries(p=>editId?p.map(e=>e.id===editId?entry:e):[...p,entry]);
    setForm(EMPTY_FORM);setEditId(null);setTab("overview");
  };
  const handleEdit = e=>{
    setForm({product:e.product,category:e.category,store:STORE_NAMES.includes(e.store)?e.store:"Other",customStore:STORE_NAMES.includes(e.store)?"":e.store,price:String(e.price),weight:String(e.weight),unit:e.unit,currency:e.currency,notes:e.notes||""});
    setEditId(e.id);setTab("add");
  };
  const exportCSV = ()=>{
    const h=["product","category","store","price","weight","unit","currency","notes"];
    const rows=entries.map(e=>h.map(k=>`"${e[k]??""}`).join(","));
    const blob=new Blob([[h.join(","),...rows].join("\n")],{type:"text/csv"});
    Object.assign(document.createElement("a"),{href:URL.createObjectURL(blob),download:"grocery_prices.csv"}).click();
  };
  const importCSV = ev=>{
    const f=ev.target.files[0];if(!f) return;
    const r=new FileReader();
    r.onload=({target})=>{
      const lines=target.result.split("\n").filter(l=>l.trim());
      const hdr=lines[0].split(",").map(h=>h.trim().replace(/"/g,""));
      setEntries(p=>[...p,...lines.slice(1).map(line=>{
        const vals=line.split(",").map(v=>v.trim().replace(/"/g,""));
        const o={};hdr.forEach((h,i)=>o[h]=vals[i]??"");
        return{id:++_id,product:o.product||"",category:o.category||"Other",store:o.store||"",price:parseFloat(o.price)||0,weight:parseFloat(o.weight)||1,unit:UNITS.includes(o.unit)?o.unit:"lb",currency:CURRENCIES.includes(o.currency)?o.currency:"CAD",notes:o.notes||""};
      })]);
    };
    r.readAsText(f);ev.target.value="";
  };
  const preview = useMemo(()=>{
    if(!form.price||!form.weight||form.unit==="unit") return null;
    const wkg=toKg(parseFloat(form.weight),form.unit),p=parseFloat(form.price);
    if(!wkg||!p) return null;
    const ppkg=p/wkg,pplb=ppkg*0.453592;
    return{ppkg,pplb,ppkgD:toDisplay(ppkg,form.currency,dispCur,rate)};
  },[form.price,form.weight,form.unit,form.currency,dispCur,rate]);

  // ─── Sub-components ───────────────────────────────────────────────────────
  const NavItem = ({id,icon,label,badge})=>{
    const active=tab===id;
    return(
      <button onClick={()=>setTab(id)} style={{
        display:"flex",alignItems:"center",gap:9,width:"100%",
        padding:"8px 12px",borderRadius:8,border:"none",marginBottom:2,
        cursor:"pointer",textAlign:"left",
        background:active?T.accentSoft:"transparent",
        color:active?T.accent:T.muted,
        fontWeight:active?600:400,fontSize:13.5,
        fontFamily:"'DM Sans',sans-serif",outline:"none",
        borderLeft:active?`3px solid ${T.accent}`:"3px solid transparent",
      }}>
        <span style={{opacity:active?1:0.65,flexShrink:0}}>{icon}</span>
        <span style={{flex:1}}>{label}</span>
        {badge?<span style={{background:T.accent,color:"#fff",borderRadius:20,padding:"1px 8px",fontSize:10,fontWeight:700}}>{badge}</span>:null}
      </button>
    );
  };

  const SortTH = ({f,label,right})=>(
    <th onClick={()=>handleSort(f)} style={{
      padding:"10px 16px",textAlign:right?"right":"left",cursor:"pointer",
      userSelect:"none",fontSize:11,fontWeight:700,color:T.faint,
      background:T.divider,whiteSpace:"nowrap",letterSpacing:"0.07em",textTransform:"uppercase",
    }}>
      {label}{" "}
      <span style={{opacity:sort.field===f?1:0.2,fontSize:9}}>
        {sort.field===f?(sort.dir==="asc"?"▲":"▼"):"▲"}
      </span>
    </th>
  );

  // Pastel KPI card — Jasper feature card style
  const KPICard = ({icon,label,value,palette,sub})=>{
    const p = palette ?? KPI_PALETTE[0];
    return(
      <div style={{background:p.bg,border:`1px solid ${p.border}`,borderRadius:14,padding:"20px",boxShadow:T.shadow}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
          <div>
            <div style={{fontSize:10.5,color:p.text,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:8,opacity:0.7}}>{label}</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:700,color:p.text,letterSpacing:"-0.5px"}}>{value}</div>
            {sub&&<div style={{fontSize:11,color:p.text,marginTop:4,opacity:0.65}}>{sub}</div>}
          </div>
          <div style={{width:38,height:38,borderRadius:10,background:"rgba(255,255,255,0.55)",display:"flex",alignItems:"center",justifyContent:"center",color:p.accent,flexShrink:0,border:`1px solid ${p.border}`}}>
            {icon}
          </div>
        </div>
      </div>
    );
  };

  const PAGE_LABELS={overview:"Overview",analytics:"Analytics",optimizer:"Optimizer",list:"My List",add:editId?"Edit Entry":"Add Price",settings:"Settings"};

  // Dot-grid style (Jasper graph paper texture)
  const dotGrid = {backgroundImage:T.dotGrid,backgroundSize:"18px 18px"};
  const dotGridSm = {backgroundImage:T.dotGridSm,backgroundSize:"14px 14px"};

  // ─── Render ───────────────────────────────────────────────────────────────
  return(
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800;900&family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700&family=JetBrains+Mono:wght@400;600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        body{font-family:'DM Sans',sans-serif;background:${T.bg};}
        select,input,button,textarea{font-family:'DM Sans',sans-serif;}
        ::-webkit-scrollbar{width:5px;height:5px;}
        ::-webkit-scrollbar-thumb{background:#C5C2BB;border-radius:10px;}
        ::-webkit-scrollbar-track{background:transparent;}
        .tr-hover:hover{background:#FAFAF8!important;}
        .btn-outline:hover{background:${T.accentSoft}!important;color:${T.accent}!important;border-color:${T.accent}!important;}
      `}</style>

      <div style={{display:"flex",height:"100vh",overflow:"hidden",fontFamily:"'DM Sans',sans-serif",background:T.bg}}>

        {/* ── Sidebar — cream, editorial ── */}
        <aside style={{width:224,background:T.sidebar,display:"flex",flexDirection:"column",flexShrink:0,borderRight:`1px solid ${T.border}`,height:"100vh",overflowY:"auto"}}>

          {/* Logo — dot grid accent */}
          <div style={{padding:"20px 16px 16px",borderBottom:`1px solid ${T.border}`,flexShrink:0,...dotGrid}}>
            <div style={{background:"rgba(248,247,244,0.85)",borderRadius:10,padding:"12px 14px",backdropFilter:"blur(4px)"}}>
              <div style={{display:"flex",alignItems:"center",gap:9}}>
                <div style={{width:30,height:30,background:T.accent,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",flexShrink:0}}>
                  <ShoppingCart size={16}/>
                </div>
                <div>
                  <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:15,fontWeight:800,color:T.text,letterSpacing:"-0.3px"}}>PriceTracker</div>
                  <div style={{fontSize:10,color:T.muted,marginTop:1}}>Cross-border grocery</div>
                </div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{padding:"14px 10px",flex:1}}>
            <div style={{fontSize:9,fontWeight:700,color:T.faint,letterSpacing:"0.14em",textTransform:"uppercase",padding:"0 10px",marginBottom:6}}>Main</div>
            <NavItem id="overview"  icon={<LayoutDashboard size={15}/>} label="Overview"/>
            <NavItem id="analytics" icon={<BarChart2 size={15}/>}       label="Analytics"/>
            <NavItem id="optimizer" icon={<TrendingUp size={15}/>}      label="Optimizer"/>
            <NavItem id="list"      icon={<ClipboardList size={15}/>}   label="My List" badge={uncheckedCnt>0?uncheckedCnt:null}/>
            <div style={{height:1,background:T.border,margin:"12px 6px 8px"}}/>
            <div style={{fontSize:9,fontWeight:700,color:T.faint,letterSpacing:"0.14em",textTransform:"uppercase",padding:"0 10px",marginBottom:6}}>Tools</div>
            <NavItem id="add"      icon={<Plus size={15}/>}     label="Add Price"/>
            <NavItem id="settings" icon={<Settings size={15}/>} label="Settings"/>
          </nav>

          {/* Stores */}
          <div style={{padding:"14px 18px 20px",borderTop:`1px solid ${T.border}`,flexShrink:0}}>
            <div style={{fontSize:9,color:T.faint,marginBottom:10,textTransform:"uppercase",letterSpacing:"0.1em",fontWeight:700}}>Stores</div>
            {STORE_DEFS.map(s=>(
              <div key={s.name} style={{display:"flex",alignItems:"center",gap:7,marginBottom:8,padding:"5px 8px",borderRadius:7,background:s.pastel,border:`1px solid ${s.pastelBorder}`}}>
                <span style={{width:7,height:7,borderRadius:"50%",background:s.color,flexShrink:0}}/>
                <span style={{fontSize:11,color:T.sub,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",fontWeight:500}}>{s.name}</span>
                <CoBadge currency={s.currency}/>
              </div>
            ))}
            <div style={{marginTop:10,background:"rgba(255,255,255,0.6)",borderRadius:8,padding:"7px 10px",border:`1px solid ${T.border}`}}>
              <div style={{fontSize:9,color:T.faint,marginBottom:2,textTransform:"uppercase",letterSpacing:"0.07em"}}>Exchange</div>
              <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:T.sub,fontWeight:600}}>1 USD = {rate} CAD</div>
            </div>
          </div>
        </aside>

        {/* ── Main ── */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Header */}
          <header style={{height:56,background:"#fff",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",padding:"0 24px",gap:12,flexShrink:0,boxShadow:"0 1px 0 rgba(20,18,16,0.04)"}}>
            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:18,fontWeight:800,color:T.text,letterSpacing:"-0.3px"}}>{PAGE_LABELS[tab]}</div>
            {tab==="overview"&&(
              <div style={{display:"flex",alignItems:"center",gap:7,background:T.divider,borderRadius:8,padding:"5px 10px",flex:"0 1 220px",border:`1px solid ${T.border}`}}>
                <Search size={13} color={T.faint}/>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products or stores…"
                  style={{border:"none",background:"transparent",outline:"none",fontSize:13,color:T.text,width:"100%"}}/>
                {search&&<button onClick={()=>setSearch("")} style={{background:"none",border:"none",cursor:"pointer",color:T.faint,padding:0,display:"flex"}}><FileText size={11}/></button>}
              </div>
            )}
            <div style={{flex:1}}/>
            <select value={dispCur} onChange={e=>setDispCur(e.target.value)}
              style={{border:`1px solid ${T.border}`,background:"#fff",color:T.sub,borderRadius:7,padding:"5px 10px",fontSize:12,cursor:"pointer"}}>
              <option value="CAD">CAD</option>
              <option value="USD">USD</option>
            </select>
            <button onClick={exportCSV} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.muted,borderRadius:7,padding:"6px 12px",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:4}}>
              <Download size={12}/> Export
            </button>
            <button onClick={()=>fileRef.current?.click()} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.muted,borderRadius:7,padding:"6px 12px",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:4}}>
              <Upload size={12}/> Import
            </button>
            <input ref={fileRef} type="file" accept=".csv" onChange={importCSV} style={{display:"none"}}/>
            <button onClick={()=>{setForm(EMPTY_FORM);setEditId(null);setTab("add");}}
              style={{background:T.accent,color:"#fff",border:"none",borderRadius:7,padding:"7px 16px",cursor:"pointer",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
              <Plus size={13}/> Add Price
            </button>
          </header>

          <main style={{flex:1,overflowY:"auto",padding:"24px"}}>

            {/* ══ OVERVIEW ══ */}
            {tab==="overview"&&(
              <div>
                {/* Hero strip — dot grid texture */}
                <div style={{marginBottom:22,borderRadius:14,padding:"20px 24px",border:`1px solid ${T.border}`,background:"#fff",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,...dotGridSm}}>
                  <div style={{background:"rgba(255,255,255,0.88)",borderRadius:10,padding:"14px 18px",backdropFilter:"blur(4px)"}}>
                    <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:800,color:T.text,letterSpacing:"-0.4px"}}>Cross-Border Price Intelligence</div>
                    <div style={{fontSize:13,color:T.muted,marginTop:5,display:"flex",gap:16,flexWrap:"wrap"}}>
                      {STORE_DEFS.map(s=>(
                        <span key={s.name} style={{display:"flex",alignItems:"center",gap:5}}>
                          <span style={{width:6,height:6,borderRadius:"50%",background:s.color,display:"inline-block"}}/>
                          {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div style={{background:"rgba(255,255,255,0.88)",borderRadius:10,padding:"10px 16px",border:`1px solid ${T.border}`,textAlign:"right",flexShrink:0}}>
                    <div style={{fontSize:9,color:T.faint,textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:3}}>Exchange Rate</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:14,color:T.text,fontWeight:600}}>1 USD = {rate} CAD</div>
                    <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:T.faint,marginTop:1}}>1 CAD = {(1/rate).toFixed(4)} USD</div>
                  </div>
                </div>

                {/* KPI cards — pastel color blocks */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
                  <KPICard icon={<Package size={17}/>}   label="Total Entries"    value={entries.length}                  palette={KPI_PALETTE[0]}/>
                  <KPICard icon={<Tag size={17}/>}       label="Products Tracked"  value={allProds.length}                 palette={KPI_PALETTE[1]}/>
                  <KPICard icon={<BarChart2 size={17}/>} label={`Avg · ${sym}/kg`} value={`${sym}${stats.avg.toFixed(2)}`} palette={KPI_PALETTE[2]} sub="across all items"/>
                  <KPICard icon={<Award size={17}/>}     label="Best Value Store"
                    value={stats.cheapest?.store.split(" ")[0]??"—"}
                    palette={KPI_PALETTE[3]}
                    sub={stats.cheapest?`${sym}${stats.cheapest.avg.toFixed(2)}/kg avg`:""}
                  />
                </div>

                <div style={{display:"grid",gridTemplateColumns:"1fr 272px",gap:16}}>

                  {/* Table */}
                  <div style={{...cardBase,overflow:"hidden",display:"flex",flexDirection:"column"}}>
                    <div style={{padding:"14px 18px",borderBottom:`1px solid ${T.divider}`,display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text}}>Price Comparison</div>
                      <div style={{flex:1}}/>
                      <select value={filters.category} onChange={e=>setFilters(f=>({...f,category:e.target.value}))}
                        style={{...IS,width:"auto",padding:"5px 10px",fontSize:12}}>
                        {allCats.map(c=><option key={c}>{c}</option>)}
                      </select>
                      <select value={filters.store} onChange={e=>setFilters(f=>({...f,store:e.target.value}))}
                        style={{...IS,width:"auto",padding:"5px 10px",fontSize:12}}>
                        {allStores.map(s=><option key={s}>{s}</option>)}
                      </select>
                      {(filters.category!=="All"||filters.store!=="All")&&(
                        <button onClick={()=>setFilters({category:"All",store:"All"})}
                          style={{background:"none",border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 8px",cursor:"pointer",fontSize:11,color:T.muted}}>
                          Clear
                        </button>
                      )}
                      <span style={{fontSize:11,color:T.faint}}>{tableData.length} rows</span>
                    </div>

                    <div style={{overflowX:"auto"}}>
                      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                        <thead>
                          <tr>
                            <SortTH f="product"  label="Product"/>
                            <SortTH f="store"    label="Store"/>
                            <SortTH f="dp"       label={`${sym} Price`} right/>
                            <SortTH f="ppkg"     label={`${sym}/kg`} right/>
                            <SortTH f="pplb"     label={`${sym}/lb`} right/>
                            <SortTH f="pct"      label="vs Best" right/>
                            <SortTH f="rank"     label="Rank"/>
                            <th style={{padding:"10px 16px",fontSize:11,fontWeight:700,color:T.faint,background:T.divider,textTransform:"uppercase",letterSpacing:"0.07em"}}>Act.</th>
                          </tr>
                        </thead>
                        <tbody>
                          {tableData.map(e=>(
                            <tr key={e.id} className="tr-hover" style={{borderBottom:`1px solid ${T.divider}`,background:"#fff"}}>
                              <td style={{padding:"11px 16px"}}>
                                <div style={{fontWeight:600,color:T.text,fontSize:13.5}}>{e.product}</div>
                                <div style={{display:"flex",gap:5,marginTop:3,alignItems:"center"}}>
                                  <span style={{background:T.divider,borderRadius:4,padding:"1px 6px",fontSize:10.5,color:T.muted}}>{e.category}</span>
                                  {e.notes&&<span style={{fontSize:10.5,color:T.faint}}>· {e.notes}</span>}
                                </div>
                              </td>
                              <td style={{padding:"11px 16px"}}>
                                <div style={{display:"inline-flex",alignItems:"center",gap:6,padding:"4px 8px",borderRadius:7,background:storePastel(e.store),border:`1px solid ${storeBorder(e.store)}`}}>
                                  <span style={{width:6,height:6,borderRadius:"50%",background:storeColor(e.store),flexShrink:0}}/>
                                  <span style={{fontSize:11.5,fontWeight:500,color:T.sub}}>{e.store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</span>
                                  <CoBadge currency={e.currency}/>
                                </div>
                              </td>
                              <td style={{padding:"11px 16px",textAlign:"right"}}>
                                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,color:T.text}}>{e.currency==="CAD"?"CA$":"US$"}{e.price.toFixed(2)}</div>
                                {e.currency!==dispCur&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10.5,color:T.faint}}>~{sym}{e.dp.toFixed(2)}</div>}
                              </td>
                              <td style={{padding:"11px 16px",textAlign:"right"}}>
                                {e.ppkg!=null?<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13.5,fontWeight:700,color:COL[e.color]??T.text}}>{sym}{e.ppkg.toFixed(2)}</span>:<span style={{color:T.faint}}>—</span>}
                              </td>
                              <td style={{padding:"11px 16px",textAlign:"right",fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:T.muted}}>
                                {e.pplb!=null?`${sym}${e.pplb.toFixed(2)}`:"—"}
                              </td>
                              <td style={{padding:"11px 16px",textAlign:"right"}}>
                                {e.gSize>1?e.isBest
                                  ?<span style={{fontSize:11,color:T.green,fontWeight:700,display:"flex",alignItems:"center",gap:3,justifyContent:"flex-end"}}><Check size={11}/> Best</span>
                                  :<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,color:T.red}}>+{e.pct.toFixed(1)}%</span>
                                :<span style={{fontSize:11,color:T.faint}}>only</span>}
                              </td>
                              <td style={{padding:"11px 16px"}}>
                                {e.gSize>1&&<span style={{background:BGS[e.color],color:COL[e.color],borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:700}}>#{e.rank}/{e.gSize}</span>}
                              </td>
                              <td style={{padding:"11px 16px"}}>
                                <div style={{display:"flex",gap:4}}>
                                  <button onClick={()=>{addToList(e);setTab("list");}} title={isInList(e.id)?"In list":"Add to list"}
                                    style={{background:isInList(e.id)?T.greenSoft:"#F0FDF4",border:`1px solid ${isInList(e.id)?"#86EFAC":"#D1FAE5"}`,borderRadius:6,padding:"4px 7px",cursor:"pointer",color:T.green,display:"flex",alignItems:"center"}}>
                                    {isInList(e.id)?<Check size={12}/>:<ShoppingCart size={12}/>}
                                  </button>
                                  <button onClick={()=>handleEdit(e)} style={{background:"#EFF6FF",border:"none",borderRadius:6,padding:"4px 7px",cursor:"pointer",color:"#3B82F6",display:"flex",alignItems:"center"}}>
                                    <Edit2 size={12}/>
                                  </button>
                                  <button onClick={()=>setEntries(p=>p.filter(x=>x.id!==e.id))} style={{background:"#FFF1F2",border:"none",borderRadius:6,padding:"4px 7px",cursor:"pointer",color:T.red,display:"flex",alignItems:"center"}}>
                                    <Trash2 size={12}/>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {tableData.length===0&&(
                            <tr><td colSpan={8} style={{textAlign:"center",padding:"48px 20px",color:T.faint}}>
                              <Package size={32} style={{margin:"0 auto 10px",display:"block",opacity:0.3}}/>No entries found.
                            </td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div style={{padding:"9px 18px",borderTop:`1px solid ${T.divider}`,display:"flex",gap:16,flexWrap:"wrap"}}>
                      {[["green","Best value"],["yellow","Within 20%"],["red","More than 20% above"]].map(([c,l])=>(
                        <div key={c} style={{display:"flex",alignItems:"center",gap:5,fontSize:11,color:T.muted}}>
                          <span style={{width:8,height:8,borderRadius:2,background:COL[c],display:"inline-block"}}/>
                          {l}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right panel */}
                  <div style={{display:"flex",flexDirection:"column",gap:14}}>
                    {/* Market snapshot */}
                    <div style={{...cardBase,padding:16}}>
                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:14,fontWeight:700,color:T.text,marginBottom:14}}>Market Snapshot</div>
                      {[
                        {label:"Cheapest",store:stats.cheapest?.store,val:`${sym}${stats.cheapest?.avg.toFixed(2)}/kg`,col:T.green,soft:T.greenSoft},
                        {label:"Market Avg",store:"All stores",val:`${sym}${stats.avg.toFixed(2)}/kg`,col:T.amber,soft:T.amberSoft},
                        {label:"Most Expensive",store:stats.priciest?.store,val:`${sym}${stats.priciest?.avg.toFixed(2)}/kg`,col:T.red,soft:T.redSoft},
                      ].map(({label,store,val,col,soft},i)=>(
                        <div key={label} style={{padding:"9px 0",borderBottom:i<2?`1px solid ${T.divider}`:"none",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                          <div>
                            <div style={{fontSize:10,color:T.faint,marginBottom:2}}>{label}</div>
                            <div style={{fontSize:12,fontWeight:500,color:T.sub}}>{store?.replace("Bellingham ","Bell.").replace("Costco Business Centre","CBC")}</div>
                          </div>
                          <div style={{background:soft,borderRadius:8,padding:"4px 9px"}}>
                            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:col}}>{val}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Store rankings */}
                    <div style={{...cardBase,padding:16}}>
                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:14,fontWeight:700,color:T.text,marginBottom:14}}>Store Rankings</div>
                      {stats.storeAvgs.map((s,i)=>{
                        const max=stats.storeAvgs[stats.storeAvgs.length-1]?.avg||1;
                        const pct=(s.avg/max)*100;
                        const col=i===0?T.green:i===stats.storeAvgs.length-1?T.red:T.amber;
                        return(
                          <div key={s.store} style={{marginBottom:12}}>
                            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}>
                              <div style={{display:"flex",alignItems:"center",gap:6}}>
                                <span style={{width:6,height:6,borderRadius:"50%",background:storeColor(s.store)}}/>
                                <span style={{fontSize:11.5,color:T.sub,fontWeight:500}}>{s.store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</span>
                              </div>
                              <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:700,color:col}}>{sym}{s.avg.toFixed(2)}</span>
                            </div>
                            <div style={{background:T.divider,borderRadius:4,height:6}}>
                              <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:4}}/>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Top savings */}
                    {optim.length>0&&(
                      <div style={{...cardBase,padding:16}}>
                        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                          <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:14,fontWeight:700,color:T.text}}>Top Savings</div>
                          <button onClick={()=>setTab("optimizer")} style={{fontSize:11,color:T.accent,background:"none",border:"none",cursor:"pointer",fontWeight:600,display:"flex",alignItems:"center",gap:2}}>
                            All <ChevronRight size={11}/>
                          </button>
                        </div>
                        {optim.slice(0,3).map(r=>(
                          <div key={r.product} style={{padding:"10px 0",borderBottom:`1px solid ${T.divider}`}}>
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                              <div style={{flex:1,minWidth:0,marginRight:8}}>
                                <div style={{fontSize:12.5,fontWeight:600,color:T.text,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.product}</div>
                                <div style={{fontSize:11,color:T.muted,marginTop:2}}>
                                  <span style={{color:storeColor(r.best.store),fontWeight:600}}>{r.best.store.split(" ")[0]}</span>
                                  {r.best.ppkg&&<span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:T.faint}}> · {sym}{r.best.ppkg.toFixed(2)}/kg</span>}
                                </div>
                              </div>
                              <span style={{background:T.greenSoft,color:T.green,borderRadius:20,padding:"2px 8px",fontSize:11,fontWeight:700,flexShrink:0}}>-{r.saving.toFixed(0)}%</span>
                            </div>
                          </div>
                        ))}
                        <button onClick={addOptimal} style={{width:"100%",marginTop:12,background:T.accent,color:"#fff",border:"none",borderRadius:9,padding:"9px",cursor:"pointer",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                          <ClipboardList size={13}/> Add all to My List
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ══ ANALYTICS ══ */}
            {tab==="analytics"&&(
              <div>
                <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:800,color:T.text,marginBottom:20,letterSpacing:"-0.4px"}}>Price Analytics</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
                  <KPICard icon={<Award size={17}/>}     label="Cheapest Store"  value={stats.cheapest?.store.split(" ")[0]??"—"}  palette={KPI_PALETTE[0]} sub={`avg ${sym}${stats.cheapest?.avg.toFixed(2)}/kg`}/>
                  <KPICard icon={<BarChart2 size={17}/>} label="Market Average"  value={`${sym}${stats.avg.toFixed(2)}/kg`}          palette={KPI_PALETTE[2]}/>
                  <KPICard icon={<Package size={17}/>}   label="Most Expensive"  value={stats.priciest?.store.split(" ")[0]??"—"}  palette={KPI_PALETTE[3]} sub={`avg ${sym}${stats.priciest?.avg.toFixed(2)}/kg`}/>
                  <KPICard icon={<Tag size={17}/>}       label="Price Spread"
                    value={stats.priciest&&stats.cheapest?`${(((stats.priciest.avg-stats.cheapest.avg)/stats.priciest.avg)*100).toFixed(0)}%`:"—"}
                    palette={KPI_PALETTE[1]} sub="best vs. worst store"
                  />
                </div>
                <div style={{display:"grid",gridTemplateColumns:"3fr 2fr",gap:16,marginBottom:16}}>
                  <div style={{...cardBase,padding:20}}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18,flexWrap:"wrap",gap:10}}>
                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text}}>Price Comparison</div>
                      <select value={chartProd} onChange={e=>setChartProd(e.target.value)} style={{...IS,width:"auto",padding:"5px 10px",fontSize:12}}>
                        <option value="All">All Stores — Average/kg</option>
                        {allProds.map(p=><option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={chartData} margin={{top:5,right:10,left:0,bottom:50}}>
                        <CartesianGrid strokeDasharray="3 3" stroke={T.divider} vertical={false}/>
                        <XAxis dataKey="name" tick={{fontSize:10.5,fill:T.faint}} angle={-20} textAnchor="end"/>
                        <YAxis tick={{fontSize:10.5,fill:T.faint}} tickFormatter={v=>`${sym}${v}`} axisLine={false} tickLine={false}/>
                        <Tooltip formatter={(v,n)=>[`${sym}${Number(v).toFixed(2)}`,n]} contentStyle={{borderRadius:10,border:`1px solid ${T.border}`,fontSize:12,fontFamily:"'DM Sans',sans-serif"}}/>
                        <Legend wrapperStyle={{fontSize:12,paddingTop:10}}/>
                        {chartProd==="All"
                          ?<Bar dataKey={`Avg ${dispCur}/kg`} fill={T.accent} radius={[6,6,0,0]}/>
                          :<><Bar dataKey={`${dispCur}/kg`} fill={T.accent} radius={[6,6,0,0]}/><Bar dataKey={`${dispCur}/lb`} fill="#FCA5A5" radius={[6,6,0,0]}/></>}
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{...cardBase,padding:20}}>
                    <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text,marginBottom:18}}>Store Averages</div>
                    {stats.storeAvgs.map((s,i)=>{
                      const max=stats.storeAvgs[stats.storeAvgs.length-1]?.avg||1;
                      const pct=(s.avg/max)*100;
                      const col=i===0?T.green:i===stats.storeAvgs.length-1?T.red:T.amber;
                      return(
                        <div key={s.store} style={{marginBottom:14,padding:"10px 12px",borderRadius:9,background:storePastel(s.store),border:`1px solid ${storeBorder(s.store)}`}}>
                          <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
                            <span style={{fontSize:12,fontWeight:500,color:T.sub}}>{s.store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</span>
                            <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,color:col}}>{sym}{s.avg.toFixed(2)}/kg</span>
                          </div>
                          <div style={{background:"rgba(255,255,255,0.5)",borderRadius:4,height:5}}>
                            <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:4}}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div style={{...cardBase,overflow:"hidden"}}>
                  <div style={{padding:"14px 20px",borderBottom:`1px solid ${T.divider}`}}>
                    <span style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text}}>Product Price Range</span>
                  </div>
                  <div style={{overflowX:"auto"}}>
                    <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                      <thead>
                        <tr style={{background:T.divider}}>
                          {["Product","Category",`Best ${sym}/kg`,"Best Store",`Worst ${sym}/kg`,"Worst Store","Saving"].map(h=>(
                            <th key={h} style={{padding:"9px 16px",textAlign:"left",fontSize:11,color:T.faint,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em"}}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {optim.map((r,i)=>(
                          <tr key={r.product} className="tr-hover" style={{borderBottom:`1px solid ${T.divider}`,background:i%2?"#FAFAF8":"#fff"}}>
                            <td style={{padding:"10px 16px",fontWeight:600,color:T.text}}>{r.product}</td>
                            <td style={{padding:"10px 16px"}}><span style={{background:T.divider,borderRadius:4,padding:"2px 7px",fontSize:11,color:T.muted}}>{r.best.category}</span></td>
                            <td style={{padding:"10px 16px",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:T.green}}>{r.best.ppkg!=null?`${sym}${r.best.ppkg.toFixed(2)}`:`${sym}${r.best.dp.toFixed(2)}`}</td>
                            <td style={{padding:"10px 16px",fontSize:12}}><span style={{padding:"3px 8px",background:storePastel(r.best.store),border:`1px solid ${storeBorder(r.best.store)}`,borderRadius:6,color:T.sub,fontWeight:500}}>{r.best.store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</span></td>
                            <td style={{padding:"10px 16px",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:T.red}}>{r.worst.ppkg!=null?`${sym}${r.worst.ppkg.toFixed(2)}`:`${sym}${r.worst.dp.toFixed(2)}`}</td>
                            <td style={{padding:"10px 16px",fontSize:12,color:T.muted}}>{r.worst.store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</td>
                            <td style={{padding:"10px 16px"}}><span style={{background:T.greenSoft,color:T.green,borderRadius:20,padding:"3px 10px",fontSize:12,fontWeight:700}}>-{r.saving.toFixed(1)}%</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ══ OPTIMIZER ══ */}
            {tab==="optimizer"&&(
              <div>
                {/* Hero — dot grid */}
                <div style={{marginBottom:20,borderRadius:14,overflow:"hidden",border:`1px solid ${T.border}`,position:"relative",...dotGrid,background:"#fff"}}>
                  <div style={{padding:"24px 28px",background:"rgba(255,255,255,0.88)"}}>
                    <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:24,fontWeight:800,color:T.text,marginBottom:6,letterSpacing:"-0.4px"}}>Shopping Route Optimizer</div>
                    <div style={{fontSize:13,color:T.muted,lineHeight:1.7,maxWidth:560}}>
                      Buy each product at its best store. All prices in <strong style={{color:T.text}}>{dispCur}</strong> at 1 USD = {rate} CAD.
                    </div>
                    {optim.length>0&&(
                      <div style={{display:"flex",gap:12,marginTop:16,flexWrap:"wrap",alignItems:"center"}}>
                        {[
                          {l:"Products optimized",v:optim.length,pal:KPI_PALETTE[0]},
                          {l:"Average savings",   v:`${(optim.reduce((s,r)=>s+r.saving,0)/optim.length).toFixed(1)}%`,pal:KPI_PALETTE[1]},
                          {l:"Top saving",        v:`-${optim[0]?.saving.toFixed(1)}%`,pal:KPI_PALETTE[2]},
                        ].map(({l,v,pal})=>(
                          <div key={l} style={{background:pal.bg,border:`1px solid ${pal.border}`,borderRadius:10,padding:"10px 16px"}}>
                            <div style={{fontSize:10,color:pal.text,opacity:0.65,marginBottom:3,textTransform:"uppercase",letterSpacing:"0.08em"}}>{l}</div>
                            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,fontWeight:700,color:pal.text}}>{v}</div>
                          </div>
                        ))}
                        <button onClick={addOptimal} style={{marginLeft:"auto",background:T.accent,color:"#fff",border:"none",borderRadius:9,padding:"10px 18px",cursor:"pointer",fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:7}}>
                          <ClipboardList size={14}/> Add All to My List
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {optim.length===0
                  ?<div style={{...cardBase,padding:50,textAlign:"center",color:T.faint}}><Search size={32} style={{margin:"0 auto 10px",display:"block",opacity:0.3}}/>Add the same product at 2+ stores to see suggestions.</div>
                  :(
                    <>
                      {(()=>{
                        const byStore={};optim.forEach(r=>{if(!byStore[r.best.store])byStore[r.best.store]=[];byStore[r.best.store].push(r);});
                        return(
                          <div style={{marginBottom:20}}>
                            <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text,marginBottom:12}}>Optimal Shopping Route</div>
                            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(210px,1fr))",gap:13}}>
                              {Object.entries(byStore).map(([store,prods])=>(
                                <div key={store} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${storeBorder(store)}`,boxShadow:T.shadow}}>
                                  <div style={{background:storePastel(store),padding:"14px 18px",borderBottom:`1px solid ${storeBorder(store)}`}}>
                                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                                      <span style={{width:9,height:9,borderRadius:"50%",background:storeColor(store)}}/>
                                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:14,fontWeight:700,color:T.text}}>{store.replace("Bellingham ","Bell. ").replace("Costco Business Centre","CBC")}</div>
                                      <CoBadge currency={storeDef(store)?.currency??"CAD"}/>
                                    </div>
                                    <div style={{fontSize:11,color:T.muted,marginTop:3}}>{prods.length} best deal{prods.length!==1?"s":""}</div>
                                  </div>
                                  <div style={{padding:"10px 14px",background:"#fff"}}>
                                    {prods.map(p=>(
                                      <div key={p.product} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${T.divider}`,alignItems:"center"}}>
                                        <div>
                                          <div style={{fontSize:12,fontWeight:500,color:T.text}}>{p.product}</div>
                                          {p.best.ppkg&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:T.faint}}>{sym}{p.best.ppkg.toFixed(2)}/kg</div>}
                                        </div>
                                        <div style={{textAlign:"right"}}>
                                          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:700,color:T.green}}>{sym}{p.best.dp.toFixed(2)}</div>
                                          <div style={{fontSize:10,color:T.green}}>save {p.saving.toFixed(0)}%</div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}
                      <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:16,fontWeight:700,color:T.text,marginBottom:12}}>Savings by Product</div>
                      <div style={{display:"flex",flexDirection:"column",gap:10}}>
                        {optim.map(r=>(
                          <div key={r.product} style={{...cardBase,padding:18}}>
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:10,marginBottom:14}}>
                              <div>
                                <div style={{fontSize:15,fontWeight:700,color:T.text,fontFamily:"'DM Sans',sans-serif"}}>{r.product}</div>
                                <div style={{fontSize:12,color:T.muted,marginTop:3}}>
                                  Best at <strong style={{color:storeColor(r.best.store)}}>{r.best.store}</strong>
                                  {" — "}<span style={{color:T.green,fontWeight:600}}>{r.saving.toFixed(1)}% less</span> than {r.worst.store}
                                </div>
                              </div>
                              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                                <span style={{background:T.greenSoft,color:T.green,borderRadius:20,padding:"5px 14px",fontSize:13,fontWeight:700}}>-{r.saving.toFixed(1)}%</span>
                                <button onClick={()=>{addToList(r.best);setTab("list");}}
                                  style={{background:isInList(r.best.id)?T.greenSoft:"#F0FDF4",border:`1px solid ${isInList(r.best.id)?"#86EFAC":"#D1FAE5"}`,borderRadius:8,padding:"5px 12px",cursor:"pointer",fontSize:12,color:T.green,fontWeight:600,display:"flex",alignItems:"center",gap:5}}>
                                  {isInList(r.best.id)?<><Check size={11}/> In list</>:<><Plus size={11}/> Add</>}
                                </button>
                              </div>
                            </div>
                            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                              {r.sorted.map((e,idx)=>(
                                <div key={e.id} style={{flex:"1 1 130px",borderRadius:10,padding:"12px 14px",background:storePastel(e.store),border:`1.5px solid ${idx===0?"#86EFAC":idx===r.sorted.length-1?"#FCA5A5":storeBorder(e.store)}`}}>
                                  <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:6}}>
                                    <span style={{width:6,height:6,borderRadius:"50%",background:storeColor(e.store)}}/>
                                    <span style={{fontSize:11,color:T.sub,fontWeight:500}}>{e.store.split(" ")[0]}</span>
                                    <CoBadge currency={e.currency}/>
                                  </div>
                                  <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,fontWeight:700,color:idx===0?T.green:idx===r.sorted.length-1?T.red:T.text}}>{sym}{e.dp.toFixed(2)}</div>
                                  {e.ppkg&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:T.muted,marginTop:2}}>{sym}{e.ppkg.toFixed(2)}/kg</div>}
                                  {e.pplb&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:T.muted}}>{sym}{e.pplb.toFixed(2)}/lb</div>}
                                  {idx===0&&<div style={{fontSize:10,color:T.green,fontWeight:700,marginTop:5,display:"flex",alignItems:"center",gap:3}}><Check size={9}/> Best value</div>}
                                  {idx===r.sorted.length-1&&idx!==0&&<div style={{fontSize:10,color:T.red,marginTop:5,display:"flex",alignItems:"center",gap:3}}><AlertTriangle size={9}/> Most expensive</div>}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )
                }
              </div>
            )}

            {/* ══ MY LIST ══ */}
            {tab==="list"&&(
              <div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:10}}>
                  <div>
                    <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:800,color:T.text,letterSpacing:"-0.3px"}}>My Shopping List</div>
                    <div style={{fontSize:13,color:T.muted,marginTop:4}}>
                      {listItems.length===0?"Add items from Overview or Optimizer":`${uncheckedCnt} remaining · ${listItems.length-uncheckedCnt} checked · Est. ${sym}${listTotal.toFixed(2)}`}
                    </div>
                  </div>
                  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                    {optim.length>0&&<button onClick={addOptimal} style={{background:T.accent,color:"#fff",border:"none",borderRadius:8,padding:"9px 16px",cursor:"pointer",fontWeight:600,fontSize:13,display:"flex",alignItems:"center",gap:6}}><Zap size={13}/> Add Best Deals</button>}
                    {listItems.length>0&&(
                      <>
                        <button onClick={()=>setListItems(p=>p.filter(i=>!i.checked))} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.muted,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:5}}><Trash2 size={12}/> Clear checked</button>
                        <button onClick={()=>setListItems(p=>p.map(i=>({...i,checked:false})))} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.muted,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",gap:5}}><RotateCcw size={12}/> Uncheck all</button>
                        <button onClick={()=>setListItems([])} style={{border:"1px solid #FECDD3",background:"#FFF1F2",color:T.red,borderRadius:8,padding:"8px 14px",cursor:"pointer",fontSize:12}}>Clear all</button>
                      </>
                    )}
                  </div>
                </div>
                {listItems.length===0
                  ?(
                    <div style={{...cardBase,padding:64,textAlign:"center",...dotGridSm}}>
                      <div style={{background:"rgba(255,255,255,0.85)",borderRadius:12,padding:"32px",display:"inline-block"}}>
                        <ClipboardList size={40} style={{margin:"0 auto 14px",display:"block",color:T.faint,opacity:0.5}}/>
                        <div style={{fontSize:16,fontWeight:600,color:T.sub,marginBottom:8}}>Your shopping list is empty</div>
                        <div style={{fontSize:13,color:T.muted,marginBottom:20}}>Use the cart icon on any row, or click "Add Best Deals".</div>
                        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
                          <button onClick={()=>setTab("overview")} style={{background:T.accent,color:"#fff",border:"none",borderRadius:8,padding:"10px 18px",cursor:"pointer",fontWeight:600,fontSize:13}}>Go to Overview</button>
                          {optim.length>0&&<button onClick={addOptimal} style={{background:T.green,color:"#fff",border:"none",borderRadius:8,padding:"10px 18px",cursor:"pointer",fontWeight:600,fontSize:13,display:"flex",alignItems:"center",gap:6}}><Zap size={13}/> Add Best Deals</button>}
                        </div>
                      </div>
                    </div>
                  )
                  :(
                    <div style={{display:"flex",flexDirection:"column",gap:14}}>
                      {Object.entries(listByStore).map(([store,items])=>{
                        const storeCost=items.filter(i=>!i.checked).reduce((s,i)=>s+itemCost(i),0);
                        return(
                          <div key={store} style={{borderRadius:14,overflow:"hidden",border:`1px solid ${storeBorder(store)}`,boxShadow:T.shadow}}>
                            <div style={{background:storePastel(store),padding:"13px 18px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${storeBorder(store)}`}}>
                              <div>
                                <div style={{display:"flex",alignItems:"center",gap:8}}>
                                  <span style={{width:8,height:8,borderRadius:"50%",background:storeColor(store)}}/>
                                  <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:15,fontWeight:700,color:T.text}}>{store}</div>
                                  <CoBadge currency={storeDef(store)?.currency??"CAD"}/>
                                </div>
                                <div style={{fontSize:11,color:T.muted,marginTop:2}}>{items.length} item{items.length!==1?"s":""} · {items.filter(i=>i.checked).length} checked</div>
                              </div>
                              <div style={{textAlign:"right"}}>
                                <div style={{fontSize:10,color:T.faint,marginBottom:2}}>Subtotal (unchecked)</div>
                                <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:16,fontWeight:700,color:T.text}}>{sym}{storeCost.toFixed(2)}</div>
                              </div>
                            </div>
                            {items.map(item=>(
                              <div key={item.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 18px",borderBottom:`1px solid ${T.divider}`,background:item.checked?"#FAFAF8":"#fff",opacity:item.checked?0.6:1}}>
                                <input type="checkbox" checked={item.checked} onChange={e=>updList(item.id,{checked:e.target.checked})} style={{width:16,height:16,cursor:"pointer",accentColor:T.accent,flexShrink:0}}/>
                                <div style={{flex:1,minWidth:0}}>
                                  <div style={{fontWeight:500,color:item.checked?T.faint:T.text,textDecoration:item.checked?"line-through":"none",fontSize:13.5}}>{item.product}</div>
                                  <div style={{fontSize:11,color:T.faint}}>{item.category}</div>
                                </div>
                                <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                                  <input type="number" min="0" step="0.1" value={item.qty} onChange={e=>updList(item.id,{qty:e.target.value})} style={{width:60,border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 8px",fontSize:13,fontFamily:"'JetBrains Mono',monospace",textAlign:"right",color:T.text,background:"#fff"}}/>
                                  {item.qtyUnit==="unit"
                                    ?<span style={{fontSize:12,color:T.muted,width:44,textAlign:"center"}}>packs</span>
                                    :<select value={item.qtyUnit} onChange={e=>updList(item.id,{qtyUnit:e.target.value})} style={{border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 7px",fontSize:12,color:T.sub,background:"#fff"}}>
                                      <option value="kg">kg</option>
                                      <option value="lb">lb</option>
                                    </select>}
                                </div>
                                <div style={{textAlign:"right",minWidth:80,flexShrink:0}}>
                                  {itemCost(item)>0?<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,fontWeight:600,color:item.checked?T.faint:T.green}}>~{sym}{itemCost(item).toFixed(2)}</div>:<div style={{fontSize:11,color:T.faint}}>—</div>}
                                  {item.ppkg!=null&&<div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:10,color:T.faint}}>{sym}{item.qtyUnit==="lb"?item.pplb?.toFixed(2):item.ppkg?.toFixed(2)}/{item.qtyUnit==="lb"?"lb":"kg"}</div>}
                                </div>
                                <input value={item.note} onChange={e=>updList(item.id,{note:e.target.value})} placeholder="note…" style={{width:90,border:`1px solid ${T.border}`,borderRadius:6,padding:"5px 8px",fontSize:11,color:T.muted,flexShrink:0}}/>
                                <button onClick={()=>remList(item.id)} style={{background:"#FFF1F2",border:"none",borderRadius:6,padding:"5px 8px",cursor:"pointer",color:T.red,flexShrink:0,display:"flex",alignItems:"center"}}><Trash2 size={12}/></button>
                              </div>
                            ))}
                            <div style={{padding:"9px 18px",background:T.divider,display:"flex",justifyContent:"flex-end",alignItems:"center",gap:10}}>
                              <button onClick={()=>setListItems(p=>p.map(i=>items.some(x=>x.id===i.id)?{...i,checked:true}:i))} style={{fontSize:11,color:T.muted,background:"#fff",border:`1px solid ${T.border}`,borderRadius:5,padding:"3px 9px",cursor:"pointer"}}>Check all</button>
                              <span style={{fontSize:12,color:T.muted}}>Subtotal: <strong style={{fontFamily:"'JetBrains Mono',monospace",color:T.text}}>{sym}{storeCost.toFixed(2)}</strong></span>
                            </div>
                          </div>
                        );
                      })}
                      <div style={{...cardBase,padding:"16px 22px",background:T.greenSoft,border:`1px solid #86EFAC`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div style={{fontSize:13,color:"#14532D",fontWeight:600,display:"flex",alignItems:"center",gap:7}}>
                          <FileText size={14}/> Grand total · {uncheckedCnt} items · {Object.keys(listByStore).length} store{Object.keys(listByStore).length!==1?"s":""}
                        </div>
                        <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:24,fontWeight:800,color:T.green}}>{sym}{listTotal.toFixed(2)}</div>
                      </div>
                    </div>
                  )
                }
              </div>
            )}

            {/* ══ ADD / EDIT ══ */}
            {tab==="add"&&(
              <div style={{maxWidth:580}}>
                <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:800,color:T.text,marginBottom:20,letterSpacing:"-0.3px"}}>{editId?"Edit Price Entry":"Add New Price Entry"}</div>
                <div style={{...cardBase,padding:28}}>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                    <div style={{gridColumn:"1/-1"}}>
                      <label style={LS}>Product Name *</label>
                      <input value={form.product} onChange={e=>setForm(f=>({...f,product:e.target.value}))} placeholder="e.g. Chicken Breast Boneless" list="prod-list" style={IS}/>
                      <datalist id="prod-list">{allProds.map(p=><option key={p} value={p}/>)}</datalist>
                    </div>
                    <div>
                      <label style={LS}>Category</label>
                      <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} style={IS}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
                    </div>
                    <div>
                      <label style={LS}>Store</label>
                      <select value={form.store} onChange={e=>{const s=e.target.value;const sd=STORE_DEFS.find(x=>x.name===s);setForm(f=>({...f,store:s,currency:sd?.currency??f.currency}));}} style={IS}>
                        {STORE_NAMES.map(s=><option key={s}>{s}</option>)}
                      </select>
                    </div>
                    {form.store==="Other"&&<div style={{gridColumn:"1/-1"}}><label style={LS}>Custom Store Name</label><input value={form.customStore} onChange={e=>setForm(f=>({...f,customStore:e.target.value}))} placeholder="Store name" style={IS}/></div>}
                    <div>
                      <label style={LS}>Price *</label>
                      <input type="number" step="0.01" min="0" value={form.price} onChange={e=>setForm(f=>({...f,price:e.target.value}))} placeholder="0.00" style={IS}/>
                    </div>
                    <div>
                      <label style={LS}>Currency</label>
                      <select value={form.currency} onChange={e=>setForm(f=>({...f,currency:e.target.value}))} style={IS}>
                        <option value="CAD">CAD — Canadian Dollar</option>
                        <option value="USD">USD — US Dollar</option>
                      </select>
                    </div>
                    <div>
                      <label style={LS}>Weight / Qty *</label>
                      <input type="number" step="0.01" min="0" value={form.weight} onChange={e=>setForm(f=>({...f,weight:e.target.value}))} placeholder="0.00" style={IS}/>
                    </div>
                    <div>
                      <label style={LS}>Unit</label>
                      <select value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))} style={IS}>
                        <option value="lb">lb — pound</option>
                        <option value="kg">kg — kilogram</option>
                        <option value="g">g — gram</option>
                        <option value="oz">oz — ounce</option>
                        <option value="unit">unit — per pack / item</option>
                      </select>
                    </div>
                    <div style={{gridColumn:"1/-1"}}>
                      <label style={LS}>Notes</label>
                      <input value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} placeholder="e.g. AAA grade, on sale, bulk pack…" style={IS}/>
                    </div>
                  </div>
                  {preview&&(
                    <div style={{marginTop:16,background:KPI_PALETTE[2].bg,border:`1px solid ${KPI_PALETTE[2].border}`,borderRadius:10,padding:14}}>
                      <div style={{fontSize:10,color:KPI_PALETTE[2].text,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:10,opacity:0.7}}>Live Preview</div>
                      <div style={{display:"flex",gap:24,flexWrap:"wrap"}}>
                        {[
                          {l:`${form.currency==="CAD"?"CA$":"US$"}/kg`,v:`${form.currency==="CAD"?"CA$":"US$"}${preview.ppkg.toFixed(2)}`},
                          {l:`${form.currency==="CAD"?"CA$":"US$"}/lb`,v:`${form.currency==="CAD"?"CA$":"US$"}${preview.pplb.toFixed(2)}`},
                          ...(form.currency!==dispCur?[{l:`${sym}/kg (${dispCur})`,v:`${sym}${preview.ppkgD.toFixed(2)}`}]:[]),
                        ].map(({l,v})=>(
                          <div key={l}>
                            <div style={{fontSize:10,color:KPI_PALETTE[2].text,marginBottom:3,opacity:0.65}}>{l}</div>
                            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:18,fontWeight:700,color:KPI_PALETTE[2].text}}>{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div style={{display:"flex",gap:10,marginTop:22}}>
                    <button onClick={handleSubmit} disabled={!form.product||!form.price||!form.weight}
                      style={{background:form.product&&form.price&&form.weight?T.accent:"#CBD5E1",color:"#fff",border:"none",borderRadius:9,padding:"11px 22px",cursor:form.product&&form.price&&form.weight?"pointer":"not-allowed",fontWeight:700,fontSize:14,display:"flex",alignItems:"center",gap:6}}>
                      {editId?<><Check size={15}/> Save Changes</>:<><Plus size={15}/> Add Entry</>}
                    </button>
                    <button onClick={()=>{setForm(EMPTY_FORM);setEditId(null);setTab("overview");}} style={{background:"#fff",color:T.muted,border:`1px solid ${T.border}`,borderRadius:9,padding:"11px 20px",cursor:"pointer",fontSize:14}}>Cancel</button>
                  </div>
                </div>
                <div style={{...cardBase,padding:16,marginTop:14,background:KPI_PALETTE[3].bg,border:`1px solid ${KPI_PALETTE[3].border}`}}>
                  <div style={{fontSize:12,fontWeight:700,color:KPI_PALETTE[3].text,marginBottom:7,display:"flex",alignItems:"center",gap:6}}><AlertTriangle size={13}/> Cross-border tips</div>
                  <div style={{fontSize:12,color:KPI_PALETTE[3].text,lineHeight:1.9,opacity:0.8}}>
                    Use <strong>CAD</strong> for BC Costco &amp; Costco Business Centre.<br/>
                    Use <strong>USD</strong> for Bellingham Costco &amp; US Chef Store.<br/>
                    Adjust the exchange rate in Settings for accurate comparisons.
                  </div>
                </div>
              </div>
            )}

            {/* ══ SETTINGS ══ */}
            {tab==="settings"&&(
              <div style={{maxWidth:520}}>
                <div style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:22,fontWeight:800,color:T.text,marginBottom:20,letterSpacing:"-0.3px"}}>Settings</div>
                <div style={{...cardBase,padding:24,marginBottom:14}}>
                  <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:16}}>Currency &amp; Exchange Rate</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                    <div><label style={LS}>Display Currency</label><select value={dispCur} onChange={e=>setDispCur(e.target.value)} style={IS}><option value="CAD">CAD — Canadian Dollar</option><option value="USD">USD — US Dollar</option></select></div>
                    <div><label style={LS}>1 USD = ? CAD</label><input type="number" step="0.001" min="0.5" max="3" value={rate} onChange={e=>setRate(parseFloat(e.target.value)||1.36)} style={IS}/></div>
                  </div>
                  <div style={{marginTop:14,background:T.divider,borderRadius:8,padding:"10px 14px",fontSize:12,color:T.muted,fontFamily:"'JetBrains Mono',monospace"}}>
                    1 USD = {rate} CAD · 1 CAD = {(1/rate).toFixed(4)} USD
                  </div>
                </div>
                <div style={{...cardBase,padding:24,marginBottom:14}}>
                  <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:14}}>Conversion Reference</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                    {[{from:"1 lb",to:"0.453592 kg"},{from:"1 kg",to:"2.20462 lb"},{from:"1 oz",to:"0.028349 kg"},{from:"1 g",to:"0.001 kg"},{from:"$/kg × 0.453592",to:"= $/lb"},{from:"$/lb ÷ 0.453592",to:"= $/kg"}].map(({from,to})=>(
                      <div key={from} style={{background:T.divider,borderRadius:8,padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:T.text}}>{from}</span>
                        <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,fontWeight:600,color:T.accent}}>{to}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{...cardBase,padding:24}}>
                  <div style={{fontSize:11,fontWeight:700,color:T.muted,textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:14}}>Data</div>
                  <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
                    <button onClick={exportCSV} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.sub,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:13,fontWeight:500,display:"flex",alignItems:"center",gap:6}}><Download size={14}/> Export CSV</button>
                    <button onClick={()=>fileRef.current?.click()} style={{border:`1px solid ${T.border}`,background:"#fff",color:T.sub,borderRadius:8,padding:"9px 16px",cursor:"pointer",fontSize:13,fontWeight:500,display:"flex",alignItems:"center",gap:6}}><Upload size={14}/> Import CSV</button>
                    <input ref={fileRef} type="file" accept=".csv" onChange={importCSV} style={{display:"none"}}/>
                  </div>
                  <div style={{marginTop:12,fontSize:12,color:T.faint}}>{entries.length} entries · {allProds.length} products · {allStores.length-1} stores</div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </>
  );
}
