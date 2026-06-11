import { Link, Navigate, Route, Routes } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import WalletButton from "../components/shared/WalletButton";
import Notifications from "../components/shared/Notifications";
import OnboardingPage from "./pages/OnboardingPage";
import GroupsPage from "./pages/GroupsPage";
import DashboardPage from "./pages/DashboardPage";
import NewGroupPage from "./pages/NewGroupPage";
import GroupPage from "./pages/GroupPage";
import GroupExpensesPage from "./pages/GroupExpensesPage";
import GroupMembersPage from "./pages/GroupMembersPage";
import GroupSettlePage from "./pages/GroupSettlePage";
import ProfilePage from "./pages/ProfilePage";

function App() {
  return (
    <div className="min-h-screen bg-bg text-text-primary">
      <header className="border-b border-border bg-surface sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-bold text-accent">
              Veil
            </Link>
            <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
              <Link
                to="/dashboard"
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/groups"
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                Groups
              </Link>
              <Link
                to="/profile"
                className="text-text-secondary hover:text-text-primary transition-colors"
              >
                Profile
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <Notifications />
            <WalletButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/groups" element={<GroupsPage />} />
          <Route path="/groups/new" element={<NewGroupPage />} />
          <Route path="/groups/:id" element={<GroupPage />} />
          <Route path="/groups/:id/expenses" element={<GroupExpensesPage />} />
          <Route path="/groups/:id/members" element={<GroupMembersPage />} />
          <Route path="/groups/:id/settle" element={<GroupSettlePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
