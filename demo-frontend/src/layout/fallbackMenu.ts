import type { MenuItem } from "./AquaLayout";

/** Used ONLY while the role/menu (admin) database is unreachable. Lists the screens that are routed today. */
export const FALLBACK_MENU: MenuItem[] = [
  { MenuName: "Sales", MenuIcon: "ri-shopping-cart-2-line", SubMenu: [
    { Name: "Sales Orders (PI List)", PathUrl: "Sales/pi-list" },
    { Name: "Buyers", PathUrl: "Sales/buyers" },
    { Name: "Consignees", PathUrl: "Sales/consignees" },
    { Name: "Banks", PathUrl: "Sales/banks" },
    { Name: "Clearing Agent Status", PathUrl: "Sales/clearing-agent-status" },
  ] },
  { MenuName: "Purchase", MenuIcon: "ri-shopping-basket-2-line", SubMenu: [
    { Name: "New Booking", PathUrl: "Purchase/create-booking" },
    { Name: "Booking List", PathUrl: "Purchase/rm-booking-list" },
    { Name: "New Arrival", PathUrl: "Purchase/create-arrival" },
    { Name: "Arrival List", PathUrl: "Purchase/rm-arrival-list" },
    { Name: "Lots List", PathUrl: "Purchase/LotsList" },
    { Name: "Lots Track", PathUrl: "Purchase/rm-lots-track" },
    { Name: "Bills List", PathUrl: "Purchase/rm-bills-list" },
    { Name: "Suppliers List", PathUrl: "Purchase/supplier-list" },
    { Name: "Payments", PathUrl: "Purchase/rm-payments" },
    { Name: "Payment Summary", PathUrl: "Purchase/rm-payment-summary" },
    { Name: "Agents", PathUrl: "Purchase/rm-agent-list" },
    { Name: "Financiers", PathUrl: "Purchase/rm-financier-list" },
    { Name: "Vehicles", PathUrl: "Purchase/VehicleList" },
    { Name: "Purchase Rates", PathUrl: "Purchase/AddPurchaseRates" },
  ] },
  { MenuName: "Quality Control", MenuIcon: "ri-shield-check-line", SubMenu: [
    { Name: "RM Analysis", PathUrl: "QualityControl/RmAnalysis" },
    { Name: "Antibiotic Reports", PathUrl: "QualityControl/DailyLabReports" },
    { Name: "Traceability", PathUrl: "QualityControl/TraceabilityList" },
    { Name: "Lab Names", PathUrl: "QualityControl/lab-names-list" },
    { Name: "Analysis Required", PathUrl: "QualityControl/analysis-required-list" },
  ] },
  { MenuName: "Preprocessing", MenuIcon: "ri-scissors-cut-line", SubMenu: [
    { Name: "Tracks", PathUrl: "PreProcessing/lot-tracking" },
    { Name: "Receival", PathUrl: "PreProcessing/receival-page-trackid" },
    { Name: "Deheading", PathUrl: "PreProcessing/de-heading-trackid" },
    { Name: "Grading", PathUrl: "PreProcessing/grading-trackid" },
    { Name: "Value Addition", PathUrl: "PreProcessing/value-addition-trackid" },
    { Name: "Plant/Center Stations", PathUrl: "PreProcessing/ppc-stations-list" },
    { Name: "HL/VA Variety", PathUrl: "PreProcessing/hlva-variety-list" },
  ] },
  { MenuName: "Production", MenuIcon: "ri-snowy-line", SubMenu: [
    { Name: "Soaking", PathUrl: "Production/soaking-trackid" },
    { Name: "Freezing", PathUrl: "Production/freezing-trackid" },
  ] },
  { MenuName: "ColdStore", MenuIcon: "ri-temp-cold-line", SubMenu: [
    { Name: "Daily Production Data", PathUrl: "ColdStore/daily-production-data" },
    { Name: "Daily Inward", PathUrl: "ColdStore/daily-inward" },
    { Name: "Inward Approval", PathUrl: "ColdStore/admin-inward-approval" },
    { Name: "Stock Search", PathUrl: "ColdStore/store-stock-search" },
    { Name: "Stock Out", PathUrl: "ColdStore/stock-out" },
    { Name: "IBT Transfer", PathUrl: "ColdStore/ibt-transfer" },
    { Name: "Coldstores", PathUrl: "ColdStore/coldstores-list" },
    { Name: "Tenants", PathUrl: "ColdStore/tenants-list" },
    { Name: "Blocks", PathUrl: "ColdStore/blocks-list" },
    { Name: "Floors", PathUrl: "ColdStore/floors-list" },
  ] },
  { MenuName: "Admin", MenuIcon: "ri-shield-user-line", SubMenu: [
    { Name: "Users", PathUrl: "Admin/users-list" },
    { Name: "Access Roles", PathUrl: "Admin/edit-roles" },
  ] },
];
