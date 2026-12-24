import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "../pages/HomePage";
import { HistoryPage } from "../pages/HistoryPage";
import { MembersPage } from "../pages/MembersPage";
import { MemberProfilePage } from "../pages/MemberProfilePage";
import { NewsDetailPage } from "../pages/NewsDetailPage";
import { NewsPage } from "../pages/NewsPage";
import { PerformancesPage } from "../pages/PerformancesPage";

// Loaded only when someone opens /admin, so visitors never download it.
const AdminApp = lazy(() =>
  import("../admin/AdminApp").then((module) => ({ default: module.AdminApp })),
);

export function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/members" element={<MembersPage />} />
      <Route path="/history" element={<HistoryPage />} />
      <Route path="/members/:slug" element={<MemberProfilePage />} />
      <Route path="/performances" element={<PerformancesPage />} />
      <Route path="/news" element={<NewsPage />} />
      <Route path="/news/:slug" element={<NewsDetailPage />} />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
