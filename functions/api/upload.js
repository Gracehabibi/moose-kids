// 图片上传到 R2（绑定变量名 R2）
// POST /api/upload  form-data: file=<图片>
// 返回 { success:true, url:"/images/<key>" }

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

export async function onRequestPost(context) {
  const { env, request } = context;

  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!file) return json({ success: false, msg: "No file" }, 400);
    if (!ALLOWED.includes(file.type)) return json({ success: false, msg: "Unsupported image type" }, 400);
    if (file.size > MAX_BYTES) return json({ success: false, msg: "Image too large (max 5MB)" }, 400);

    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const key = `pics/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext || "jpg"}`;

    await env.R2.put(key, file.stream(), {
      httpMetadata: { contentType: file.type }
    });

    return json({ success: true, url: `/images/${key}` });
  } catch (e) {
    return json({ success: false, msg: e.message }, 500);
  }
}
//（注：内容由AI生成）
