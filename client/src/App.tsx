import { Routes, Route } from 'react-router-dom';
import Nav from './components/Nav';
import Footer from './components/Footer';
import Home from './pages/Home';
import Search from './pages/Search';
import BusinessPage from './pages/Business';
import WriteReview from './pages/WriteReview';
import MapPage from './pages/MapPage';
import AddBusiness from './pages/AddBusiness';
import Login from './pages/Login';
import Register from './pages/Register';
import MyReviews from './pages/MyReviews';
import Claim from './pages/Claim';
import Admin from './pages/Admin';
import Terms from './pages/legal/Terms';
import Privacy from './pages/legal/Privacy';
import Guidelines from './pages/legal/Guidelines';

export default function App() {
  return (
    <div className="min-h-full flex flex-col bg-slate-50 text-slate-800">
      <Nav />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/business/:slug" element={<BusinessPage />} />
          <Route path="/business/:slug/review" element={<WriteReview />} />
          <Route path="/business/:slug/claim" element={<Claim />} />
          <Route path="/add-business" element={<AddBusiness />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/me" element={<MyReviews />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route
            path="*"
            element={<div className="p-16 text-center text-slate-500">Page not found</div>}
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
