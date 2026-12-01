let cloudData = {products:[],config:{}};
let editId = null;
let imageBase64List = [];

document.getElementById("loginBtn").onclick = async ()=>{
  const u = document.getElementById("adminUser").value.trim();
  const p = document.getElementById("adminPwd").value.trim();
  await loadCloud();
  const adminPwd = cloudData.config.adminPwd || "123456";
  if(u==="admin" && p===adminPwd){
    document.getElementById("loginBox").style.display="none";
    document.getElementById("adminPanel").style.display="block";
    fillSettingForm();
    renderAdminList();
  }else{
    alert("Wrong username or password");
  }
}

async function loadCloud(){
  const res = await fetch("/functions/api/get");
  cloudData = await res.json();
}
async function saveCloud(){
  await fetch("/functions/api/save",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(cloudData)
  })
}

function fillSettingForm(){
  document.getElementById("memberPwd").value = cloudData.config.memberPwd || "moose2026";
  document.getElementById("globalHidePrice").checked = !!cloudData.config.globalHidePrice;
}
document.getElementById("saveSettingBtn").onclick = async ()=>{
  cloudData.config.adminPwd = document.getElementById("newAdminPwd").value.trim() || cloudData.config.adminPwd || "123456";
  cloudData.config.memberPwd = document.getElementById("memberPwd").value.trim();
  cloudData.config.globalHidePrice = document.getElementById("globalHidePrice").checked;
  await saveCloud();
  alert("Settings saved");
}

document.getElementById("imgUpload").onchange = async (e)=>{
  imageBase64List=[];
  for(let f of e.target.files){
    const reader = new FileReader();
    reader.readAsDataURL(f);
    await new Promise(res=>reader.onload=()=>{imageBase64List.push(reader.result);res();});
  }
}

document.getElementById("saveBtn").onclick = async ()=>{
  const payload = {
    id: editId || Date.now().toString(),
    sku: document.getElementById("sku").value.trim(),
    nameEn: document.getElementById("nameEn").value.trim(),
    nameAr: document.getElementById("nameAr").value.trim(),
    category: document.getElementById("category").value,
    season: document.getElementById("season").value.trim(),
    fabric: document.getElementById("fabric").value.trim(),
    size: document.getElementById("size").value.trim(),
    price: document.getElementById("price").value.trim(),
    hideThisPrice: document.getElementById("hideThisPrice").checked,
    descEn: document.getElementById("descEn").value.trim(),
    descAr: document.getElementById("descAr").value.trim(),
    images: imageBase64List
  };
  if(!payload.sku || !payload.nameEn){
    alert("Fill Item No. and Name EN");
    return;
  }
  if(editId){
    const idx = cloudData.products.findIndex(x=>x.id===editId);
    cloudData.products[idx]=payload;
  }else{
    cloudData.products.push(payload);
  }
  await saveCloud();
  resetForm();
  renderAdminList();
  alert("Product saved to cloud!");
}

document.getElementById("resetBtn").onclick = resetForm;
function resetForm(){
  editId=null;
  document.getElementById("editId").value="";
  document.getElementById("sku").value="";
  document.getElementById("nameEn").value="";
  document.getElementById("nameAr").value="";
  document.getElementById("category").value="Boys";
  document.getElementById("season").value="";
  document.getElementById("fabric").value="";
  document.getElementById("size").value="";
  document.getElementById("price").value="";
  document.getElementById("hideThisPrice").checked=false;
  document.getElementById("descEn").value="";
  document.getElementById("descAr").value="";
  document.getElementById("imgUpload").value="";
  imageBase64List=[];
}

function renderAdminList(){
  const wrap = document.getElementById("productAdminList");
  wrap.innerHTML="";
  cloudData.products.forEach(item=>{
    const div = document.createElement("div");
    div.className="admin-card";
    div.innerHTML=`
      <div style="flex:1">
        <strong>${item.sku}</strong> | ${item.nameEn} [${item.category}] | Price: ${item.hideThisPrice?"HIDE":"¥"+item.price}
      </div>
      <button data-e="${item.id}">Edit</button>
      <button data-d="${item.id}">Delete</button>
    `;
    wrap.appendChild(div);
  })
  wrap.querySelectorAll("button").forEach(b=>{
    b.onclick=async ()=>{
      const eid = b.dataset.e;
      const did = b.dataset.d;
      if(eid){
        const it = cloudData.products.find(x=>x.id===eid);
        editId = it.id;
        document.getElementById("editId").value=it.id;
        document.getElementById("sku").value=it.sku;
        document.getElementById("nameEn").value=it.nameEn;
        document.getElementById("nameAr").value=it.nameAr;
        document.getElementById("category").value=it.category;
        document.getElementById("season").value=it.season;
        document.getElementById("fabric").value=it.fabric;
        document.getElementById("size").value=it.size;
        document.getElementById("price").value=it.price;
        document.getElementById("hideThisPrice").checked = !!it.hideThisPrice;
        document.getElementById("descEn").value=it.descEn;
        document.getElementById("descAr").value=it.descAr;
        imageBase64List = it.images;
      }
      if(did){
        if(!confirm("Delete this item?")) return;
        cloudData.products = cloudData.products.filter(x=>x.id!==did);
        await saveCloud();
        renderAdminList();
      }
    }
  })
}
