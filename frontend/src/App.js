import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import DestinationsPage from "./pages/DestinationsPage";
import HostelDetailPage from "./pages/HostelDetailPage";
import ExperiencesPage from "./pages/ExperiencesPage";
import StoriesPage from "./pages/StoriesPage";
import AboutPage from "./pages/AboutPage";
import BookingConfirmationPage from "./pages/BookingConfirmationPage";
import "@/App.css";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-white flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/destinations" element={<DestinationsPage />} />
              <Route path="/hostels/:id" element={<HostelDetailPage />} />
              <Route path="/experiences" element={<ExperiencesPage />} />
              <Route path="/stories" element={<StoriesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/booking/confirmation/:id" element={<BookingConfirmationPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
