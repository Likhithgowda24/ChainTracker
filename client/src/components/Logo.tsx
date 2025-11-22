import logoImage from "@assets/generated_images/sct_logo_with_chain.png";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-20 w-20",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-3xl",
  };

  return (
    <div className="flex items-center gap-3">
      <img
        src={logoImage}
        alt="Supply Chain Tracker Logo"
        className={`${sizeClasses[size]} object-contain`}
      />
      {showText && (
        <span className={`font-bold ${textSizeClasses[size]} bg-gradient-to-r from-primary to-accent-foreground bg-clip-text text-transparent`}>
          Supply Chain Tracker
        </span>
      )}
    </div>
  );
}
