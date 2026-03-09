"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/submit-complaint", label: "Submit" },
  { href: "/cases", label: "Cases" },
  { href: "/analytics", label: "Analytics" },
  { href: "/polls", label: "Polls" },
  { href: "/impact", label: "Impact Hub" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/dashboard" className="text-xl font-black tracking-tight">
          NeoConnect
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          {user &&
            navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium",
                  pathname === item.href ? "bg-primary text-primary-foreground" : "hover:bg-accent"
                )}
              >
                {item.label}
              </Link>
            ))}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm md:inline">{user.name} ({user.role})</span>
              <Button variant="outline" size="sm" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Link href="/login" className="text-sm font-semibold">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
