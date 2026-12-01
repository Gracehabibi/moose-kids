export async function onRequest(context) {
  const { request, env } = context;
  const body = await request.json();
  await env.MOOSE_CATALOG.put("catalogData", JSON.stringify(body));
  return new Response(JSON.stringify({ok:true}), {headers:{"content-type":"application/json"}});
}
