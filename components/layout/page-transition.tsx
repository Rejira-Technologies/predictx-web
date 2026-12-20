"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface PageTransitionProps {
    children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
    const pathname = usePathname();
    const shouldReduce = useReducedMotion();

    // No exit animation: with mode="wait" an exit variant keeps the outgoing
    // page mounted — and clickable — after the URL has already changed.
    const variants = shouldReduce
        ? {
            initial: { opacity: 0 },
            animate: { opacity: 1 },
        }
        : {
            initial: { opacity: 0, scale: 0.98 },
            animate: { opacity: 1, scale: 1 },
        };

    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.div
                key={pathname}
                variants={variants}
                initial="initial"
                animate="animate"
                transition={{
                    duration: shouldReduce ? 0.1 : 0.25,
                    ease: "easeOut",
                }}
                style={{ minHeight: "100%", width: "100%" }}
            >
                {children}
            </motion.div>
        </AnimatePresence>
    );
}
