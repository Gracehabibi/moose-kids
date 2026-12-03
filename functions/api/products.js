export async function onRequest(context) {
  const { request, env } = context
  const kv = env.PRODUCT_STORE
  const url = new URL(request.url)

  // 后台密码
  const ADMIN_PASS = "123456"

  if (url.pathname === "/api/getGoods") {
    const raw = await kv.get("goods")
    return new Response(raw || "[]", {headers: {"Content-Type":"application/json"}})
  }

  if (url.pathname === "/api/saveGoods") {
    const body = await request.json()
    if(body.pass !== ADMIN_PASS) return new Response(JSON.stringify({ok:false,msg:"密码错误"}),{status:403})
    await kv.put("goods", JSON.stringify(body.list))
    return new Response(JSON.stringify({ok:true}),{headers: {"Content-Type":"application/json"}})
  }

  return new Response("api ok")
}
