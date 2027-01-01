/*
 BASKET V1
 Configure Supabase below for secure sign-in.
 Product search requires your own authorised catalogue API endpoint.
 Never put a private API key in this file.
*/
const CONFIG = {
  supabaseUrl: "YOUR_SUPABASE_PROJECT_URL",
  supabaseAnonKey: "YOUR_SUPABASE_ANON_KEY",
  catalogueEndpoint: "" // e.g. https://your-secure-backend.example.com/api/coles-search
};
const $ = id => document.getElementById(id);
let supabaseClient = null;
let basket = [];
let saved = JSON.parse(localStorage.getItem("basket_saved_lists") || "[]");

function show(id){["loginView","mainView"].forEach(x=>$(x).classList.toggle("hidden",x!==id));}
function money(n){return typeof n==="number"&&Number.isFinite(n)?"$"+n.toFixed(2):"Price unavailable";}
function persistBasket(){localStorage.setItem("basket_current",JSON.stringify(basket));renderBasket();}
function renderBasket(){
  const count=basket.reduce((a,p)=>a+p.qty,0);
  $("basketCount").textContent=`${count} item${count===1?"":"s"}`;
  $("tabCount").textContent=count;
  const known=basket.every(p=>typeof p.price==="number");
  const total=basket.reduce((a,p)=>a+(p.price||0)*p.qty,0);
  $("basketTotal").textContent= basket.length?(known?money(total):"Some prices unavailable"):"Your basket is empty";
  $("basketTotal2").textContent=basket.length?(known?money(total):"Unavailable"):"$0.00";
  $("basketItems").innerHTML=basket.length?basket.map((p,i)=>`<div class="basket-row"><div><strong>${esc(p.name)}</strong><div class="product-meta">${esc(p.brand||"")}${p.size?" · "+esc(p.size):""} · ${money(p.price)}</div></div><div class="qty"><button data-minus="${i}">−</button><b>${p.qty}</b><button data-plus="${i}">+</button></div></div>`).join(""):'<div class="empty">Your basket is empty. Find a product to get started.</div>';
  document.querySelectorAll("[data-minus]").forEach(b=>b.onclick=()=>{let i=+b.dataset.minus;basket[i].qty--;if(!basket[i].qty)basket.splice(i,1);persistBasket();});
  document.querySelectorAll("[data-plus]").forEach(b=>b.onclick=()=>{basket[+b.dataset.plus].qty++;persistBasket();});
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderSaved(){
  $("savedLists").innerHTML=saved.length?saved.map((list,i)=>`<div class="saved"><strong>${esc(list.name)}</strong><small>${esc(list.date)} · ${list.items.reduce((a,p)=>a+p.qty,0)} items</small><button data-load="${i}">Load this list</button></div>`).join(""):'<div class="empty">No saved lists yet.</div>';
  document.querySelectorAll("[data-load]").forEach(b=>b.onclick=()=>{basket=saved[+b.dataset.load].items.map(p=>({...p}));persistBasket();activate("basketPanel");});
}
function activate(panel){
  document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("hidden",p.id!==panel));
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===panel));
}
async function searchProducts(q){
  $("results").innerHTML="";
  if(!CONFIG.catalogueEndpoint){
    $("catalogueStatus").textContent="No live catalogue is connected yet. To show real Coles products, prices and images, connect an authorised product catalogue through a secure backend. This app will not invent product results.";
    return;
  }
  $("catalogueStatus").textContent="Searching catalogue…";
  try{
    const r=await fetch(CONFIG.catalogueEndpoint+"?q="+encodeURIComponent(q),{headers:{Accept:"application/json"}});
    if(!r.ok)throw new Error("Catalogue request failed ("+r.status+")");
    const data=await r.json();
    const products=Array.isArray(data)?data:(data.products||[]);
    if(!products.length){$("catalogueStatus").textContent="No matching products were returned.";return;}
    $("catalogueStatus").textContent=`${products.length} catalogue result(s). Confirm current availability and prices at Coles checkout.`;
    $("results").innerHTML=products.map((p,i)=>`<article class="product"><img src="${esc(p.imageUrl||"logo.svg")}" alt=""><div class="product-info"><div class="product-name">${esc(p.name||p.title||"Unnamed product")}</div><div class="product-meta">${esc(p.brand||"")}${p.size?" · "+esc(p.size):""}</div><div class="product-price">${money(typeof p.price==="number"?p.price:null)}</div></div><button class="add" data-add="${i}">Add</button></article>`).join("");
    document.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{const p=products[+b.dataset.add];const item={id:p.id||p.productId||p.name,name:p.name||p.title||"Product",brand:p.brand||"",size:p.size||"",price:typeof p.price==="number"?p.price:null,imageUrl:p.imageUrl||"",qty:1};const found=basket.find(x=>x.id===item.id);if(found)found.qty++;else basket.push(item);persistBasket();b.textContent="Added";setTimeout(()=>b.textContent="Add",900);});
  }catch(e){$("catalogueStatus").textContent="Could not reach the catalogue: "+e.message;}
}
function init(){
  setTimeout(()=>{$("splash").style.opacity="0";setTimeout(()=>$("splash").remove(),350);$("app").classList.remove("hidden");},2000);
  basket=JSON.parse(localStorage.getItem("basket_current")||"[]");renderBasket();renderSaved();
  document.querySelectorAll(".tab").forEach(t=>t.onclick=()=>activate(t.dataset.tab));
  $("searchForm").onsubmit=e=>{e.preventDefault();let q=$("searchInput").value.trim();if(q)searchProducts(q);};
  $("clearBasket").onclick=()=>{if(confirm("Clear your basket?")){basket=[];persistBasket();}};
  $("saveList").onclick=()=>{if(!basket.length){alert("Add some products first.");return;}saved.unshift({name:"Monthly shop",date:new Date().toLocaleDateString(),items:basket.map(p=>({...p}))});localStorage.setItem("basket_saved_lists",JSON.stringify(saved));renderSaved();alert("Shopping list saved on this device.");};
  $("colesCheckout").onclick=()=>window.open("https://www.coles.com.au/","_blank","noopener");
  $("loginForm").onsubmit=async e=>{e.preventDefault();$("authMessage").textContent="";if(!supabaseClient){$("authMessage").textContent="Authentication is not configured yet. Follow SETUP.md to connect Supabase.";return;}const {error}=await supabaseClient.auth.signInWithPassword({email:$("email").value,password:$("password").value});$("authMessage").textContent=error?error.message:"";if(!error)show("mainView");};
  $("signOut").onclick=async()=>{if(supabaseClient)await supabaseClient.auth.signOut();show("loginView");};
  const configured=CONFIG.supabaseUrl.startsWith("https://")&&!CONFIG.supabaseAnonKey.startsWith("YOUR_");
  if(configured&&window.supabase){supabaseClient=window.supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseAnonKey);supabaseClient.auth.getSession().then(({data})=>show(data.session?"mainView":"loginView"));supabaseClient.auth.onAuthStateChange((_event,session)=>show(session?"mainView":"loginView"));}
  else show("mainView"); // local preview only; setup guide explains how to enable real auth
}
init();
