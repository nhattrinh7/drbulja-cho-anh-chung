# DrBulja Chatbot — Typecheck Hotfix v12.1

## Lỗi

`astro check` báo 6 lỗi trong `src/site/shell/ChatbotWidget.astro`.

Nguyên nhân là type declarations của Cloudflare Workers có global `Element.append(...)` dành cho HTMLRewriter, xung đột với DOM `Element.append(...)` của browser. Ngoài ra việc đọc `panel.hidden` bị suy luận thành kiểu không thuần `boolean` trong context type hiện tại.

## Sửa

- Thay DOM `.append(...)` bằng `.appendChild(...)`.
- Không dùng `.hidden` để toggle/read state.
- Dùng `setAttribute/removeAttribute/hasAttribute("hidden")`.
- Gộp ký hiệu `↗` trực tiếp vào `link.textContent`.

Không thay đổi retrieval, D1/FTS5, OpenAI API logic hoặc styling chatbot.
