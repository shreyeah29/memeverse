"use client";

import { motion } from "framer-motion";
import { FLOATING_MEMES } from "@/lib/constants";

export function FloatingMemes() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {FLOATING_MEMES.map((meme, i) => (
        <motion.div
          key={i}
          className="absolute size-16 overflow-hidden rounded-xl border border-white/10 opacity-20 sm:size-20 md:size-24"
          style={{
            left: `${10 + (i * 15) % 80}%`,
            top: `${15 + (i * 12) % 70}%`,
          }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, i % 2 === 0 ? 5 : -5, 0],
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.3,
          }}
        >
          <img
            src={meme.src}
            alt={meme.alt}
            className="size-full object-cover"
          />
        </motion.div>
      ))}
    </div>
  );
}
