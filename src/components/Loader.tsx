import React from "react";
import { motion } from "framer-motion";

export const Loader: React.FC<{ size?: "sm" | "md" | "lg"; fullScreen?: boolean }> = ({ size = "md", fullScreen = false }) => {
  const containerClasses = fullScreen 
    ? "fixed inset-0 bg-neutral-950/90 backdrop-blur-md z-50 flex flex-col justify-center items-center"
    : "flex flex-col justify-center items-center p-8";

  const dotSizes = {
    sm: "w-2 h-2",
    md: "w-3.5 h-3.5",
    lg: "w-5 h-5"
  };

  return (
    <div className={containerClasses}>
      <div className="relative flex space-x-2">
        {[0, 1, 2].map((index) => (
          <motion.span
            key={index}
            className={`${dotSizes[size]} bg-emerald-400 rounded-full shadow-[0_0_12px_#00ff88]`}
            initial={{ y: 0 }}
            animate={{
              y: [-8, 8, -8]
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.2
            }}
          />
        ))}
      </div>
      {fullScreen && (
        <motion.p 
          className="text-neutral-400 text-sm font-mono mt-6 tracking-widest text-[#00ff88]"
          initial={{ opacity: 0.3 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
        >
          CARREGANDO PH BET...
        </motion.p>
      )}
    </div>
  );
};
