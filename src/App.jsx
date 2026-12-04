import { Suspense, lazy } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, Guard } from './shared/AuthContext';
import { configured } from './shared/supabase';
import { Empty, Loading } from './shared/lib';
import { Footer, Header } from './shared/Header';
import Lightbox from './shared/Lightbox';
import { Home } from './public/Home';

const page = (loader, name) => lazy(() => loader().then((m) => ({ default: name ? m[name] : m.default })));

const List = page(() => import('./public/CatererList'), 'List');
const Profile = page(() => import('./public/CatererProfile'), 'Profile');
const Gallery = page(() => import('./public/CatererGallery'), 'Gallery');
const Pkg = page(() => import('./public/PackageDetail'), 'Pkg');
const Compare = page(() => import('./public/Compare'), 'Compare');
const PackageCompare = page(() => import('./public/PackageCompare'), 'PackageCompare');
const Saved = page(() => import('./public/Saved'), 'Saved');
const Signup = page(() => import('./auth/Signup'), 'Signup');
const Login = page(() => import('./auth/Login'), 'Login');
const ResetPassword = page(() => import('./auth/ResetPassword'), 'ResetPassword');
const Privacy = page(() => import('./public/Privacy'), 'Privacy');
const Inquire = page(() => import('./customer/SendInquiry'), 'Inquire');
const Sent = page(() => import('./customer/InquirySent'), 'Sent');
const My = page(() => import('./customer/MyInquiries'), 'My');
const InquiryDetail = page(() => import('./customer/InquiryDetail'), 'InquiryDetail');
const Notes = page(() => import('./customer/Notifications'), 'Notes');
const Owner = page(() => import('./owner/OwnerLayout'));
const Overview = page(() => import('./owner/Dashboard'), 'Overview');
const OwnerInquiries = page(() => import('./owner/Inquiries'), 'OwnerInquiries');
const RespondInquiry = page(() => import('./owner/RespondInquiry'), 'RespondInquiry');
const Availability = page(() => import('./owner/Availability'), 'Availability');
const Packages = page(() => import('./owner/Packages'), 'Packages');
const PackageEditor = page(() => import('./owner/PackageEditor'), 'PackageEditor');
const ProfileTab = page(() => import('./owner/BusinessProfile'), 'ProfileTab');
const OwnerNotes = page(() => import('./owner/OwnerNotifications'), 'OwnerNotes');
const NotFound = () => (
  <Empty>
    <h3 className="h3">Page not found</h3>
    <p className="mut">
      The page you are looking for does not exist. <Link to="/">Go home</Link>
    </p>
  </Empty>
);
export default function App() {
  const loc = useLocation();
  const workspace = loc.pathname.startsWith('/owner');
  if (!configured)
    return (
      <Empty>
        Copy <b>.env.example</b> to <b>.env</b> and set your Supabase URL and anon key, then restart{' '}
        <b>npm run dev</b>.
      </Empty>
    );
  const cust = (el) => <Guard role="Customer">{el}</Guard>;
  return (
    <AuthProvider>
      <Lightbox />
      {!workspace && <Header />}
      <Suspense fallback={<Loading />}>
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/caterers" element={<List />} />
        <Route path="/caterer/:id" element={<Profile />} />
        <Route path="/caterer/:id/gallery" element={<Gallery />} />
        <Route path="/package/:id" element={<Pkg />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/compare/packages" element={<PackageCompare />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/inquire/:id" element={cust(<Inquire />)} />
        <Route path="/inquire/sent/:ref" element={cust(<Sent />)} />
        <Route path="/my" element={cust(<My />)} />
        <Route path="/my/:ref" element={cust(<InquiryDetail />)} />
        <Route path="/notes" element={cust(<Notes />)} />
        <Route
          path="/owner"
          element={
            <Guard role="Caterer Owner">
              <Owner />
            </Guard>
          }
        >
          <Route index element={<Overview />} />
          <Route path="inq" element={<OwnerInquiries />} />
          <Route path="inq/:ref" element={<RespondInquiry />} />
          <Route path="av" element={<Availability />} />
          <Route path="pk" element={<Packages />} />
          <Route path="pk/:id" element={<PackageEditor />} />
          <Route path="pf" element={<ProfileTab />} />
          <Route path="nt" element={<OwnerNotes />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
      {!workspace && <Footer />}
    </AuthProvider>
  );
}
