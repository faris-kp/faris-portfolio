# Faris KP — Portfolio Website (React + TypeScript + .NET 10)

## Project Structure
- `frontend/` — React + TypeScript + Vite portfolio UI
- `backend/` — .NET 10 Web API (`HealthController`, `ContactController`, `Dockerfile`)
- `.github/workflows/ci-cd.yml` — GitHub Actions CI/CD pipeline (builds .NET + React and deploys frontend to GitHub Pages)

## Run Locally

### 1. Start the .NET Backend
```powershell
cd backend
dotnet run --urls http://localhost:5000
```
Test in browser: `http://localhost:5000/api/health`

### 2. Start the React Frontend
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Open: `http://localhost:5173`
