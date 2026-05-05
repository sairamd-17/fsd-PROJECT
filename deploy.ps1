echo "# fsd-PROJECT" > README.md
git init
git add README.md .gitignore
git commit -m "Initial commit: Project setup"

git add client/package.json server/package.json server/prisma client/index.html client/vite.config.js
git commit -m "Feature: Base project configuration and dependencies"

git add server/src/index.js server/src/scheduler.js
git commit -m "Feature: Backend core server and scheduler"

git add client/src/App.jsx client/src/main.jsx client/src/index.css client/src/App.css
git commit -m "Feature: Frontend application entry point and global styles"

git add client/src/components/AuthPage.jsx server/src/routes/auth.js server/src/routes/users.js client/src/components/OnboardingWizard.jsx
git commit -m "Feature: Authentication, Login, Registration and Onboarding"

git add server/src/routes/syllabus.js server/src/routes/roadmap.js client/src/components/RoadmapView.jsx
git commit -m "Feature: AI-powered Syllabus Parser and Roadmap Generation using Groq"

git add client/src/components/ProfilePage.jsx
git commit -m "Feature: User Profile Page and Stats Dashboard"

git add client/src/components/MockInterview.jsx client/src/components/VoiceInterviewModal.jsx server/src/routes/interview.js
git commit -m "Feature: AI Mock Interview and Voice Interview System"

git add client/src/components/MarketPulse.jsx server/src/routes/market.js
git commit -m "Feature: Market Pulse and Salary Data Analytics"

git add client/src/components/ResumeAnalysis.jsx server/src/routes/resume.js
git commit -m "Feature: AI Resume Gap Analysis"

git add client/src/components/PortfolioExport.jsx server/src/routes/portfolio.js client/src/components/ChatPortfolio.jsx
git commit -m "Feature: Portfolio Export and Interactive Chat"

git add client/src/components/KanbanBoard.jsx client/src/components/AddTaskModal.jsx client/src/components/Heatmap.jsx server/src/routes/tasks.js server/src/routes/progress.js
git commit -m "Feature: Kanban Board, Tasks Management and Progress Tracking"

git add client/src/components/DiscoverySprints.jsx server/src/routes/discovery.js
git commit -m "Feature: Domain Discovery Mini-Sprints"

git add client/src/components/UniversityHub.jsx server/src/routes/hub.js
git commit -m "Feature: University Hub and Resource Aggregation"

git add client/src/components/AlumniMentorModal.jsx server/src/routes/resources.js server/src/routes/verify.js
git commit -m "Feature: Alumni Mentor Integration and Project Verification"

git add .
git commit -m "Feature: UI Components, Animations, and Final Polish"

git branch -M main
git remote add origin https://github.com/sairamd-17/fsd-PROJECT.git
git push -u origin main
