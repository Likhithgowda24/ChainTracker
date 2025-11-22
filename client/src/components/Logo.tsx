import logoImage from "@assets/generated_images/blockchain_supply_chain_logo.png";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-24 w-24",
  };

  const textSizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <img
          src={logoImage}
          alt="Supply Chain Tracker Logo"
          className={`${sizeClasses[size]} object-contain drop-shadow-lg hover-elevate`}
        />
      </div>
      {showText && (
        <div className="flex flex-col gap-0.5">
          <span className={`font-bold ${textSizeClasses[size]} bg-gradient-to-r from-primary via-purple-500 to-accent bg-clip-text text-transparent`}>
            Supply Chain
          </span>
          <span className={`font-semibold text-xs tracking-widest bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent`}>
            TRACKER
          </span>
        </div>
      )}
    </div>
  );
}
