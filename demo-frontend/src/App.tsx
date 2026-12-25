import React from "react";
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import AppLayout, { PageHeader, useMenu, legacyPath } from "./layout/AppLayout";
import Login from "./pages/Login";
import { ValidityExpired, ValidityWarning } from "./pages/Validity";
import CreateBooking from "./modules/purchase/CreateBooking";
import BookingList from "./modules/purchase/BookingList";
import SupplierList from "./modules/purchase/SupplierList";
import LotTrack from "./modules/purchase/LotTrack";
import RmAnalysisList from "./modules/qc/RmAnalysisList";
import TraceabilityList from "./modules/qc/TraceabilityList";
import TracksList from "./modules/preprocessing/TracksList";
import FreezingPage from "./modules/production/FreezingPage";
import StockSearchPage from "./modules/coldstore/StockSearchPage";
import PiListPage from "./modules/sales/PiListPage";
import { BuyersMaster, ConsigneesMaster } from "./modules/sales/Masters";
import { errorText } from "./api/client";
import { Alert } from "./components/erp";
import { Link } from "react-router-dom";

const RequireAuth: React.FC = () => {
  const { token, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <div className="p-4"><span className="erp-spinner" /> Loading session…</div>;
  if (!token) return <Navigate to="/auth-login" replace state={{ from: loc }} />;
  return <Outlet />;
};

/** Landing after login (legacy redirected to $_SESSION["ClientPath"]; menu is the navigation source) */
const Home: React.FC = () => {
  const { session } = useAuth();
  const menu = useMenu();
  return (
    <>
      <PageHeader title={session?.ClientName || "Dashboard"} location="Home" />
      <div className="card"><div className="card-body" data-testid="home-page">
        <p className="mb-2">Welcome, <strong>{session?.UserName}</strong>. Select a module from the top menu.</p>
        {menu.isError && <Alert kind="danger">Menu unavailable: {errorText(menu.error)}</Alert>}
        <div className="row">
          {(menu.data?.Data || []).map((m) => (
            <div className="col-md-3 mb-3" key={m.MenuName}>
              <h6 className="mb-1"><i className={`${m.MenuIcon} me-1`} />{m.MenuName}</h6>
              <ul className="list-unstyled mb-0" style={{ fontSize: 13 }}>{m.SubMenu.map((s) => <li key={`${s.ID}-${s.PathUrl}`}><Link to={legacyPath(s.PathUrl)}>{s.Name}</Link></li>)}</ul>
            </div>
          ))}
        </div>
      </div></div>
    </>
  );
};

const NotMigrated: React.FC = () => {
  return (
    <>
      <PageHeader title="Not available in this demo" />
      <div className="card"><div className="card-body" data-testid="not-migrated">
        <p className="mb-1">This screen is outside the browser-only demonstration.</p>
        <p className="text-muted mb-0">Return to the dashboard using the navigation menu.</p>
      </div></div>
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/auth-login" element={<Login />} />
          <Route path="/login" element={<Navigate to="/auth-login" replace />} />
          <Route path="/ValidityWarning" element={<ValidityWarning />} />
          <Route path="/includes/Validate" element={<ValidityExpired />} />
          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/index" element={<Home />} />
              {/* Purchase */}
              <Route path="/v3/Purchase/create-booking" element={<CreateBooking />} />
              <Route path="/v3/Purchase/rm-booking-list" element={<BookingList />} />
              <Route path="/v3/Purchase/supplier-list" element={<SupplierList />} />
              <Route path="/v3/Purchase/rm-lots-track" element={<LotTrack />} />
              {/* Quality Control */}
              <Route path="/v3/QualityControl/RmAnalysis" element={<RmAnalysisList />} />
              <Route path="/v3/QualityControl/TraceabilityList" element={<TraceabilityList />} />
              {/* Preprocessing */}
              <Route path="/v3/PreProcessing/lot-tracking" element={<TracksList />} />
              {/* Production */}
              <Route path="/v3/Production/freezing-trackid" element={<FreezingPage />} />
              <Route path="/v3/ColdStore/store-stock-search" element={<StockSearchPage />} />
              <Route path="/v3/Sales/pi-list" element={<PiListPage />} />
              <Route path="/v3/Sales/buyers" element={<BuyersMaster />} />
              <Route path="/v3/Sales/consignees" element={<ConsigneesMaster />} />
              {/* Module-root redirects: clicking a primary-nav pill hits the bare module path;
                  route it to the first real migrated screen instead of the generic catch-all. */}
              <Route path="/v3/*" element={<NotMigrated />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
