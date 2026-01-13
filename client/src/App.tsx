import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Category from "@/pages/Category";
import PostDetail from "@/pages/PostDetail";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import scribeLogo from "@assets/generated_images/book_icon_logo_for_scribe_blog_platform.png";

function Router() {
  return (
    <div className="flex flex-col min-h-screen font-sans">
      <Header />
      <main className="flex-grow">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/category/:category" component={Category} />
          <Route path="/post/:slug" component={PostDetail} />
          <Route path="/about" component={About} />
          <Route path="/contact" component={Contact} />
          <Route path="/subscribe">
            <div className="container mx-auto px-4 py-20 text-center">
              <h1 className="text-4xl font-serif font-bold mb-4">Subscribe</h1>
              <p className="text-muted-foreground max-w-md mx-auto">
                Stay updated with our latest stories and insights. Enter your email below to join our newsletter.
              </p>
              <div className="mt-8 max-w-md mx-auto flex gap-2">
                <input 
                  type="email" 
                  placeholder="your@email.com" 
                  className="flex-1 px-4 py-2 rounded-lg border bg-background"
                />
                <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90">
                  Join
                </button>
              </div>
            </div>
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  useEffect(() => {
    // Set favicon
    const link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
    if (link) {
      link.href = scribeLogo;
    }

    // Set canonical URL
    const canonical = document.getElementById("canonical-link") as HTMLLinkElement;
    if (canonical) {
      canonical.href = window.location.origin + window.location.pathname;
    }
  }, []);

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
