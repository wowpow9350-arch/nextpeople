import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AccountRecovery from "@/pages/AccountRecovery";
import ProfileSetup from "@/pages/ProfileSetup";
import Matching from "@/pages/Matching";
import Conversations from "@/pages/Conversations";
import Chat from "@/pages/Chat";
import NotFound from "@/pages/not-found";
import BottomNav from "@/components/BottomNav";

function Router() {
  const [location] = useLocation();
  
  const showBottomNav = 
    location === "/matching" || 
    location === "/conversations" ||
    location.startsWith("/chat/");

  return (
    <>
      <div className={showBottomNav ? "pb-16" : ""}>
        <Switch>
          <Route path="/" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/account-recovery" component={AccountRecovery} />
          <Route path="/profile-setup" component={ProfileSetup} />
          <Route path="/matching" component={Matching} />
          <Route path="/conversations" component={Conversations} />
          <Route path="/chat/:conversationId" component={Chat} />
          <Route component={NotFound} />
        </Switch>
      </div>
      {showBottomNav && <BottomNav />}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
