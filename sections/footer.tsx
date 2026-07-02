"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

const MARQUEE_ITEMS = [
  "Telugu Memes", "Reaction Images", "AI Search", "Brahmanandam",
  "Pawan Kalyan", "Savage Reactions", "Funny Templates", "MemeSense",
];

export function Marquee() {
  return (
    <div className="overflow-hidden border-y border-white/5 bg-muted/20 py-4">
      <motion.div
        className="flex gap-8 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
          <span key={i} className="flex items-center gap-8 text-sm font-medium text-muted-foreground">
            {item}
            <Sparkles className="size-3 text-purple-500" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-purple-600">
                <Sparkles className="size-4 text-white" />
              </div>
              <span className="text-lg font-bold">{APP_NAME}</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm text-muted-foreground">
              AI-powered meme search for every situation. Find the perfect Telugu
              meme template with natural language.
            </p>
          </div>

          <div>
            <h4 className="font-semibold">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#trending" className="hover:text-foreground">Trending</Link></li>
              <li><Link href="/#actors" className="hover:text-foreground">Actors</Link></li>
              <li><Link href="/#emotions" className="hover:text-foreground">Emotions</Link></li>
              <li><Link href="/favorites" className="hover:text-foreground">Favorites</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Coming Soon</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Meme Generator</li>
              <li>GIF Support</li>
              <li>WhatsApp Share</li>
              <li>Multi-language</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/5 pt-6 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} {APP_NAME}. Built with AI.
        </div>
      </div>
    </footer>
  );
}
