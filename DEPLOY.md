# Deployment Guide

## Architecture
- **Backend**: Render.com (Node.js/Express + Puppeteer)
- **Frontend**: Vercel (React + Vite)
- **Database**: MongoDB Atlas (Free Tier)

---

## Step 1: MongoDB Atlas (Database)

1. Go to https://www.mongodb.com/atlas and sign up/login
2. Create a new **Free (M0)** cluster
3. In Database Access, create a new user with password
4. In Network Access, click **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`)
5. Go to your cluster → **Connect** → **Drivers** → **Node.js**
6. Copy the connection string (looks like):
   ```
   mongodb+srv://username:password@cluster.mongodb.net/interview-ai?retryWrites=true&w=majority
   ```
7. Save this — you'll need it for Render

---

## Step 2: Backend on Render

1. Go to https://render.com and sign up/login with GitHub
2. Click **New** → **Web Service**
3. Connect your GitHub repo `interview-master`
4. Configure:
   - **Name**: `interview-master-api`
   - **Region**: Choose closest to you
   - **Branch**: `main`
   - **Root Directory**: `Backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. Click **Advanced** → Add Environment Variables:
   ```
   PORT=10000
   MONGO_URI=<your MongoDB Atlas connection string>
   JWT_SECRET=<generate a random strong string>
   GOOGLE_GENAI_API_KEY=<your Google AI Studio key>
   CORS_ORIGIN=https://interview-master.vercel.app
   ```
   
   **Note**: `CORS_ORIGIN` should be your final Vercel URL. You can update this after Step 3.

6. Click **Create Web Service**
7. Wait for deployment (takes 2-3 minutes)
8. Copy your backend URL (e.g., `https://interview-master-api.onrender.com`)

### Getting GOOGLE_GENAI_API_KEY
- Go to https://aistudio.google.com/app/apikey
- Sign in with Google
- Click **Create API Key**
- Copy the key

---

## Step 3: Frontend on Vercel

1. Go to https://vercel.com and sign up/login with GitHub
2. Click **Add New** → **Project**
3. Import your GitHub repo `interview-master`
4. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `Frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. Click **Environment Variables** and add:
   ```
   VITE_API_BASE_URL=https://interview-master-api.onrender.com
   ```
   Replace with your actual Render backend URL from Step 2.

6. Click **Deploy**
7. Wait for deployment (takes 1-2 minutes)
8. Copy your frontend URL (e.g., `https://interview-master.vercel.app`)

---

## Step 4: Update CORS (Important!)

After deploying frontend:
1. Go back to Render dashboard → your backend service → **Environment**
2. Update `CORS_ORIGIN` to match your actual Vercel URL:
   ```
   CORS_ORIGIN=https://interview-master.vercel.app
   ```
3. Click **Save Changes** — Render will redeploy automatically

---

## Important Notes

### Puppeteer on Render (Free Tier)
Render free tier can run Puppeteer but it may be slow for PDF generation. If PDF generation fails:
- Consider upgrading to Render's paid tier, OR
- The app falls back to mock data if `GOOGLE_GENAI_API_KEY` is missing

### MongoDB In-Memory Fallback
If `MONGO_URI` is not set, the app falls back to an in-memory database. This is **not persistent** — data will be lost when the server restarts.

### Vercel Domain
If your Vercel URL is different from what you put in `CORS_ORIGIN`, update it in Render immediately or API calls will fail with CORS errors.

### Environment Variables Summary

| Variable | Platform | Purpose |
|----------|----------|---------|
| `PORT` | Render | Server port (Render uses 10000) |
| `MONGO_URI` | Render | MongoDB Atlas connection |
| `JWT_SECRET` | Render | JWT signing secret |
| `GOOGLE_GENAI_API_KEY` | Render | Google GenAI API access |
| `CORS_ORIGIN` | Render | Allowed frontend URL |
| `VITE_API_BASE_URL` | Vercel | Backend API URL |

---

## Testing After Deployment

1. Open your Vercel frontend URL
2. Register a new user
3. Try generating an interview report
4. Check browser DevTools → Network tab for any CORS/API errors
5. If errors occur, double-check `CORS_ORIGIN` matches exactly

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CORS errors | Update `CORS_ORIGIN` in Render to exact Vercel URL |
| MongoDB connection failed | Check `MONGO_URI` has correct password and IP whitelist is `0.0.0.0/0` |
| AI not working | Check `GOOGLE_GENAI_API_KEY` is valid and has billing enabled |
| PDF generation fails | Normal on Render free tier due to memory limits |
| Frontend blank | Check `VITE_API_BASE_URL` points to correct backend URL |

