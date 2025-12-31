
# 🚀 Deployment Guide: Live Production Setup

This guide will help you deploy your **TenderEase** application to **Render (Backend)** and **Vercel (Frontend)**, with instructions for keeping the backend alive ("Cron Job") and database options.

---

## ✅ 1. Backend Deployment (Render)

Since your backend uses **OCR tools (Tesseract)**, we must deploy it using **Docker** on Render. I have already created the necessary `Dockerfile` and `render.yaml` for you.

1.  **Push your code to GitHub** (if you haven't already).
2.  **Log in to [Render.com](https://render.com)**.
3.  Click **New +** -> **Web Service**.
4.  Connect your GitHub repository.
5.  **Select runtime**: Choose **Docker** (It should auto-detect the `Dockerfile`).
6.  **Configuration**:
    - **Region**: Singapore (or closest to you).
    - **Branch**: `main`.
    - **Plan**: Free.
7.  **Environment Variables** (Advanced -> Add Environment Variable):
    - `PORT`: `10000` (Default)
    - `OPENROUTER_API_KEY`: *(Your key)*
    - `GROQ_API_KEY`: *(Your key)*
    - **Database config** (See Section 3).
8.  Click **Create Web Service**.

### 🌽 "Corn Job No Sleep" (Keep Render Awake)
Render's free tier spins down after 15 minutes of inactivity. To keep it awake:
1.  Go to [cron-job.org](https://cron-job.org) (Free).
2.  Create a generic account.
3.  Click **Create Cronjob**.
4.  **URL**: Enter your Render Backend URL (e.g., `https://tenderease-backend.onrender.com/`).
5.  **Execution Schedule**: Every 14 minutes.
6.  **Create**.
    *Note: This will ping your server to prevent it from "sleeping".*

---

## ⚡ 2. Frontend Deployment (Vercel)

1.  **Log in to [Vercel.com](https://vercel.com)**.
2.  Click **Add New...** -> **Project**.
3.  Import your GitHub repository.
4.  **Framework Preset**: It should auto-detect **Vite**.
5.  **Environment Variables**:
    - Name: `VITE_API_URL`
    - Value: **Your Render Backend URL** (e.g., `https://tenderease-backend.onrender.com`) - *Do not add a trailing slash.*
6.  Click **Deploy**.

---

## 🗄️ 3. Database Configuration (Critical)

**Current Status:** Your code (`mysql_service.py`) is designed for **MySQL**.

### Option A: Use a Cloud MySQL (Recommended for Current Code)
You need a MySQL database accessible from the cloud.
1.  Use a free MySQL provider like **Aiven**, **PlanetScale**, or **Clever Cloud**.
2.  Get the `HOST`, `USER`, `PASSWORD`, `PORT`, and `DATABASE` details.
3.  Add these as **Environment Variables** in Render (Step 1).

### Option B: Using Appwrite (Requires Code Changes)
You mentioned **Appwrite** (`https://cloud.appwrite.io/...`).
Your current backend code **does not** integrate with Appwrite yet. It uses `mysql_service.py`.

**To work with Appwrite:**
1.  We need to install the Appwrite Python SDK: `pip install appwrite`.
2.  We need to rewrite the database layer (`appwrite_service.py`) to save documents and evaluations to Appwrite Collections instead of MySQL tables.
3.  Update `backend_api.py` to use `appwrite_service`.

**Is this idea workable?**
**YES**, it is totally workable! Integrating Appwrite is a great idea for a scalable document store. However, **it requires modifying your backend code** to speak "Appwrite" instead of "MySQL".

If you want to proceed with Appwrite, I can write the adapter code for you in the next step. Let me know!

---

## 🔍 Validation
Once deployed:
1.  Open your **Vercel URL**.
2.  Open the **Network Tab** (F12 -> Network).
3.  Try uploading a document.
4.  Ensure requests go to `your-render-url.com/api/...` and not `localhost`.

### Troubleshooting
- **Backend Error**: Check Render logs. If it says "Connection refused", your Database credentials are wrong.
- **CORS Error**: Ensure your `backend_api.py` allows your Vercel domain. (I have currently set it to allow `*` or specific domains, you may need to add your Vercel domain to `frontend_url` list).
