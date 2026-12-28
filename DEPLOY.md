# Putting the store online

The code is ready for **Vercel** (hosting), **MongoDB Atlas** (database) and **Cloudinary** (photos).
Prices were checked in December 2026. Look at them again before you pay.

| Service | Plan | Why |
|---|---|---|
| Vercel | Pro, $20 a month per developer | Its terms allow the free Hobby plan only for personal or non-commercial use. |
| MongoDB Atlas | Flex for the live store | Takes a backup every day and holds 5 GB. The free plan holds 0.5 GB and has no regular backups. It is fine for a trial. |
| Cloudinary | Free to start | Optional. Without it, staff add photos by link. |

## 1. Database

1. Create an account at mongodb.com/atlas and a cluster in **Frankfurt (eu-central-1)**. The app runs in Frankfurt too (`vercel.json`), so pages load fast.
2. Under **Database Access**, add a user with a long generated password and the role "Read and write to any database".
3. Under **Network Access**, allow `0.0.0.0/0`. Vercel has no fixed addresses, so the password is what protects the database.
4. Copy the connection string and put the database name in it, before the question mark:
   `mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/marketplace?retryWrites=true&w=majority`

## 2. Settings for the live store

Copy `.env.example` to **`.env.live`** and fill it in. Git ignores this file. Never share it or paste it into a chat.

- `MONGODB_URI`: the connection string from step 1.
- `AUTH_SECRET`: a new one, not the one from your computer. `.env.example` shows the command.
- `CLOUDINARY_URL`: from the Cloudinary dashboard.
- `SITE_URL`: your domain, such as `https://www.example.com`. Leave it empty until you have one.

Create your Super Admin and check everything, in PowerShell:

```powershell
$env:ADMIN_NAME="..."; $env:ADMIN_EMAIL="..."; $env:ADMIN_PASSWORD="..."; npm run live:admin
npm run live:check
```

`live:check` tests the connection and the keys, creates the database indexes and lists what is missing.
Do not run `db:seed` on the live database: its products and ratings are made up.

## 3. Hosting

1. Push the code to a **private** GitHub repository.
2. At vercel.com, choose **Add New, Project** and import the repository. Change none of the build settings.
3. Under **Environment Variables**, add the values from `.env.live`, for **Production** only. Preview versions then cannot touch the live database.
4. Press **Deploy**.

Every later push to `main` goes live by itself. To undo a bad one, open **Deployments** in Vercel, pick the last good one and choose **Instant Rollback**.

## 4. Domain

In the Vercel project, open **Settings, Domains**, add your domain and follow the DNS steps. Then set `SITE_URL` to it and deploy again.

## 5. Before you tell customers

- [ ] `npm run live:check` says "Ready to launch."
- [ ] Sign in at `/login` and set commission and shipping under **Settings**.
- [ ] Add a branch, activate it, and add a real product with a photo.
- [ ] Place an order as a guest from a phone. Record its payment, ship it as the branch, then record a refund.
- [ ] Decide who checks for new orders every day. Mobile Money orders end after 24 hours without payment.
- [ ] Add a privacy policy and terms of sale. The store keeps names, phone numbers and addresses, and neither text is written yet.
- [ ] Point a free uptime monitor at `/api/health`. It answers 200 while the site and the database work.

## If something is wrong

- **Pages say "did not load":** open **Logs** in Vercel. Most often `MONGODB_URI` is wrong or `0.0.0.0/0` is missing in Atlas.
- **A password or key leaked:** make a new one at the service, change it in Vercel, and deploy again. A new `AUTH_SECRET` signs everyone out.
