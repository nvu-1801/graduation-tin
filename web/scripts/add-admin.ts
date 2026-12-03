import { createClient } from "@supabase/supabase-js";

async function main() {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    // Không có file local; dùng biến môi trường đã export.
  }
  try {
    process.loadEnvFile?.(".env");
  } catch {
    // Bỏ qua.
  }

  const email = process.argv[2]?.trim();
  if (!email) {
    console.error("Cách dùng: npm run admin:add -- email@example.com");
    process.exit(1);
  }

  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error(
      "Thiếu SUPABASE_URL hoặc SUPABASE_SECRET_KEY trong web/.env.local.",
    );
    process.exit(1);
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.rpc("grant_admin", {
    p_email: email.toLowerCase(),
  });

  if (error) {
    if (error.message.includes("USER_NOT_FOUND")) {
      console.error(
        `Không tìm thấy user "${email}" trong Authentication. Hãy tạo user trước.`,
      );
    } else if (error.message.includes("EMAIL_REQUIRED")) {
      console.error("Email không hợp lệ.");
    } else if (
      error.code === "PGRST202" ||
      error.message.toLowerCase().includes("could not find the function")
    ) {
      console.error(
        "Chưa có function grant_admin. Hãy chạy migration 20261203082400_security.sql trước.",
      );
    } else {
      console.error(`Không cấp được quyền admin: ${error.message}`);
    }
    process.exit(1);
  }

  console.log(`Đã cấp quyền admin cho ${email} (UUID ${data}).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
