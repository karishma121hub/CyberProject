# MISTAKES.md

Use this file to honestly record issues you encountered and how you fixed them. Example format:

| Issue | Cause | Fix |
|---|---|---|
| Frontend showed a network error | API URL was missing/wrong | Added the API Gateway URL to Vercel environment variables and redeployed |
| S3 upload failed | Bucket CORS did not include the website URL | Added the deployed Vercel origin to S3 CORS |
| Login returned 500 | Lambda environment variable or DynamoDB permission was missing | Checked Lambda environment variables and execution-role permissions |

Replace these examples with the actual mistakes you encounter. Do not claim you fixed something unless you tested it.
