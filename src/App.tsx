import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignIn from "./pages/AuthPages/SignIn";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import ProtectedRoutes from "./utils/routes/protectedRoutes";
// import CamelPurchases from "./pages/camel/Purchases";
import CamelSettings from "./pages/camel/Settings";
import HorseSettings from "./pages/horse/Settings";
import SettingPages from "./pages/settings/SettingsPages";
import Payments from "./pages/finance/Payments";
import Banners from "./pages/webContent/Banners";
import LegacyBannersSectionPathRedirect from "./pages/webContent/LegacyBannersSectionPathRedirect";
import Advertisements from "./pages/webContent/Advertisements";
import Signout from "./pages/AuthPages/SignOut";
import Transportations from "./pages/services/transportation";
import PrivateRoute from "./utils/routes/PrivateRoute";
import Products from "./pages/services/Products";
import Medical from "./pages/services/medical";
import OffersIndex from "./components/offers/Offers";
import OfferDetailsPage from "./components/offers/show";
import Auctions from "./components/Auctions/Auctions";
import AuctionDetailsPage from "./components/Auctions/AuctionDetails";
import WalletOverview from "./pages/wallet";
import WalletRechargeRequests from "./pages/wallet/RechargeRequests";
import RechargeRequestDetails from "./components/wallet/RechargeRequestDetails";
import GroupAuctions from "./pages/GroupAuctions";
import GroupAuctionDetailsPage from "./components/GroupAuctions/commmen/details";
import SingleAuctionDetails from "./components/GroupAuctions/SingleAuctions/SingleAuctionDetails";
import EmployeesSettings from "./pages/settings/EmployeesSettings";
import AppSettings from "./pages/settings/AppSettings";
import FeatureToggles from "./pages/settings/FeatureToggles";
import MarketTransactions from "./pages/market-transactions";
import ParticipatingAnimalsTable from "./components/GroupAuctions/commmen/details/ParticipatingAnimalsTable";
import ContactUsCard from "./components/ContactUs/ContactUsCard";
import Refunds from "./pages/finance/Refunds";
import RefundsAll from "./pages/finance/RefundsAll";
import Customers from "./pages/Customers";
import CustomerDetailsPage from "./components/customers/details";
import Banks from "./pages/finance/Banks";
import Footers from "./pages/webContent/Footer";
import NotificationsTemplate from "./pages/webContent/NotificationTemplate";
import AuctionGroupAnimals from "./components/GroupAuctions/commmen/details/GroupsSection/AuctionGroupAnimals";
import NotificationsPage from "./pages/Notifications";
import OfferRequest from "./pages/OfferRequest/OffersRequest";
import PaymentSettings from "./pages/PaymentSettings";
import GroupAuctionDayLiveGroupsPage from "./pages/GroupAuctionDayLiveGroupsPage";

export default function App() {
  const routes = [
    {
      name: "dashboard",
      path: "/",
      element: <Home />,
    },
    {
      path: "/wallet",
      name: "wallet",
      element: <WalletOverview />,
    },
    {
      path: "/profile",
      element: <UserProfiles />,
    },
    {
      name: "auction_purchase_offer.camel",
      path: "/camel/offers/requests",
      element: <OfferRequest animalType="camel" />,
    },
    {
      name: "auction_purchase_offer.horse",
      path: "/horse/offers/requests",
      element: <OfferRequest animalType="horse" />,
    },
    {
      name: "market_transaction.camel",
      path: "/camel/purchases",
      element: <MarketTransactions animal_type="camel" />,
    },
    {
      name: "platform_settings.camel",
      path: "/camel/settings",
      element: <CamelSettings />,
    },
    {
      name: "market_transaction.horse",
      path: "/horse/purchases",
      element: <MarketTransactions animal_type="horse" />,
    },
    {
      name: "platform_settings.horse",
      path: "/horse/settings",
      element: <HorseSettings />,
    },
    {
      name: "payment_setting",
      path: "/payments",
      element: <Payments />,
    },
    {
      name: "bank",
      path: "/banks",
      element: <Banks />,
    },
    {
      path: "/banners",
      name: "banner",
      element: <Banners />,
    },
    {
      path: "/banners/:section",
      name: "banner",
      element: <LegacyBannersSectionPathRedirect />,
    },
    {
      path: "/advertisements",
      name: "advertisement",
      element: <Advertisements />,
    },
    {
      path: "/template/notification",
      name: "notification_template",
      element: <NotificationsTemplate />,
    },
    {
      path: "/footers",
      name: "footer",
      element: <Footers />,
    },
    {
      name: "transport_service",
      path: "/transportations",
      element: <Transportations />,
    },
    {
      name: "general_setting",
      path: "/app/settings",
      element: <AppSettings />,
    },
    {
      name: "general_setting",
      path: "/settings/feature-toggles",
      element: <FeatureToggles />,
    },
    {
      name: "employee",
      path: "/Employees/settings",
      element: <EmployeesSettings />,
    },
    {
      name: "pages",
      path: "/pages/settings",
      element: <SettingPages />,
    },
    {
      name: "inquiry",
      path: "/inquiries/settings",
      element: <ContactUsCard />,
    },
    {
      name: "product",
      path: "/products",
      element: <Products />,
    },
    {
      name: "medical_service",
      path: "/veterinary",
      element: <Medical />,
    },
    {
      name: "offer.horse",
      path: "/horse/livestream",
      element: <OffersIndex animalType="horse" />,
    },
    {
      name: "offer.horse",
      path: "/horse/livestream/:id",
      element: <OfferDetailsPage />,
    },
    {
      name: "offer.camel",
      path: "/camel/livestream",
      element: <OffersIndex animalType="camel" />,
    },
    {
      name: "offer.camel",
      path: "/camel/livestream/:id",
      element: <OfferDetailsPage />,
    },
    {
      name: "auction.camel",
      path: "/camel/auctions",
      element: <Auctions animalType="camel" />,
    },
    {
      name: "auction.camel",
      path: "/camel/auctions/:id",
      element: <AuctionDetailsPage />,
    },
    {
      name: "auction.horse",
      path: "/horse/auctions",
      element: <Auctions animalType="horse" />,
    },
    {
      name: "auction.horse",
      path: "/horse/auctions/:id",
      element: <AuctionDetailsPage />,
    },
    {
      path: "/wallet/recharge",
      name: "wallet",
      element: <WalletRechargeRequests />,
    },
    {
      path: "/wallet/recharge/:id",
      name: "wallet",
      element: <RechargeRequestDetails />,
    },
    {
      path: "/wallet/refunds",
      name: "wallet",
      element: <Refunds />,
    },
    {
      path: "/wallet/refunds/all",
      name: "wallet",
      element: <RefundsAll />,
    },
    {
      path: "/horse/group-auctions",
      name: "group_auction.horse",
      element: <GroupAuctions animalType="horse" />,
    },
    {
      path: "/camel/group-auctions",
      name: "group_auction.camel",
      element: <GroupAuctions animalType="camel" />,
    },
    {
      name: "auctions.list",
      path: "/group-auctions/:id/day/:dayNumber/live-groups",
      element: <GroupAuctionDayLiveGroupsPage />,
    },
    {
      name: "auctions.list",
      path: "/group-auctions/:id",
      element: <GroupAuctionDetailsPage />,
    },
    {
      name: "auctions.list",
      path: "/group-auctions/single-auctions/:id",
      element: <SingleAuctionDetails />,
    },
    {
      name: "auctions.list",
      path: "/group-auctions/:groupId/:state/:animalType/participating-animals",
      element: <ParticipatingAnimalsTable />,
    },
    {
      name: "auctions.list",
      path: "/group-auctions/:groupId/single-auctions/:auctionGroupId",
      element: <AuctionGroupAnimals />,
    },
    {
      name: "financial_transaction",
      path: "/finances",
      element: <MarketTransactions />,
    },
    {
      path: "/customers",
      name: "user",
      element: <Customers />,
    },
    {
      path: "/customers/:id",
      name: "user",
      element: <CustomerDetailsPage />,
    },
    {
      path: "/notifications",
      name: "dashboard",
      element: <NotificationsPage />,
    },
    {
      path: "/payment-settings",
        name: "payment_setting",
      element: <PaymentSettings />,
    },
  ];

  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          <Route element={<ProtectedRoutes />}>
            {/* Dashboard Layout */}
            <Route element={<AppLayout />}>
              {routes.map((item) => (
                <Route
                  key={item.path}
                  path={item.path}
                  element={
                    <PrivateRoute name={item.name}>{item.element}</PrivateRoute>
                  }
                />
              ))}
            </Route>
          </Route>
          {/* Auth Layout */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signout" element={<Signout />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
