export async function onRequestGet(context) {
  const { env } = context;
  try {
    const { keys } = await env.DATA_KV.list();
    const result = [];
    for (const item of keys) {
      const str = await env.DATA_KV.get(item.name);
      if (str) {
        result.push({
          orderId: item.name,
          info: JSON.parse(str)
        });
      }
    }
    return new Response(JSON.stringify(result), {
      headers: {
        "Content-Type": "application/json"
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ success: false, msg: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
