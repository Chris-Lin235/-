# Backend API

Node.js + TypeScript + Express backend for the AI Customer CRM mobile app. It uses Supabase Auth, Postgres RLS, and Storage. AI auto-reply is intentionally not included.

## Setup

1. Create a Supabase project.
2. Run `backend/supabase/schema.sql` in the Supabase SQL Editor.
3. Enable Email login in Supabase Auth. For phone login, also configure the Phone provider and SMS settings.
4. Copy the environment template and fill in the `SUPABASE_URL` and `SUPABASE_ANON_KEY` values from your Supabase project:

```bash
cd backend
cp .env.example .env
```

5. Install dependencies and start the API:

```bash
npm install
npm run dev
```

The API listens on port `4000` by default. You can optionally set `PORT` in `.env` if you need a different port.

## Authentication

Protected endpoints require the token returned by login:

```http
Authorization: Bearer <token>
```

## Endpoints

### POST /api/auth/login

Login with an email or phone number. The backend treats values containing `@` as email; otherwise it sends the value to Supabase as a phone number.

```json
{
  "account": "merchant@example.com",
  "password": "password"
}
```

Response includes `token`, `refresh_token`, `expires_at`, and `user`.

### POST /api/customers

Create a customer.

```json
{
  "name": "张三",
  "phone": "13800000000",
  "wechat": "zhangsan",
  "source": "小红书",
  "status": "潜在成交",
  "product_interest": "私域运营套餐",
  "remark": "周五回访"
}
```

### GET /api/customers

List customers with pagination and optional status filter.

```http
GET /api/customers?page=1&page_size=20&status=潜在成交
```

### GET /api/customers/:id

Get one customer by id.

### PUT /api/customers/:id

Update customer fields. Supports the same JSON fields as customer creation.

### POST /api/customers/:id/images

Upload a customer image using multipart form data.

Fields:
- `image`: file field
- `type`: `chat_screenshot` or `profile`

```bash
curl -X POST "http://localhost:4000/api/customers/<id>/images" \
  -H "Authorization: Bearer <token>" \
  -F "type=chat_screenshot" \
  -F "image=@./screenshot.jpg"
```

### GET /api/customers/:id/images

Get customer images.
