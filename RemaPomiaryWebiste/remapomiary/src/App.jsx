import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AdminRoute, ProtectedRoute } from './components/RouteGuards'
import { AuthProvider } from './context/AuthContext'
import { AdminLayout } from './layouts/AdminLayout'
import { PublicLayout } from './layouts/PublicLayout'
import { UserLayout } from './layouts/UserLayout'
import { HomePage } from './pages/HomePage'
import { LicenseAgreementPage } from './pages/LicenseAgreementPage'
import { NewsDetailPage } from './pages/NewsDetailPage'
import { NewsListPage } from './pages/NewsListPage'
import { SampleProtocolsPage } from './pages/SampleProtocolsPage'
import { AdminCompaniesPage } from './pages/admin/AdminCompaniesPage'
import { AdminCompanyDetailPage } from './pages/admin/AdminCompanyDetailPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminDiscountsPage } from './pages/admin/AdminDiscountsPage'
import { AdminEmailsPage } from './pages/admin/AdminEmailsPage'
import { AdminLicenseDetailPage } from './pages/admin/AdminLicenseDetailPage'
import { AdminLicensesPage } from './pages/admin/AdminLicensesPage'
import { AdminNewsPage } from './pages/admin/AdminNewsPage'
import { AdminOrderDetailPage } from './pages/admin/AdminOrderDetailPage'
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminTicketDetailPage } from './pages/admin/AdminTicketDetailPage'
import { AdminTicketsPage } from './pages/admin/AdminTicketsPage'
import { AdminUserDetailPage } from './pages/admin/AdminUserDetailPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyLinkPage } from './pages/auth/VerifyLinkPage'
import { UserDownloadPage } from './pages/user/UserDownloadPage'
import { UserLicenseDetailPage } from './pages/user/UserLicenseDetailPage'
import { UserLicensesPage } from './pages/user/UserLicensesPage'
import { UserNewsDetailPage } from './pages/user/UserNewsDetailPage'
import { UserNewsPage } from './pages/user/UserNewsPage'
import { UserOrderDetailPage } from './pages/user/UserOrderDetailPage'
import { UserOrdersPage } from './pages/user/UserOrdersPage'
import { UserProfilePage } from './pages/user/UserProfilePage'
import { UserShopPage } from './pages/user/UserShopPage'
import { UserTicketDetailPage } from './pages/user/UserTicketDetailPage'
import { UserTicketsPage } from './pages/user/UserTicketsPage'

function NotFoundPage() {
	return (
		<section className="section">
			<div className="container" style={{ maxWidth: 540 }}>
				<div className="card">
					<h1>404 — Nie znaleziono strony</h1>
					<p className="muted">Podany adres nie istnieje w portalu.</p>
					<Link to="/" className="btn btn-primary">
						Powrót na stronę główną
					</Link>
				</div>
			</div>
		</section>
	)
}

export function App() {
	return (
		<AuthProvider>
			<BrowserRouter>
				<Routes>

					<Route element={<PublicLayout />}>
						<Route path="/" element={<HomePage />} />
						<Route path="/news" element={<NewsListPage />} />
						<Route path="/news/:id" element={<NewsDetailPage />} />
						<Route path="/przykladowe-protokoly" element={<SampleProtocolsPage />} />
						<Route path="/umowa-licencyjna" element={<LicenseAgreementPage />} />
						<Route path="/login" element={<LoginPage />} />
						<Route path="/register" element={<RegisterPage />} />

						<Route path="/registration/verify/:linkToken" element={<VerifyLinkPage />} />
						<Route path="/verify-email/:linkToken" element={<VerifyLinkPage />} />
						<Route path="/forgot-password" element={<ForgotPasswordPage />} />
						<Route path="/reset-password" element={<ResetPasswordPage />} />
					</Route>

					<Route element={<ProtectedRoute />}>
						<Route path="/app" element={<UserLayout />}>

							<Route index element={<UserLicensesPage />} />
							<Route path="licenses" element={<UserLicensesPage />} />
							<Route path="licenses/:id" element={<UserLicenseDetailPage />} />
							<Route path="dane" element={<UserProfilePage />} />
							<Route path="profile" element={<UserProfilePage />} />
							<Route path="shop" element={<UserShopPage />} />
							<Route path="orders" element={<UserOrdersPage />} />
							<Route path="orders/:id" element={<UserOrderDetailPage />} />
							<Route path="download" element={<UserDownloadPage />} />
							<Route path="tickets" element={<UserTicketsPage />} />
							<Route path="tickets/:id" element={<UserTicketDetailPage />} />
							<Route path="updates" element={<UserNewsPage />} />
							<Route path="updates/:id" element={<UserNewsDetailPage />} />
							<Route path="news" element={<UserNewsPage />} />
							<Route path="news/:id" element={<UserNewsDetailPage />} />
						</Route>
					</Route>

					<Route element={<AdminRoute />}>
						<Route path="/admin" element={<AdminLayout />}>
							<Route index element={<AdminDashboardPage />} />
							<Route path="users" element={<AdminUsersPage />} />
							<Route path="users/:id" element={<AdminUserDetailPage />} />
							<Route path="companies" element={<AdminCompaniesPage />} />
							<Route path="companies/:id" element={<AdminCompanyDetailPage />} />
							<Route path="licenses" element={<AdminLicensesPage />} />
							<Route path="licenses/:id" element={<AdminLicenseDetailPage />} />
							<Route path="products" element={<AdminProductsPage />} />
							<Route path="orders" element={<AdminOrdersPage />} />
							<Route path="orders/:id" element={<AdminOrderDetailPage />} />
							<Route path="discounts" element={<AdminDiscountsPage />} />
							<Route path="news" element={<AdminNewsPage />} />
							<Route path="tickets" element={<AdminTicketsPage />} />
							<Route path="tickets/:id" element={<AdminTicketDetailPage />} />
							<Route path="emails" element={<AdminEmailsPage />} />
						</Route>
					</Route>

					<Route element={<PublicLayout />}>
						<Route path="*" element={<NotFoundPage />} />
					</Route>
				</Routes>
			</BrowserRouter>
		</AuthProvider>
	)
}

export default App
