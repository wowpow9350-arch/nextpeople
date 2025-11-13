import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { AuthProvider } from "@/lib/auth";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import AccountRecovery from "@/pages/AccountRecovery";
import ProfileSetup from "@/pages/ProfileSetup";
import Matching from "@/pages/Matching";
import LikedMatches from "@/pages/LikedMatches";
import Conversations from "@/pages/Conversations";
import Chat from "@/pages/Chat";
import Lounge from "@/pages/Lounge";
import PostList from "@/pages/PostList";
import StoryList from "@/pages/StoryList";
import PostDetail from "@/pages/PostDetail";
import PostCreate from "@/pages/PostCreate";
import Search from "@/pages/Search";
import Shop from "@/pages/Shop";
import Profile from "@/pages/Profile";
import ProfileView from "@/pages/ProfileView";
import ReceivedInterests from "@/pages/ReceivedInterests";
import Notifications from "@/pages/Notifications";
import Settings from "@/pages/Settings";
import NotificationSettings from "@/pages/settings/NotificationSettings";
import PasswordChange from "@/pages/settings/PasswordChange";
import BlockContacts from "@/pages/settings/BlockContacts";
import Terms from "@/pages/settings/Terms";
import Notice from "@/pages/Notice";
import MatchingGuide from "@/pages/MatchingGuide";
import LoungeGuide from "@/pages/LoungeGuide";
import Inquiry from "@/pages/Inquiry";
import NotFound from "@/pages/not-found";
import TopNav from "@/components/TopNav";
import BottomNav from "@/components/BottomNav";
import { Plus } from "lucide-react";

function Router() {
  const [location, setLocation] = useLocation();
  
  const showBottomNav = 
    location === "/matching" || 
    location === "/liked" ||
    location === "/conversations" ||
    location.startsWith("/chat/");

  const showTopNav = 
    location === "/matching" || 
    location === "/liked" ||
    location === "/conversations" ||
    location.startsWith("/chat/") ||
    location.startsWith("/lounge") ||
    location.startsWith("/posts/") ||
    location.startsWith("/search") ||
    location.startsWith("/shop") ||
    location.startsWith("/profile") ||
    location.startsWith("/interests") ||
    location.startsWith("/notifications") ||
    location.startsWith("/settings") ||
    location.startsWith("/notice") ||
    location.startsWith("/matching-guide") ||
    location.startsWith("/lounge-guide") ||
    location.startsWith("/inquiry");

  const showFAB = 
    location === "/lounge" || 
    location.startsWith("/posts/celeb") ||
    location.startsWith("/posts/free");

  const getFABPath = () => {
    if (location === "/lounge" || location.startsWith("/posts/celeb")) {
      return "/posts/celeb/new";
    }
    if (location.startsWith("/posts/free")) {
      return "/posts/free/new";
    }
    return "/posts/celeb/new";
  };

  return (
    <>
      {showTopNav && <TopNav />}
      <div className={showBottomNav ? "pb-16" : ""}>
        <Switch>
          <Route path="/" component={Login} />
          <Route path="/register" component={Register} />
          <Route path="/account-recovery" component={AccountRecovery} />
          <Route path="/profile-setup" component={ProfileSetup} />
          <Route path="/matching" component={Matching} />
          <Route path="/liked" component={LikedMatches} />
          <Route path="/conversations" component={Conversations} />
          <Route path="/chat/:conversationId" component={Chat} />
          <Route path="/lounge" component={PostList} />
          <Route path="/posts/story" component={StoryList} />
          <Route path="/posts/:category" component={PostList} />
          <Route path="/posts/:category/new" component={PostCreate} />
          <Route path="/posts/:category/:postId" component={PostDetail} />
          <Route path="/search" component={Search} />
          <Route path="/shop" component={Shop} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/:userId" component={ProfileView} />
          <Route path="/interests" component={ReceivedInterests} />
          <Route path="/interests/received" component={ReceivedInterests} />
          <Route path="/notifications" component={Notifications} />
          <Route path="/settings" component={Settings} />
          <Route path="/settings/notifications" component={NotificationSettings} />
          <Route path="/settings/password" component={PasswordChange} />
          <Route path="/settings/block" component={BlockContacts} />
          <Route path="/settings/terms" component={Terms} />
          <Route path="/notice" component={Notice} />
          <Route path="/matching-guide" component={MatchingGuide} />
          <Route path="/lounge-guide" component={LoungeGuide} />
          <Route path="/inquiry" component={Inquiry} />
          <Route component={NotFound} />
        </Switch>
      </div>
      {showBottomNav && <BottomNav />}
      {showFAB && (
        <Button 
          size="icon"
          className="h-14 w-14 rounded-full shadow-lg bg-foreground hover:bg-foreground/90 text-background"
          style={{ position: 'fixed', bottom: '5rem', right: '1.25rem', zIndex: 50 }}
          onClick={() => setLocation(getFABPath())}
          data-testid="button-create-post-fab"
        >
          <Plus className="w-6 h-6" />
        </Button>
      )}
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
