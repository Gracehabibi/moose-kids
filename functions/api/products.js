export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const method = request.method;
  const kv = env.PRODUCT_STORE;
  const KEY = "moose_product_list";

  if (method === "GET") {
    // 读取全部商品
    let raw = await kv.get(KEY);
    let list = raw ? JSON.parse(raw) : [];
    return new Response(JSON.stringify(list), {
      headers: {"Content-Type":"application/json"}
    })
  }

  if (method === "POST") {
    // 保存商品数组到KV
    const body = await request.json();
    await kv.put(KEY, JSON.stringify(body));
    return new Response(JSON.stringify({ok:true}), {
      headers: {"Content-Type":"application/json"}
    })
  }

  return new Response("Not Found", {status:404});
}
