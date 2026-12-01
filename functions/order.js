export async function onRequestPost({ request, env }) {
  try {
    const payload = await request.json();
    // 生成订单号 ORD-时间戳
    const orderId = "ORD-" + Date.now();
    // 存入KV
    await env.DATA_KV.put(orderId, JSON.stringify(payload));
    return Response.json({
      success: true,
      orderId: orderId
    });
  } catch (e) {
    return Response.json({
      success: false,
      msg: e.message
    }, { status: 400 });
  }
}
