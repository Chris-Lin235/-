# AI Customer CRM MVP

手机端 MVP 已包含商户登录、客户创建、客户图片上传和客户列表。当前版本不包含 AI 自动回复。

## 运行方式

1. 在 Supabase 控制台创建项目。
2. 在 SQL Editor 执行 `backend/supabase/schema.sql`。
3. 在 Supabase Auth 中开启 Email 登录；如需手机号登录，配置 Phone Provider 和短信服务。
4. 复制 `mobile-app/.env.example` 为 `mobile-app/.env`，填入 Supabase URL 和 anon key。
5. 安装并运行手机端：

```bash
cd mobile-app
npm install
npm run start
```

使用 Expo Go 扫码，或运行 `npm run ios` / `npm run android` 打开模拟器。

## Backend API

后端接口位于 `backend/`，运行方式和接口说明见 `backend/README.md`。
