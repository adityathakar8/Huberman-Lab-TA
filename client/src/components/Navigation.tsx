import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { BrainCircuit, Search, Mic2, LayoutGrid } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home", icon: LayoutGrid },
    { href: "/episodes", label: "Episodes", icon: Search },
    { href: "/chat", label: "AI Assistant", icon: Mic2 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border/50 bg-background/80 backdrop-blur-lg md:static md:w-64 md:border-r md:border-t-0 md:bg-secondary/30 md:min-h-screen md:flex md:flex-col">
      <div className="flex items-center p-4 md:p-6 md:mb-6">
        <BrainCircuit className="h-8 w-8 text-primary mr-3" />
        <span className="text-xl font-bold font-display tracking-tight hidden md:block">
          Huberman AI
        </span>
      </div>

      <div className="flex justify-around md:flex-col md:justify-start md:px-4 md:space-y-2">
        {links.map((link) => {
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex flex-col md:flex-row items-center p-3 rounded-xl transition-all duration-200 cursor-pointer",
                  isActive
                    ? "text-primary bg-primary/5 font-semibold md:bg-white md:shadow-sm"
                    : "text-muted-foreground hover:text-primary hover:bg-black/5"
                )}
              >
                <link.icon className={cn("h-6 w-6 md:mr-3", isActive ? "stroke-[2.5px]" : "stroke-[2px]")} />
                <span className="text-[10px] md:text-sm mt-1 md:mt-0 font-medium">
                  {link.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="hidden md:block mt-auto p-6 text-xs text-muted-foreground">
        <p>Expert knowledge distilled by AI.</p>
        <p className="mt-2">© 2024</p>
      </div>
    </nav>
  );
}
