# Full-Stack Data Pipeline Dashboard

This project is a modern Next.js and FastAPI application that wraps the `autotaggergroq5.py` script to provide a sleek, real-time graphical interface for data processing.

## Folder Structure

```
dashboard/
├── backend/                  # FastAPI Application
│   ├── main.py               # Exposes the SSE streaming endpoint
│   ├── autotagger.py         # Adapted Python script with queue-based logging
│   └── requirements.txt      # Python dependencies
└── frontend/                 # Next.js Application
    ├── src/app/              # Next.js App Router (Pages & Layout)
    ├── src/components/       # UI Components (Terminal, OCRPrompt, StatusIndicator)
    └── package.json          # Node dependencies
```

## How to Run Locally

You will need two separate terminal windows to run the frontend and backend concurrently.

### 1. Start the Backend (FastAPI)
Open a terminal and navigate to the backend directory:
```bash
cd e:/code/Saraavdata/dashboard/backend
```

Install dependencies (if not already installed):
```bash
pip install -r requirements.txt
```

Run the FastAPI server:
```bash
python -m uvicorn main:app --reload --port 8000
```
*Note: Make sure your `.env.local` containing `GROQ_API_KEYS` and `YOUTUBE_API_KEYS` is accessible by the backend (e.g., place it in the `backend/` directory or at the root `e:/code/Saraavdata/`). Also ensure `es_ece.json` is available.*

### 2. Start the Frontend (Next.js)
Open a new terminal and navigate to the frontend directory:
```bash
cd e:/code/Saraavdata/dashboard/frontend
```

Run the Next.js development server:
```bash
npm run dev
```

### 3. Access the Dashboard
Open your browser and navigate to: [http://localhost:3000](http://localhost:3000)

---

## Deployment Architecture (Split Hosting)

To deploy this application to production:

### Frontend (Vercel)
1. Push the `frontend` folder to a GitHub repository.
2. Import the project into Vercel.
3. Set the Environment Variable: `NEXT_PUBLIC_API_URL` to your future deployed backend URL (e.g., `https://my-backend.onrender.com`).
4. Vercel will build and host the Next.js App automatically.

### Backend (Render / Railway / Persistent Server)
**Do NOT deploy the backend to Vercel.** Vercel serverless functions have strict timeouts (10s to 60s) which will kill the long-running Python processing script.
1. Deploy the `backend` folder to a persistent host like Render, Railway, or an AWS EC2 instance.
2. Provide your API Keys (`GROQ_API_KEYS`, `YOUTUBE_API_KEYS`) as environment variables in the hosting dashboard.
3. Set the startup command to `uvicorn main:app --host 0.0.0.0 --port $PORT`.
4. Ensure the CORS allowance in `main.py` matches your Vercel frontend domain in production instead of `["*"]`.
