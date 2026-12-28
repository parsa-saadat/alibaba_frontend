import AdvertisementsPage from './pages/dashboard/AdvertisementsPage';
import ReviewManagementPage from './pages/dashboard/ReviewsPage';
import LanguageSelector from './components/common/locale/LanguageSelectorComponent';
import { direction } from './i18n/runtime';
import { t as translateText } from './i18n/runtime.js';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Bounce, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import HomePage from './pages/main/HomePage';
import ShopPage from './pages/main/ShopPage';
import AboutPage from './pages/main/AboutPage';
import ContactPage from './pages/main/ContactPage';
import TermsPage from './pages/main/TermsPage';
import PrivacyPage from './pages/main/PrivacyPage';
import GuidePage from './pages/main/GuidePage';
import FavoritesPage from './pages/main/FavoritesPage';
import ComparePage from './pages/main/ComparePage';
import ProductPage from './pages/main/ProductPage';
import SellerProfilePage from './pages/main/SellerProfilePage';
import MobileBottomNavComponent from './components/layout/MobileBottomNavComponent';
import AccountSellerApplicationPage from './pages/account/AccountSellerApplicationPage';
import AddressPage from './pages/main/address/AddressPage';
import EditAddressPage from './pages/main/address/EditAddressPage';
import PrePage from './pages/main/auth/PrePage';
import VerifyPage from './pages/main/auth/VerifyPage';
import RegisterPage from './pages/main/auth/RegisterPage';

// Admin Dashboard Pages
import CounterPage from './pages/dashboard/CounterPage';
import SellersPage from './pages/dashboard/SellersPage';
import UsersPage from './pages/dashboard/UsersPage';
import ProductsPage from './pages/dashboard/ProductsPage';
import CreateProductPage from './pages/dashboard/CreateProductPage';
import EditProductPage from './pages/dashboard/EditProductPage';
import CategoriesPage from './pages/dashboard/CategoriesPage';
import PlansPage from './pages/dashboard/PlansPage';
import MediaPage from './pages/dashboard/MediaPage';
import AdminMessagesPage from './pages/dashboard/MessagesPage';
import PreAdminPage from './pages/authAdmin/PreAdminPage';
import VerifyAdminPage from './pages/authAdmin/VerifyAdminPage';

// Seller Dashboard Pages
import SellerCounterPage from './pages/seller/CounterPage';
import SellerProductsPage from './pages/seller/ProductsPage';
import SellerCreateProductPage from './pages/seller/CreateProductPage';
import SellerEditProductPage from './pages/seller/EditProductPage';
import SellerPlansPage from './pages/seller/PlansPage';
import SellerSettingPage from './pages/seller/SettingPage';
import SellerMessagesPage from './pages/seller/MessagesPage';

// User panel (My GeoCala)
import UserLayout from './components/layout/UserLayout';
import AccountDashboardPage from './pages/account/AccountDashboardPage';
import AccountMessagesPage from './pages/account/AccountMessagesPage';
import AccountSavedPage from './pages/account/AccountSavedPage';
import AccountProfilePage from './pages/account/AccountProfilePage';

// Layouts
import MainLayout from './components/layout/MainLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import SellerLayout from './components/layout/SellerLayout';
import AuthLayout from './components/layout/AuthAdminLayout';

// Context & Shared
import { ShopProvider, useShop } from './contexts/ShopContext';
import { ChatProvider } from './contexts/ChatContext';
import NotFoundPage from './pages/NotFoundPage';
import ScrollToTopComponent, { RouteProgress } from './components/common/ScroolToTopComponent';
import ErrorBoundaryComponent from './components/common/ErrorBoundaryComponent';

const App = () => {
  return (
    <ShopProvider>
      <ChatProvider>
        <MainApp />
      </ChatProvider>
    </ShopProvider>
  );
};

const MainApp = () => {
  /* مسیر جاری، برای ری‌ست کردن مرز خطا بعد از هر جابه‌جایی */
  const location = useLocation();
  const shop = useShop() as { authReady?: boolean; theme?: string };
  const authReady = shop?.authReady ?? true;

  /* لودینگ اولیه: تا بررسی نشست کاربر تمام نشده، به‌جای صفحه‌ی خطا/پرش، لودینگ نشان بده */
  if (!authReady) {
    return (
      <div
        className="min-h-screen grid place-items-center"
        style={{ background: 'var(--charcoal-deep, #242424)' }}
      >
        <div className="text-center space-y-4" role="status" aria-live="polite">
          <div
            className="mx-auto h-14 w-14 rounded-full animate-spin"
            style={{ border: '3px solid rgba(255,255,255,.14)', borderTopColor: '#e85d04' }}
          />
          <p className="text-sm font-bold" style={{ color: '#f5f5f5' }}>
            {translateText('در حال بارگذاری ژئوکالا… ')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer
        position="bottom-left"
        autoClose={2500}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={direction === 'rtl'}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={shop?.theme === 'dark' ? 'dark' : 'light'}
        transition={Bounce}
      />
      <MobileBottomNavComponent />
      <ScrollToTopComponent />
      <RouteProgress />
      <ErrorBoundaryComponent resetKey={location.pathname}>
        <Routes>
          {/* Main Layout Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ShopPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/terms/:audience" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/guide/:topic" element={<GuidePage />} />
            <Route path="/favorites" element={<Navigate to="/account/saved" replace />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/address" element={<AddressPage />} />
            <Route path="/address/:addressId" element={<EditAddressPage />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/seller-profile/:id" element={<SellerProfilePage />} />
            <Route path="/store/:id" element={<SellerProfilePage />} />
            <Route path="/profile" element={<Navigate to="/account" replace />} />
            <Route path="/auth/pre" element={<PrePage />} />
            <Route path="/auth/verify" element={<VerifyPage />} />
            <Route path="/auth/register" element={<RegisterPage />} />
          </Route>

          {/* پنل کاربر (My GeoCala) */}
          <Route path="/account" element={<UserLayout />}>
            <Route index element={<AccountDashboardPage />} />
            <Route path="messages" element={<AccountMessagesPage />} />
            <Route path="messages/:tab" element={<AccountMessagesPage />} />
            <Route path="saved" element={<AccountSavedPage />} />
            <Route path="saved/history" element={<AccountSavedPage />} />
            <Route path="settings" element={<AccountProfilePage />} />
            <Route path="seller-application" element={<AccountSellerApplicationPage />} />
            <Route path="service/more" element={<Navigate to="/account" replace />} />
            <Route path="service/dropshipping" element={<Navigate to="/account" replace />} />
            <Route path="service/logistics" element={<Navigate to="/account" replace />} />
          </Route>
          {/* Admin Dashboard Routes (/dashboard & /admin) */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<CounterPage />} />
            <Route path="sellers" element={<SellersPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/create" element={<CreateProductPage />} />
            <Route path="products/:productId" element={<EditProductPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="reviews" element={<ReviewManagementPage />} />
            <Route path="plans" element={<PlansPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="advertisements" element={<AdvertisementsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
          </Route>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<CounterPage />} />
            <Route path="sellers" element={<SellersPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/create" element={<CreateProductPage />} />
            <Route path="products/:productId" element={<EditProductPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="reviews" element={<ReviewManagementPage />} />
            <Route path="plans" element={<PlansPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="advertisements" element={<AdvertisementsPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
          </Route>
          {/* Seller Dashboard Routes */}
          <Route path="/seller" element={<SellerLayout />}>
            <Route index element={<SellerCounterPage />} />
            <Route path="products" element={<SellerProductsPage />} />
            <Route path="products/create" element={<SellerCreateProductPage />} />
            <Route path="products/:productId" element={<SellerEditProductPage />} />
            <Route path="reviews" element={<ReviewManagementPage />} />
            <Route path="plans" element={<SellerPlansPage />} />
            <Route path="settings" element={<SellerSettingPage />} />
            <Route path="messages" element={<SellerMessagesPage />} />
          </Route>
          {/* Admin Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/dashboard/pre" element={<PreAdminPage />} />
            <Route path="/dashboard/verify" element={<VerifyAdminPage />} />
          </Route>
          <Route
            path="*"
            element={
              <>
                <LanguageSelector variant="main" />
                <NotFoundPage />
              </>
            }
          />{' '}
          {/* 404 Page */}
        </Routes>
      </ErrorBoundaryComponent>
    </>
  );
};

export default App;
