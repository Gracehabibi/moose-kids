// 商品元数据接口：存 KV（DATA_KV，key = products）
// GET    /api/products   商品列表
// POST   /api/products   新增  body: 商品对象
// PUT    /api/products   修改  body: { id, ...商品 }
// DELETE /api/products   删除  body: { id }

const KV_KEY = "products";

async function readProducts(env) {
  const raw = await env.DATA_KV.get(KV_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

async function writeProducts(env, list) {
  await env.DATA_KV.put(KV_KEY, JSON.stringify(list));
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function onRequest(context) {
  const { env, request } = context;
  const method = request.method;

  try {
    const list = await readProducts(env);

    if (method === "GET") {
      return json(list);
    }

    if (method === "POST") {
      const item = await request.json();
      const maxId = list.length ? Math.max(...list.map(p => Number(p.id) || 0)) : 0;
      const product = {
        id: maxId + 1,
        nameEn: item.nameEn || "",
        nameAr: item.nameAr || "",
        cat: item.cat || "boys",
        price: Number(item.price) || 0,
        tag: item.tag || "",
        special: !!item.special,
        img: item.img || "",
        imgs: Array.isArray(item.imgs) && item.imgs.length ? item.imgs : (item.img ? [item.img] : [])
      };
      list.push(product);
      await writeProducts(env, list);
      return json({ success: true, product });
    }

    if (method === "PUT") {
      const item = await request.json();
      const idx = list.findIndex(p => Number(p.id) === Number(item.id));
      if (idx === -1) return json({ success: false, msg: "Product not found" }, 404);
      list[idx] = { ...list[idx], ...item, id: Number(item.id) };
      await writeProducts(env, list);
      return json({ success: true, product: list[idx] });
    }

    if (method === "DELETE") {
      const body = await request.json().catch(() => ({}));
      const filtered = list.filter(p => Number(p.id) !== Number(body.id));
      await writeProducts(env, filtered);
      return json({ success: true });
    }

    return json({ success: false, msg: "Method not allowed" }, 405);
  } catch (e) {
    return json({ success: false, msg: e.message }, 500);
  }
}
//（注：内容由AI生成）
