# QuickKart – Grocery Ordering Website

A simple React grocery-ordering website with AWS Lambda, DynamoDB and S3.

## Important
This is a starter project. It is not live until you create the AWS resources, deploy the Lambda/API, configure the environment variables, and deploy the frontend. Do not submit a localhost link.

## 1. Frontend setup
1. Install Node.js LTS and Git.
2. Open the `frontend` folder in VS Code terminal.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your deployed API Gateway URL in `VITE_API_URL`.
6. Run `npm run dev` to test locally.
7. Run `npm run build` before deploying.

## 2. AWS resources
Use the same AWS region for all resources.

### DynamoDB
Create a table named `QuickKart` with:
- Partition key: `pk` (String)
- Sort key: `sk` (String)
- On-demand capacity

The app stores user, product and order records in this one table.

### S3
Create a bucket, for example `quickkart-idproof-YOURUNIQUEID`.
- Keep Block Public Access ON.
- Enable CORS for your deployed frontend origin and localhost during testing. Allow PUT and GET, and headers `*`.
- Use a bucket policy/IAM permissions for the Lambda role; do not make the bucket public.

Example S3 CORS configuration (replace the origin):
```json
[{"AllowedHeaders":["*"],"AllowedMethods":["PUT","GET"],"AllowedOrigins":["http://localhost:5173","https://YOUR-SITE.vercel.app"],"ExposeHeaders":["ETag"],"MaxAgeSeconds":3000}]
```

### Lambda
1. Create a Lambda function using Node.js 20.x.
2. Upload the contents of the `backend` folder as a ZIP (including `node_modules`). To prepare it locally: open `backend`, run `npm install`, select the files inside that folder and zip them; do not zip the parent folder.
3. Set handler to `index.handler`.
4. Set environment variables:
   - `TABLE_NAME` = `QuickKart`
   - `BUCKET_NAME` = your S3 bucket name
   - `JWT_SECRET` = a long random secret (keep private)
   - `ALLOWED_ORIGIN` = your Vercel URL, e.g. `https://your-site.vercel.app`
5. Give the Lambda execution role permissions for DynamoDB read/write on your table and S3 `PutObject` on your bucket. For a student test, use least privilege where possible; never put AWS keys in React.
6. Set Lambda timeout to 15 seconds.

### API Gateway
1. Create an HTTP API.
2. Add a route `ANY /{proxy+}` and integrate it with the Lambda.
3. Add a `$default` or `ANY /` route too, both pointing to the same Lambda.
4. Deploy a stage named `prod` (or use `$default`).
5. Copy the Invoke URL and paste it into `frontend/.env` as `VITE_API_URL`.
6. Test `GET /products` only after login; protected routes require a token.

## 3. Create staff accounts
Normal sign-up creates customer accounts only. This prevents a visitor from making themselves an admin.

For a demo, register three accounts through the website, then in DynamoDB edit each user's item (partition key `USER#their-email`, sort key `PROFILE`) and change `role` to one of:
- `admin` – can manage products
- `store` – can manage products, accept orders and move order status
- `rider` – can mark assigned orders Delivered

The rider must be registered first. Assign rider by entering their registered email in the store dashboard.

## 4. Add starter products
Login using the `store` account after changing its role in DynamoDB. Open `/manage` and add products such as Milk, Bread, Eggs, Apples and Rice. Product stock must be greater than or equal to zero.

## 5. Deploy website on Vercel
1. Push the `frontend` folder/project to GitHub (you can put the whole project in one repository).
2. In Vercel choose **Add New → Project**, import your GitHub repository.
3. Set Root Directory to `frontend`.
4. Framework preset: Vite.
5. Add environment variable `VITE_API_URL` with your API Gateway URL.
6. Click Deploy. Copy the public `https://...vercel.app` URL.
7. Add that URL to Lambda's `ALLOWED_ORIGIN` and the S3 CORS AllowedOrigins. Redeploy/retest.

## API routes
- `POST /register`, `POST /login`, `GET /me`
- `GET /products`, `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}`
- `POST /orders`, `GET /orders`
- `PATCH /orders/{id}/status`, `PATCH /orders/{id}/rider`, `PATCH /orders/{id}/cancel`
- `POST /upload-url`

## Important assignment checks
- Product stock is decremented in a DynamoDB transaction with a condition that stock is sufficient.
- One rider is assigned using a conditional update that only succeeds if no rider is already assigned.
- Order status transitions are checked by Lambda; cancel is rejected after Picked.
- Customers cannot call staff-only routes successfully; the backend checks the signed-in role.
- Product listing is limited to 200 records in this starter. Frontend pagination displays 10 records per page.
- ID proof upload accepts PDF/JPG up to 2 MB using a temporary S3 upload URL.

## Honest limitations to fix/test before submission
- This is a compact assignment starter, not a production grocery platform.
- Add server-side pagination if you create more than 200 products/orders.
- The simple product list currently uses a scan; a production system should use indexes and queries.
- Test S3 upload from your deployed domain and check CORS if it fails.
- Add proper order history/receipt and improve validation if time allows.
- Keep your JWT secret and AWS credentials private.

## Demo sequence
1. Login as customer and show products.
2. Try to order an out-of-stock item (it must be disabled / backend rejects insufficient stock).
3. Place a normal order.
4. Login as store and accept it, assign one rider, then mark Picked and Out for Delivery.
5. Try assigning another rider; it should be rejected.
6. Login as rider and mark Delivered.
7. Login as customer and try cancelling after Picked; it should say Cannot cancel.
8. Show search, pagination and upload proof.
