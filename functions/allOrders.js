export async function onRequestGet({ env }) {
  try {
    const { keys } = await env.DATA_KV.list();
    const result = [];
    for (const item of keys) {
      const str = await env.DATA_KV.get(item.name);
      result.push({
        orderId: item.name,
        info: JSON.parse(str)
      });
    }
    return Response.json(result);
  } catch (e) {
    return Response.json({ success: false, msg: e.message }, { status: 500 });
  }
}
