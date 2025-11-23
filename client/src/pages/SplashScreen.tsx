import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<"logo" | "transform" | "complete">("logo");

  useEffect(() => {
    // Phase 1: Logo pops for 1.5s
    const timer1 = setTimeout(() => {
      setPhase("transform");
    }, 1500);

    // Phase 2: Transform and display text for 1.8s
    const timer2 = setTimeout(() => {
      setPhase("complete");
    }, 3300);

    // Phase 3: Complete animation and move to login
    const timer3 = setTimeout(() => {
      onComplete();
    }, 4200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-background via-background to-background overflow-hidden">
      {/* Animated background glow orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(147, 51, 234, 0.4) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
          x: [-50, 50, -50],
          y: [-50, 50, -50],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <motion.div
        className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 158, 11, 0.35) 0%, transparent 70%)",
        }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.2, 0.5, 0.2],
          x: [50, -50, 50],
          y: [50, -50, 50],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
      />

      {/* Main splash content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="relative z-10 flex flex-col items-center justify-center"
      >
        {/* Logo - Phase 1: Pop */}
        <motion.div
          className="relative"
          initial={{ scale: 0, opacity: 0 }}
          animate={
            phase === "logo"
              ? {
                  scale: [0, 1.15, 1],
                  opacity: [0, 1, 1],
                }
              : phase === "transform"
              ? {
                  scale: 1,
                  opacity: 1,
                }
              : {
                  scale: 0.3,
                  opacity: 0,
                  y: -100,
                }
          }
          transition={{
            duration: phase === "logo" ? 0.8 : phase === "transform" ? 0.6 : 0.5,
            ease: "easeOut",
          }}
        >
          {/* Outer glow ring - animated */}
          <motion.div
            className="absolute inset-0 rounded-full blur-xl bg-gradient-to-r from-purple-500 via-purple-400 to-yellow-400"
            animate={
              phase === "logo"
                ? {
                    opacity: [0.4, 0.9, 0.7],
                    scale: [0.8, 1.2, 1],
                  }
                : {
                    opacity: 0.6,
                    scale: 1,
                  }
            }
            transition={{
              duration: phase === "logo" ? 0.8 : 0.4,
              ease: "easeOut",
            }}
            style={{
              width: "160px",
              height: "160px",
            }}
          />

          {/* Logo circle background with intense glow */}
          <motion.div
            className="relative w-40 h-40 rounded-full bg-gradient-to-br from-purple-600 to-purple-900 flex items-center justify-center border-2 border-purple-400/50 shadow-2xl"
            animate={{
              boxShadow:
                phase === "logo"
                  ? [
                      "0 0 30px rgba(147, 51, 234, 0.7), 0 0 60px rgba(245, 158, 11, 0.5)",
                      "0 0 50px rgba(147, 51, 234, 1), 0 0 100px rgba(245, 158, 11, 0.8), inset 0 0 30px rgba(147, 51, 234, 0.5)",
                      "0 0 30px rgba(147, 51, 234, 0.7), 0 0 60px rgba(245, 158, 11, 0.5)",
                    ]
                  : "0 0 40px rgba(147, 51, 234, 0.8), 0 0 80px rgba(245, 158, 11, 0.6)",
            }}
            transition={{
              duration: phase === "logo" ? 0.8 : 0.6,
              ease: "easeOut",
            }}
          >
            {/* Logo icon */}
            <motion.div
              animate={
                phase === "logo"
                  ? {
                      scale: [0.8, 1.2, 1],
                      rotate: [0, 180, 360],
                    }
                  : {
                      scale: 1,
                      rotate: 360,
                    }
              }
              transition={{
                duration: phase === "logo" ? 0.8 : 0.6,
                ease: "easeOut",
              }}
              className="text-6xl font-bold bg-gradient-to-r from-yellow-200 via-purple-200 to-yellow-300 bg-clip-text text-transparent drop-shadow-lg"
            >
              ⚡
            </motion.div>
          </motion.div>
        </motion.div>

        {/* App name - Phase 2: Slides in and glows */}
        <motion.div
          className="mt-16 text-center"
          initial={{ opacity: 0, y: 40 }}
          animate={
            phase === "transform" || phase === "complete"
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 40 }
          }
          transition={{
            duration: 0.6,
            ease: "easeOut",
          }}
        >
          <motion.h1
            className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-purple-300 to-yellow-400 bg-clip-text text-transparent"
            animate={
              phase === "transform"
                ? {
                    opacity: [0, 0.7, 1],
                    scale: [0.8, 1.05, 1],
                  }
                : phase === "complete"
                ? {
                    opacity: 1,
                    scale: 1,
                  }
                : {
                    opacity: 0,
                    scale: 0.8,
                  }
            }
            transition={{
              duration: phase === "transform" ? 0.8 : 0.4,
              ease: "easeOut",
            }}
          >
            Supply Chain Tracker
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-sm text-muted-foreground mt-3"
            animate={
              phase === "transform" || phase === "complete"
                ? { opacity: [0, 0.6, 0.8], y: [10, 0] }
                : { opacity: 0, y: 10 }
            }
            transition={{
              duration: 0.8,
              ease: "easeOut",
              delay: phase === "transform" ? 0.2 : 0,
            }}
          >
            Blockchain-Powered Logistics
          </motion.p>
        </motion.div>

        {/* Fade out on complete */}
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={phase === "complete" ? { opacity: 1 } : { opacity: 0 }}
          transition={{
            duration: 0.5,
            delay: 0.5,
          }}
          style={{
            background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.3))",
          }}
        />
      </motion.div>
    </div>
  );
}
