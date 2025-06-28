import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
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

function AppRouter() {
  return (
    <Router>
      <Routes>
      <Route path="/" element={<BasePage />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="inventory/items" element={<ItemsBasePage />} />
          <Route path="product/manage" element={<ManageProductMainForm />} />
          <Route path="order/purchase/manage" element={<PurchaseOrdersBasePage />} />
          <Route path="order/sale/manage" element={<ManageSalePage />} />
          <Route path="warehouse/manage" element={<ManageWarehouseMainForm />} />
          <Route path="warehouse/floor/manage" element={<ManageFloorMainForm />} />
          <Route path="contact/manage" element={<ManageContactMainForm />} />
          <Route path="setting/companyprofile" element={<CompanyProfile />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<LogoutPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </Router>
  );
}

export default AppRouter;
