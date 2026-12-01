const CONTACT_WECHAT = "13326465000";
let lang = "en";
let allProducts = [];
let siteConfig = {};
let cart = JSON.parse(localStorage.getItem("mooseCart") || "[]");
let memberUnlocked = localStorage.getItem("mooseMemberUnlock") === "1";
let currentFilter = "all";
let activeItem = null;

document.getElementById("btnEn").onclick = ()=>{lang="en";document.documentElement.dir="ltr";renderGrid();};
document.getElementById("btnAr").onclick = ()=>{lang="ar";document.documentElement.dir="rtl";renderGrid();};

document.querySelectorAll(".main-nav a").forEach(a=>{
  a.onclick=(e)=>{
    e.preventDefault();
    currentFilter = a.dataset.filter;
    renderGrid();
  }
});

async function loadData(){
  const res = await fetch("/functions/api/get");
  const json = await res.json();
  allProducts = json.products || [];
  siteConfig = json.config || {};
  renderGrid();
  renderCartBadge();
}

function renderGrid(){
  const grid = document.getElementById("productGrid");
  let list = currentFilter==="all" ? allProducts : allProducts.filter(p=>p.category===currentFilter);
  grid.innerHTML = "";
  list.forEach(item=>{
    const div = document.createElement("div");
    div.className="card";
    div.innerHTML = `
      ${item.category==="Special Offer" ? '<span class="badge">Special Offer</span>' : ""}
      <img src="${item.images[0]}" alt="">
      <div class="card-body">
        <h4>${lang==="en"?item.nameEn:item.nameAr}</h4>
        <p>Item: ${item.sku}</p>
      </div>
    `;
    div.onclick = ()=>openModal(item);
    grid.appendChild(div);
  })
}

function showPrice(item){
  if(siteConfig.globalHidePrice) return false;
  if(item.hideThisPrice) return false;
  return memberUnlocked;
}

function openModal(item){
  activeItem = item;
  const gallery = document.getElementById("modalGallery");
  gallery.innerHTML = "";
  item.images.forEach(img=>{
    const i = document.createElement("img");
    i.src=img;
    gallery.appendChild(i);
  })
  document.getElementById("modalTitle").innerText = lang==="en"?item.nameEn:item.nameAr;
  document.getElementById("modalSku").innerText = item.sku;
  document.getElementById("modalCat").innerText = item.category;
  document.getElementById("modalSeason").innerText = item.season;
  document.getElementById("modalFabric").innerText = item.fabric;
  document.getElementById("modalSize").innerText = item.size;
  document.getElementById("modalPrice").innerText = showPrice(item) ? `Price: ¥${item.price}` : "Price: Members only";
  document.getElementById("modalDesc").innerText = lang==="en"?item.descEn:item.descAr;
  document.getElementById("modal").style.display="block";
}
document.querySelector(".close").onclick = ()=>document.getElementById("modal").style.display="none";

document.getElementById("copyLinkBtn").onclick = async ()=>{
  const url = `${location.origin}${location.pathname}?id=${activeItem.id}`;
  await navigator.clipboard.writeText(url);
  alert("Link copied!");
}

document.getElementById("addCartBtn").onclick = ()=>{
  const exist = cart.find(x=>x.id===activeItem.id);
  if(exist) exist.qty +=1;
  else cart.push({...activeItem, qty:1});
  saveCart();
  renderCartBadge();
  alert("Added to list");
}

function saveCart(){
  localStorage.setItem("mooseCart", JSON.stringify(cart));
}
function renderCartBadge(){
  const total = cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById("cartBadge").innerText = total;
}

// 购物车弹窗
document.getElementById("cartBtn").onclick = ()=>{
  renderCartList();
  document.getElementById("cartModal").style.display="block";
}
document.querySelector(".close-cart").onclick = ()=>document.getElementById("cartModal").style.display="none";

function renderCartList(){
  const wrap = document.getElementById("cartList");
  wrap.innerHTML="";
  cart.forEach((it,idx)=>{
    const div = document.createElement("div");
    div.className="cart-item";
    div.innerHTML=`
      <div>${it.sku} ${lang==="en"?it.nameEn:it.nameAr}</div>
      <div class="cart-qty">
        <button data-idx="${idx}" op="-">-</button>
        <span>${it.qty}</span>
        <button data-idx="${idx}" op="+">+</button>
        <button data-idx="${idx}" op="del">X</button>
      </div>
    `;
    wrap.appendChild(div);
  })
  wrap.querySelectorAll("button").forEach(b=>{
    b.onclick=()=>{
      const i = Number(b.dataset.idx);
      const op = b.dataset.op;
      if(op==="+") cart[i].qty++;
      if(op==="-") cart[i].qty = Math.max(1,cart[i].qty-1);
      if(op==="del") cart.splice(i,1);
      saveCart(); renderCartBadge(); renderCartList();
    }
  })
}

document.getElementById("copyOrderBtn").onclick = async ()=>{
  let text = "MOOSE Kids Order List:\n";
  cart.forEach(it=>{
    text += `Item:${it.sku} | ${it.nameEn} | Qty:${it.qty}\n`;
  })
  text += `\nContact me on WeChat: ${CONTACT_WECHAT}`;
  await navigator.clipboard.writeText(text);
  alert("Order copied, send to WeChat!");
}
document.getElementById("clearCartBtn").onclick = ()=>{
  cart=[]; saveCart(); renderCartBadge(); renderCartList();
}

// 会员解锁弹窗
document.getElementById("memberBtn").onclick = ()=>document.getElementById("memberModal").style.display="block";
document.querySelector(".close-member").onclick = ()=>document.getElementById("memberModal").style.display="none";
document.getElementById("memberSubmit").onclick = ()=>{
  const inputPwd = document.getElementById("memberPwdInput").value.trim();
  if(inputPwd === siteConfig.memberPwd){
    memberUnlocked=true;
    localStorage.setItem("mooseMemberUnlock","1");
    document.getElementById("memberModal").style.display="none";
    alert("Price unlocked!");
    renderGrid();
  }else{
    alert("Wrong password");
  }
}

// 打开单品链接
const params = new URLSearchParams(location.search);
const pid = params.get("id");
loadData().then(()=>{
  if(pid){
    const found = allProducts.find(x=>x.id===pid);
    if(found) openModal(found);
  }
});
