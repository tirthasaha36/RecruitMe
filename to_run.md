Run these in two separate terminals. Do not paste the commands together.

Terminal 1: Backend ->

cd "D:\Recruiment Agent"
E:/anaconda3/python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

Terminal 2: Frontend->

cd "D:\Recruiment Agent\frontend"
npm install
npm run dev

Local frontend requests use the Vite proxy and reach http://127.0.0.1:8000.
For Vercel, set VITE_API_URL to https://recruitme-a7qp.onrender.com/api and redeploy.