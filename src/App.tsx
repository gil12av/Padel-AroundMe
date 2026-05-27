import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { DirectionProvider } from "@radix-ui/react-direction";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/hooks/use-theme";
import AppLayout from "@/components/AppLayout";
import ErrorBoundary from "@/components/ErrorBoundary";
import HomePage from "@/pages/HomePage";
import MapPage from "@/pages/MapPage";
import ClubsPage from "@/pages/ClubsPage";
import ClubDetailsPage from "@/pages/ClubDetailsPage";
import AddClubPage from "@/pages/AddClubPage";
import DevEnrichPage from "@/pages/DevEnrichPage";
import NotFound from "@/pages/NotFound";

// Sensible defaults for V1: cache reads for a minute, retry transient
// failures once, and don't refetch on window focus (we are not yet
// streaming live availability).
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <ThemeProvider>
  <QueryClientProvider client={queryClient}>
    <DirectionProvider dir="rtl">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ErrorBoundary>
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/clubs" element={<ClubsPage />} />
                <Route path="/clubs/:id" element={<ClubDetailsPage />} />
                <Route path="/admin/add-club" element={<AddClubPage />} />
                <Route path="/dev/enrich" element={<DevEnrichPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ErrorBoundary>
      </TooltipProvider>
    </DirectionProvider>
  </QueryClientProvider>
  </ThemeProvider>
);

export default App;
