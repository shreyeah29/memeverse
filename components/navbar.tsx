"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { APP_NAME } from "@/lib/constants";

export function Navbar() {
  return (
    <header className="fixed top-0 right-0 left-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-purple-600">
            <Sparkles className="size-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/#trending" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            Trending
          </Link>
          <Link href="/#actors" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            Actors
          </Link>
          <Link href="/#emotions" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            Emotions
          </Link>
          <Link href="/#how-it-works" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            How It Works
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/admin"
            className={buttonVariants({ variant: "outline", size: "sm", className: "hidden sm:inline-flex" })}
          >
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
