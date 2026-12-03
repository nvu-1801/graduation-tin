# Nguồn và provenance

## Nguồn yêu cầu

[Hội thoại chia sẻ](https://chatgpt.com/share/6b111ec2-70f0-83ec-8807-4f0ba8f05137?ogimg=plain), đọc 03/12/2026 qua browser.
Dữ kiện chốt và UI từ hội thoại; timeline năm mẫu không là tiểu sử thật, hình tham khảo không phải mockup app đã hoàn thành.

## Repo bổ sung đã kiểm tra

- [ui-motion-skills](https://github.com/nvu-1801/ui-motion-skills/tree/48377973bd111a14f1fd5542bfecea1cf48ba5d1), main @ **48377973bd111a14f1fd5542bfecea1cf48ba5d1**.
- [graduation mẫu](https://github.com/nvu-1801/phan-nguyen-vu-graduation-2026/tree/7bc08bd648762836cd77da92b314cc456c1df35f), main @ **7bc08bd648762836cd77da92b314cc456c1df35f**.

Clone đọc source vào temp; đã xem package.json/component/API/manifest. Chưa chạy app/tests nguồn.
Ba skill UI/design/scroll/3D (ui-design, scroll-storytelling, web-3d-scenes) đóng kèm với hash.
Không copy app source/ảnh/QR/dữ liệu cá nhân của Vũ vào project Tín.
README hiện tại mẫu nói wish public ngay theo consent; AGENTS cũ nói duyệt trước. Tín giữ pending+approve theo master prompt.
Next.js được chọn sau repo bổ sung để giảm porting; không coi Vite trong đề xuất cũ là ràng buộc người dùng.

## Tài liệu chính thức đã tra cứu

- [Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp): scope và read-only.
- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).
- [Supabase migrations](https://supabase.com/docs/guides/deployment/database-migrations).
- [Supabase SSR clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client).
- [Next.js installation](https://nextjs.org/docs/app/getting-started/installation).
- [create-next-app CLI](https://nextjs.org/docs/app/api-reference/cli/create-next-app).
- [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs).
- [Vercel Functions](https://vercel.com/docs/functions/quickstart).

Kiểm tra lại SDK/CLI versions và giới hạn tài khoản khi build. Không cam kết free tier/region/backup.
Rate limit, maxCompanions=5, private/public message tách riêng và lịch 5–8 ngày là đề xuất của toolkit.
