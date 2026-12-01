export async function onRequest({ env }) {
  await env.DATA_KV.put("testkey", "hello moose kids");
  const val = await env.DATA_KV.get("testkey");
  return Response.json({
    msg: "KV读写成功",
    value: val
  });
}
