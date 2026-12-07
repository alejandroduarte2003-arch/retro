(()=>{
const CACHE_KEY="rtro_site_content_cache_v2";
const apply=values=>{
 if(!values||typeof values!=="object")return;
 window.RTRO_SITE_CONTENT=values;
 document.querySelectorAll("[data-site-text]").forEach(el=>{const v=values[el.dataset.siteText];if(v!==undefined&&v!==null&&v!==""&&el.textContent!==String(v))el.textContent=v});
 document.querySelectorAll("[data-site-whatsapp]").forEach(el=>{
  const link=String(values.contact_whatsapp_link||"").trim();
  const phone=String(values.contact_whatsapp_phone||"").replace(/\D/g,"");
  let target="";
  if(link)target=/^https?:\/\//i.test(link)?link:"https://"+link;
  else if(phone.length>=8)target="https://wa.me/"+phone;
  if(target){el.href=target;el.hidden=false}else{el.hidden=true;el.removeAttribute("href")}
 });
 document.querySelectorAll("[data-site-email]").forEach(el=>{
  const email=String(values.contact_email||"").trim();
  if(email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){el.href="mailto:"+email;el.hidden=false}else{el.hidden=true;el.removeAttribute("href")}
 });
 document.querySelectorAll("[data-site-instagram]").forEach(el=>{
  const raw=String(values.contact_instagram_link||"").trim();
  let target="";
  try{const url=new URL(raw);if(url.protocol==="https:"&&/(^|\.)instagram\.com$/i.test(url.hostname))target=url.href}catch{}
  if(target){el.href=target;el.hidden=false}else{el.hidden=true;el.removeAttribute("href")}
 });
 document.querySelectorAll("[data-site-image]").forEach(el=>{
  const url=values[el.dataset.siteImage];if(!url||el.dataset.appliedSiteImage===url)return;
  el.dataset.appliedSiteImage=url;
  el.onload=()=>{el.style.display="block";el.classList.add("site-image-loaded");el.closest(".banner")?.classList.remove("sinimg");if(el.closest(".resena"))el.closest(".resena").style.display="block"};
  el.onerror=()=>{el.style.display="none";el.closest(".banner")?.classList.add("sinimg");if(el.closest(".resena"))el.closest(".resena").style.display="none";console.warn("No se pudo cargar la imagen:",el.dataset.siteImage)};
  el.src=url;
  if(el.complete&&el.naturalWidth>0){el.style.display="block";el.classList.add("site-image-loaded");if(el.closest(".resena"))el.closest(".resena").style.display="block"}
  const parent=el.closest(".hero-visual,.symbol");if(parent)parent.classList.add("has-site-photo");
 });
};
const run=async()=>{
 let cached=null;
 try{cached=JSON.parse(localStorage.getItem(CACHE_KEY)||"null")}catch{}
 if(cached)apply(cached);
 try{
  if(!window.supabase||!window.RTRO_SUPABASE_URL||!window.RTRO_SUPABASE_KEY)return;
  const db=window.supabase.createClient(RTRO_SUPABASE_URL,RTRO_SUPABASE_KEY);
  const {data,error}=await db.from("rtro_site_content").select("content_key,content_value");
  if(error||!data)return;
  const values=Object.fromEntries(data.map(x=>[x.content_key,x.content_value]));
  apply(values);
  try{localStorage.setItem(CACHE_KEY,JSON.stringify(values))}catch{}
 }catch(e){console.warn("No se pudo actualizar el contenido editable de R-TRO",e)}
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run,{once:true});else run();
})();
