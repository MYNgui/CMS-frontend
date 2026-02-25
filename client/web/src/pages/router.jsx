// AppRouter.jsx
import { HashRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import ForgotPasswordPage from "./Authentication/ForgotPassword.web";
import LoginPage from "./Authentication/Login.web";
import LogoutPage from "./Authentication/Logout.web";
import RegisterPage from "./Authentication/Register.web";
import BasePage from './Base.web';
import ManageContactMainForm from "./Contact/ManageContactMainForm.web";
import DashboardPage from './Dashboard/Dashboard.web';
import ManagePurchasePage from "./Purchases/PurchaseOrdersMainPage.web";
import ManageSalePage from "./Order/Sale/ManageSalePage.web";
import ManageProductMainForm from "./Product/ManageProductMainForm.web";
import CompanyProfile from "./Settings/CompanyProfile.web";
import ManageFloorMainForm from "./Warehouse/ManageFloorMainForm.web";
import ManageWarehouseMainForm from "./Warehouse/ManageWarehouseMainForm.web";
import ItemsBasePage from "./Inventory/Items/ItemsBasePage.web";
import PurchaseOrdersBasePage from "./Purchases/PurchaseOrdersBasePage.web";
import UsersBasePage from "./Settings/Users/UsersBasePage.web";
import ProtectedRoute from "./Common/ProtectedRoute.web";
import { getAllowedRolesForPath } from "./routeAccess";
import MyProfile from "./Common/MyProfile.web";
import POSPage from "./Sales/POS/POSPage.web";
import POSReceiptPage from "./Sales/POS/POSReceiptPage.web";
import POSCustomerDisplay from "./Sales/POS/POSCustomerDisplay.web";
import InvoicePrintPage from "./Invoice/InvoicePrintPage.web";
import RFQBasePage from "./RFQ/RFQBasePage.web";
import SalesQuotationBasePage from "./SalesQuotation/SalesQuotationBasePage.web";


function AppRouter() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<BasePage />}>
          <Route path="my-profile" element={<MyProfile />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="inventory/items" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/inventory/items") || []}>
              <ItemsBasePage />
            </ProtectedRoute>
          } />
          <Route path="product/manage" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/product/manage") || []}>
              <ManageProductMainForm />
            </ProtectedRoute>
          } />
          <Route path="order/purchases/manage" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/order/purchases/manage") || []}>
              <PurchaseOrdersBasePage />
            </ProtectedRoute>
          } />
          <Route path="order/sales" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/order/sales") || []}>
              <Outlet />
            </ProtectedRoute>

          }>
            <Route path="pos" element={<POSPage />} />
            <Route path="pos/receipt/:orderCode" element={<POSReceiptPage />} />
          </Route>
          <Route path="/order/sales/pos/display" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/order/sales/pos/display") || []}>
              <POSCustomerDisplay />
            </ProtectedRoute>
          } />
          <Route path="warehouse/manage" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/warehouse/manage") || []}>
              <ManageWarehouseMainForm />
            </ProtectedRoute>
          } />
          <Route path="quotation" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/quotation") || []}>
              <Outlet />
            </ProtectedRoute>
          }>
            <Route path="rfq" element={<RFQBasePage />} />
            <Route path="sales_quotation" element={<SalesQuotationBasePage />} />
          </Route>
          <Route path="invoice/print/:invoiceCode" element={<InvoicePrintPage />} />
          <Route path="warehouse/floor/manage" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/warehouse/floor/manage") || []}>
              <ManageFloorMainForm />
            </ProtectedRoute>
          } />
          <Route path="contact/manage" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/contact/manage") || []}>
              <ManageContactMainForm />
            </ProtectedRoute>
          } />
          <Route path="setting/companyprofile" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/setting/companyprofile") || []}>
              <CompanyProfile />
            </ProtectedRoute>
          } />
          <Route path="setting/users" element={
            <ProtectedRoute allowedRoles={getAllowedRolesForPath("/setting/users") || []}>
              <UsersBasePage />
            </ProtectedRoute>
          } />
        </Route>

        {/* Auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;