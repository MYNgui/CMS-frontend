import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ForgotPasswordPage from "../../components/web/Authentication/ForgotPassword.web";
import LoginPage from "../../components/web/Authentication/Login.web";
import LogoutPage from "../../components/web/Authentication/Logout.web";
import RegisterPage from "../../components/web/Authentication/Register.web";
import BasePage from '../../components/web/Base.web';
import ManageContactMainForm from "../../components/web/Contact/ManageContactMainForm.web";
import DashboardPage from '../../components/web/Dashboard/Dashboard.web';
import ManagePurchasePage from "../../components/web/Order/Purchase/ManagePurchasePage.web";
import ManageSalePage from "../../components/web/Order/Sale/ManageSalePage.web";
import ManageProductMainForm from "../../components/web/Product/ManageProductMainForm.web";
import CompanyProfile from "../../components/web/Settings/CompanyProfile.web";
import ManageFloorMainForm from "../../components/web/Warehouse/ManageFloorMainForm.web";
import ManageWarehouseMainForm from "../../components/web/Warehouse/ManageWarehouseMainForm.web";

function AppRouter() {
  return (
    <Router>
      <Routes>
      <Route path="/" element={<BasePage />}>
          <Route index element={<DashboardPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="product/manage" element={<ManageProductMainForm />} />
          <Route path="order/purchase/manage" element={<ManagePurchasePage />} />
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
