import { useState, useEffect } from "react";
import products from "./products.json";
import shoe1 from "./assets/shoe1.png";
import shoe2 from "./assets/shoe2.png";
import shoe3 from "./assets/shoe3.png";
import shoe4 from "./assets/shoe4.png";
import shoe5 from "./assets/shoe5.png";
import shoe6 from "./assets/shoe6.png";
import shoe7 from "./assets/shoe7.png";
import shoe8 from "./assets/shoe8.png";
import banner from "./assets/banner.png";


const IMAGES=[shoe1,shoe2,shoe3,shoe4,shoe5,shoe6,shoe7,shoe8];
const SHOES=products.map((p,i)=>({...p,img:IMAGES[i]}));
const BANNER=banner;
const rs=n=>"Rs "+Math.round(n).toLocaleString("en-PK");
const net=s=>Math.round(s.price*(1-s.off/100));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const gold="bg-gradient-to-r from-amber-300 to-yellow-500 text-purple-950 font-bold rounded-full px-5 py-2 hover:scale-105 transition focus-visible:ring-4 ring-white";
const field="w-full rounded-lg bg-white/10 border border-white/20 px-3 py-2 text-white [&>option]:text-black";

function Art({s,img,cls=""}){
 return <img src={img||s.img} alt={s.name} className={"object-contain bg-white "+cls}/>;
}

function App(){
 const [pct,setPct]=useState(0),[i,setI]=useState(0),[pause,setPause]=useState(false),[cat,setCat]=useState("All");
 const [cart,setCart]=useState([]),[extra,setExtra]=useState(0),[gift,setGift]=useState(0),[party,setParty]=useState(false);
 const [cust,setCust]=useState({name:"",phone:"",address:"",mode:"Shop pickup",fee:250,pay:"Cash"});
 const [sales,setSales]=useState([]),[bill,setBill]=useState(null),[msg,setMsg]=useState("");
 const [imgs,setImgs]=useState(()=>load("zb-imgs2",{}));
 useEffect(()=>{const t=setInterval(()=>setPct(p=>Math.min(100,p+4)),70);return()=>clearInterval(t)},[]);
 useEffect(()=>{const t=setInterval(()=>setI(x=>(x+1)%SHOES.length),3500);return()=>clearInterval(t)},[pause,i]);
 const [busy,setBusy]=useState(false);
 const api=async(url,method="GET",body)=>{
  const res=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:body&&JSON.stringify(body)});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||"Server is not responding. Check the terminal.");
  return data;
 };
 useEffect(()=>{api("/api/sales").then(setSales).catch(e=>setMsg(e.message))},[]);
 const deliver=no=>api(`/api/sales/${no}/delivered`,"PATCH").then(b=>setSales(l=>l.map(x=>x.no===no?b:x))).catch(e=>setMsg(e.message));
 useEffect(()=>save("zb-imgs2",imgs),[imgs]);
 const celebrate=()=>{setParty(true);setTimeout(()=>setParty(false),3000)};
 useEffect(()=>{if(pct===100)celebrate()},[pct===100]);
 const add=s=>{setCart(c=>[...c,{key:Date.now(),id:s.id,size:s.cat==="Kids"?30:s.cat==="Women"?38:42,qty:1}]);setMsg(s.name+" added to the bill")};
 const edit=(k,o)=>setCart(c=>c.map(l=>l.key===k?{...l,...o}:l));
 const list=cart.reduce((a,l)=>a+SHOES[l.id].price*l.qty,0);
 const sub=cart.reduce((a,l)=>a+net(SHOES[l.id])*l.qty,0);
 const disc=Math.round(sub*Math.min(50,extra+gift)/100);
 const fee=cust.mode==="Home delivery"?Math.max(0,+cust.fee||0):0;
 const total=sub-disc+fee;
 const checkout=async()=>{
  if(busy)return;
  if(!cart.length)return setMsg("Add a shoe before completing the sale.");
  setBusy(true);
  try{
   const b=await api("/api/sales","POST",{cust,lines:cart,discount:extra+gift});
   setSales(l=>[b,...l]);setBill(b);setCart([]);setGift(0);setExtra(0);setMsg("Sale completed");celebrate();
  }catch(e){setMsg(e.message)}
  setBusy(false);
 };
 const upload=(id,f)=>{if(!f)return;const r=new FileReader();r.onload=()=>setImgs(m=>({...m,[id]:r.result}));r.readAsDataURL(f)};
 const s=SHOES[i];

 if(pct<100)return <div className="h-screen flex flex-col items-center justify-center gap-6 bg-gradient-to-br from-purple-950 via-fuchsia-800 to-orange-500">
  <div style={{animation:"walk 1.2s ease-in-out infinite"}}><Art s={SHOES[2]} cls="w-48"/></div>
  <h1 className="text-4xl font-black text-center">Zubair Bata Shoes</h1>
  <div className="w-64 h-2 bg-white/20 rounded-full"><div className="h-2 rounded-full bg-amber-300" style={{width:pct+"%"}}/></div>
  <p>Polishing your shoes… {pct}%</p></div>;

 return <>
 {["L","R"].map(d=><div key={d} aria-hidden="true" className={"noprint pointer-events-none fixed inset-y-0 w-1/2 z-50 "+(d==="L"?"left-0":"right-0")} style={{background:"repeating-linear-gradient(90deg,#7f0d2b 0 30px,#b3163f 30px 55px)",animation:`open${d} 1.6s .3s ease-in-out forwards`}}/>)}
 {party&&<div className="noprint pointer-events-none fixed inset-0 z-50 overflow-hidden">{Array.from({length:60},(_,k)=><i key={k} className="absolute -top-4 w-2 h-4" style={{left:(k*37)%100+"%",background:`hsl(${k*47},90%,60%)`,animation:`fall ${1.5+(k%5)*.3}s ${(k%7)*.1}s linear forwards`}}/>)}</div>}
 <div className={bill?"noprint":""}>
  <nav className="noprint flex flex-wrap justify-between items-center gap-3 p-4">
   <b className="serif text-2xl text-amber-300">Zubair Bata Shoes</b>
   <div className="flex gap-4"><a href="#shop">Shoes</a><a href="#pos">Bill ({cart.length})</a><a href="#sales">Sales</a></div>
  </nav>

  <header className="noprint relative overflow-hidden flex flex-col items-center justify-center gap-5 px-4 py-8 text-center transition-colors duration-700" style={{minHeight:"100vh",background:["#e6c9f0","#f7c1d4","#bfe0f7","#c4e8cf","#ffd9a8","#cdd1f5","#f6c4c0","#bde5df"][i],color:"#22062f"}}>
   <h1 key={"n"+i} className="text-4xl md:text-6xl font-black" style={{animation:"pop .7s ease-out"}}>{s.name}</h1>
   <div key={i} tabIndex="0" className="group relative w-full outline-none" style={{animation:"pop .8s ease-out"}} onMouseEnter={()=>setPause(true)} onMouseLeave={()=>setPause(false)} onFocus={()=>setPause(true)} onBlur={()=>setPause(false)}>
    <div className="overflow-hidden" style={{background:["#e6c9f0","#f7c1d4","#bfe0f7","#c4e8cf","#ffd9a8","#cdd1f5","#f6c4c0","#bde5df"][i]}}>
     <Art s={s} img={imgs[i]} cls="w-full h-[68vh] !bg-transparent mix-blend-multiply transition duration-700 group-hover:scale-110 group-hover:-rotate-6 group-focus:scale-110"/>
    </div>
    <div className="absolute inset-x-0 mx-auto max-w-sm text-white bottom-4 rounded-2xl bg-purple-950/95 p-3 opacity-0 translate-y-8 pointer-events-none transition duration-500 group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:pointer-events-auto">
     <p className="serif text-3xl text-amber-300">{s.off}% OFF</p>
     <p className="mb-2"><s className="opacity-60">{rs(s.price)}</s> <b className="text-2xl">{rs(net(s))}</b></p>
     <button className={gold} onClick={()=>add(s)}>Add to bill</button>
    </div>
   </div>
   <p className="text-purple-800">Hover or tap the shoe for your surprise</p>
   <div className="flex items-center gap-4">
    <button className={gold} onClick={()=>setI((i+SHOES.length-1)%SHOES.length)}>Previous</button>
    <b>{i+1} of {SHOES.length}</b>
    <button className={gold} onClick={()=>setI((i+1)%SHOES.length)}>Next</button>
   </div>
  </header>

  <img src={BANNER} alt="Bata 12.12 sale: flat 30% off" className="noprint block mx-auto my-8 w-full max-w-sm rounded-2xl shadow-2xl hover:scale-105 transition duration-500"/>

  <section id="shop" className="noprint max-w-5xl mx-auto p-4">
   <div className="flex flex-wrap items-center gap-2 my-6"><h2 className="text-3xl mr-auto">The collection</h2>
    {["All","Men","Sports"].map(c=><button key={c} onClick={()=>setCat(c)} className={"px-4 py-1 rounded-full border border-amber-300 "+(c===cat?"bg-amber-300 text-purple-950":"")}>{c}</button>)}</div>
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{SHOES.filter(x=>cat==="All"||x.cat===cat).map(x=>
    <article key={x.id} className="group rounded-2xl overflow-hidden p-3 hover:-translate-y-2 transition" style={{background:x.bg}}>
     <div className="relative overflow-hidden"><Art s={x} img={imgs[x.id]} cls="w-full h-40 group-hover:scale-125 group-hover:-rotate-12 transition duration-500"/>
      <span className="absolute top-0 right-0 bg-white text-rose-700 font-bold rounded-full px-2">-{x.off}%</span></div>
     <h3 className="text-xl">{x.name}</h3><p className="mb-2"><b>{rs(net(x))}</b> <s className="opacity-70">{rs(x.price)}</s></p>
     <button className={gold} onClick={()=>add(x)}>Add to bill</button>
     <label className="block text-xs mt-2 underline cursor-pointer">Use my own photo<input type="file" accept="image/*" className="sr-only" onChange={e=>upload(x.id,e.target.files[0])}/></label>
    </article>)}</div>
  </section>

  <section id="pos" className="noprint max-w-5xl mx-auto p-4 grid md:grid-cols-2 gap-6 mt-8">
   <div className="bg-white/10 rounded-2xl p-5"><h2 className="text-3xl mb-4">Point of sale</h2>
    {!cart.length&&<p>The bill is empty. Add a shoe from the collection.</p>}
    {cart.map(l=><div key={l.key} className="flex items-center gap-2 mb-2"><span className="flex-1">{SHOES[l.id].name}<br/><small>{rs(net(SHOES[l.id]))}</small></span>
     <label className="text-xs">Size<input type="number" className={field+" !w-16"} value={l.size} onChange={e=>edit(l.key,{size:e.target.value})}/></label>
     <label className="text-xs">Qty<input type="number" min="1" className={field+" !w-16"} value={l.qty} onChange={e=>edit(l.key,{qty:Math.max(1,Math.floor(+e.target.value)||1)})}/></label>
     <button aria-label="Remove" onClick={()=>setCart(cart.filter(x=>x.key!==l.key))}>✕</button></div>)}
    <label className="block mt-4">Extra shop discount (%)<input type="number" min="0" max="50" className={field} value={extra} onChange={e=>setExtra(Math.max(0,Math.min(50,+e.target.value||0)))}/></label>
    <button className={gold+" mt-3 disabled:opacity-50"} disabled={gift>0||!cart.length} onClick={()=>{const g=[3,5,7,10][Math.random()*4|0];setGift(g);setMsg(`Surprise! ${g}% gift discount`);celebrate()}}>{gift?`🎁 ${gift}% gift applied`:"🎁 Open surprise gift"}</button>
   </div>
   <div className="bg-white/10 rounded-2xl p-5 space-y-2">
    {[["name","Customer name"],["phone","Phone"]].map(([k,p])=><input key={k} aria-label={p} placeholder={p} className={field} value={cust[k]} onChange={e=>setCust({...cust,[k]:e.target.value})}/>)}
    {[["mode",["Shop pickup","Home delivery"]],["pay",["Cash","Card","Easypaisa","JazzCash"]]].map(([k,o])=><select key={k} aria-label={k} className={field} value={cust[k]} onChange={e=>setCust({...cust,[k]:e.target.value})}>{o.map(v=><option key={v}>{v}</option>)}</select>)}
    {cust.mode==="Home delivery"&&<><textarea placeholder="Delivery address" className={field} value={cust.address} onChange={e=>setCust({...cust,address:e.target.value})}/><label className="block">Delivery charge (Rs)<input type="number" className={field} value={cust.fee} onChange={e=>setCust({...cust,fee:e.target.value})}/></label></>}
    <p>Subtotal {rs(sub)}<br/>Extra discount −{rs(disc)}<br/>Delivery {rs(fee)}</p>
    <p className="serif text-3xl text-amber-300">Total {rs(total)}</p>
    <button className={gold+" w-full"} onClick={checkout}>Complete sale</button>
    <p role="status" className="text-amber-200">{msg}</p>
   </div>
  </section>

  <section id="sales" className={(bill?"noprint ":"sheet ")+"max-w-5xl mx-auto p-4 mt-8"}>
   <h2 className="text-3xl">Sales report</h2>
   <button className={gold+" noprint my-2"} onClick={()=>window.print()}>Print sales report</button>
   <p className="mb-3">{sales.length} sales, total {rs(sales.reduce((a,b)=>a+b.total,0))}, discounts given {rs(sales.reduce((a,b)=>a+b.saved,0))}</p>
   {!sales.length&&<p>No sales yet. Completed sales appear here.</p>}
   <div className="overflow-x-auto"><table className="w-full text-sm text-left"><tbody>{sales.map(b=><tr key={b.no} className="border-b border-white/20">
    <td className="py-2"><button className="underline" onClick={()=>setBill(b)}>{b.no}</button></td><td>{b.date}</td><td>{b.cust.name||"Walk-in"}</td><td>{rs(b.total)}</td>
    <td>{b.status==="Pending"?<button className="noprint underline" onClick={()=>deliver(b.no)}>Pending: mark delivered</button>:b.status}</td></tr>)}</tbody></table></div>
  </section>
 </div>

 {bill&&<div className="sheet fixed inset-0 z-40 bg-black/80 overflow-auto p-4">
  <div className="bg-white text-black max-w-sm mx-auto p-6 text-sm">
   <h2 className="text-2xl text-center">Zubair Bata Shoes</h2>
   <p className="text-center mb-3">Receipt {bill.no}<br/>{bill.date}</p>
   <p>{bill.cust.name||"Walk-in customer"} {bill.cust.phone}<br/>{bill.cust.mode}, paid by {bill.cust.pay}<br/>{bill.fee||bill.cust.mode==="Home delivery"?bill.cust.address:""}</p>
   <hr className="my-2"/>{bill.lines.map(l=><p key={l.key} className="flex justify-between"><span>{l.name} (size {l.size}) × {l.qty}</span><span>{rs(l.unit*l.qty)}</span></p>)}<hr className="my-2"/>
   <p className="text-right">Subtotal {rs(bill.sub)}<br/>Extra discount −{rs(bill.disc)}<br/>Delivery {rs(bill.fee)}<br/><b className="text-xl">Total {rs(bill.total)}</b><br/>You saved {rs(bill.saved)}</p>
   <p className="text-center mt-3">Thank you for shopping with us!</p>
   <button className={gold+" noprint w-full mt-4"} onClick={()=>window.print()}>Print receipt</button>
   <button className={gold+" noprint w-full mt-4"} onClick={()=>setBill(null)}>Close receipt</button>
  </div></div>}
 </>;
}
export default App;
