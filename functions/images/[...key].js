// 从 R2 读取图片：GET /images/pics/xxx.jpg
export async function onRequestGet(context) {
  const { env, params } = context;
  const key = Array.isArray(params.key) ? params.key.join("/") : params.key;

  const obj = await env.R2.get(key);
  if (!obj) return new Response("Not found", { status: 404 });

  return new Response(obj.body, {
    headers: {
      "Content-Type": obj.httpMetadata?.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=31536000"
    }
  });
}
//（注：内容由AI生成）
