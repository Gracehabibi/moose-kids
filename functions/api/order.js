export async function onRequestPost(context) {
  const { env, request } = context;
  try {
    const data = await request.json();
    const orderId = "ORD-" + Date.now();
    await env.DATA_KV.put(orderId, JSON.stringify(data));
    return new Response(JSON.stringify({ success: true, orderId }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, msg: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
