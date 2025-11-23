import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Crop, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";

interface ImageCropperProps {
  imageSrc: string;
  onCrop: (croppedImage: string) => void;
  onClose: () => void;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function ImageCropper({ imageSrc, onCrop, onClose }: ImageCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [cropArea, setCropArea] = useState<CropArea>({ x: 0, y: 0, width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragHandle, setDragHandle] = useState<string | null>(null);
  const [gridType, setGridType] = useState<"rule-of-thirds" | "grid-3x3" | "grid-4x4">("rule-of-thirds");

  // Load image and initialize crop area
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 500;
      const maxHeight = 400;
      const scale = Math.min(maxWidth / img.width, maxHeight / img.height);
      const displayWidth = img.width * scale;
      const displayHeight = img.height * scale;

      setImageDimensions({ width: displayWidth, height: displayHeight });
      setCropArea({
        x: displayWidth * 0.1,
        y: displayHeight * 0.1,
        width: displayWidth * 0.8,
        height: displayHeight * 0.8,
      });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const handleMouseDown = (e: React.MouseEvent, handle: string) => {
    e.preventDefault();
    setIsDragging(true);
    setDragHandle(handle);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !dragHandle || !containerRef.current || !imageDimensions) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const minSize = 50;
    const maxWidth = imageDimensions.width;
    const maxHeight = imageDimensions.height;

    if (dragHandle === "move") {
      const newX = Math.max(0, Math.min(x - cropArea.width / 2, maxWidth - cropArea.width));
      const newY = Math.max(0, Math.min(y - cropArea.height / 2, maxHeight - cropArea.height));
      setCropArea((prev) => ({ ...prev, x: newX, y: newY }));
    } else {
      const newArea = { ...cropArea };

      if (dragHandle.includes("n")) {
        const newY = Math.max(0, Math.min(y, cropArea.y + cropArea.height - minSize));
        newArea.height = cropArea.y + cropArea.height - newY;
        newArea.y = newY;
      }
      if (dragHandle.includes("s")) {
        newArea.height = Math.max(minSize, Math.min(y - cropArea.y, maxHeight - cropArea.y));
      }
      if (dragHandle.includes("w")) {
        const newX = Math.max(0, Math.min(x, cropArea.x + cropArea.width - minSize));
        newArea.width = cropArea.x + cropArea.width - newX;
        newArea.x = newX;
      }
      if (dragHandle.includes("e")) {
        newArea.width = Math.max(minSize, Math.min(x - cropArea.x, maxWidth - cropArea.x));
      }

      setCropArea(newArea);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragHandle(null);
  };

  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current) return;

    const img = new Image();
    img.onload = () => {
      const scaleX = img.width / (imageDimensions?.width || 1);
      const scaleY = img.height / (imageDimensions?.height || 1);

      const canvas = canvasRef.current;
      if (!canvas) return;

      const cropWidth = cropArea.width * scaleX;
      const cropHeight = cropArea.height * scaleY;
      const cropX = cropArea.x * scaleX;
      const cropY = cropArea.y * scaleY;

      canvas.width = cropWidth;
      canvas.height = cropHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      const croppedImage = canvas.toDataURL("image/jpeg", 0.95);
      onCrop(croppedImage);
    };
    img.src = imageSrc;
  };

  const resetCrop = () => {
    if (!imageDimensions) return;
    setCropArea({
      x: imageDimensions.width * 0.1,
      y: imageDimensions.height * 0.1,
      width: imageDimensions.width * 0.8,
      height: imageDimensions.height * 0.8,
    });
  };

  const renderGrid = () => {
    if (!imageDimensions) return null;

    const lines = [];
    const { width, height } = imageDimensions;

    if (gridType === "rule-of-thirds") {
      // Draw 2 vertical and 2 horizontal lines for rule of thirds
      for (let i = 1; i <= 2; i++) {
        lines.push(
          <line
            key={`v${i}`}
            x1={width / 3 * i}
            y1="0"
            x2={width / 3 * i}
            y2={height}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1"
          />,
          <line
            key={`h${i}`}
            x1="0"
            y1={height / 3 * i}
            x2={width}
            y2={height / 3 * i}
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1"
          />
        );
      }
    } else if (gridType === "grid-3x3") {
      for (let i = 1; i <= 2; i++) {
        lines.push(
          <line
            key={`v${i}`}
            x1={width / 3 * i}
            y1="0"
            x2={width / 3 * i}
            y2={height}
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
          />,
          <line
            key={`h${i}`}
            x1="0"
            y1={height / 3 * i}
            x2={width}
            y2={height / 3 * i}
            stroke="rgba(255, 255, 255, 0.2)"
            strokeWidth="1"
          />
        );
      }
    } else if (gridType === "grid-4x4") {
      for (let i = 1; i <= 3; i++) {
        lines.push(
          <line
            key={`v${i}`}
            x1={width / 4 * i}
            y1="0"
            x2={width / 4 * i}
            y2={height}
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />,
          <line
            key={`h${i}`}
            x1="0"
            y1={height / 4 * i}
            x2={width}
            y2={height / 4 * i}
            stroke="rgba(255, 255, 255, 0.15)"
            strokeWidth="1"
          />
        );
      }
    }

    return lines;
  };

  if (!imageDimensions) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      >
        <Card className="p-8">
          <p className="text-muted-foreground">Loading image...</p>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
    >
      <Card className="w-full max-w-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Crop Image</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-cropper"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="space-y-3">
          {/* Grid Type Selection */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={gridType === "rule-of-thirds" ? "default" : "outline"}
              onClick={() => setGridType("rule-of-thirds")}
              data-testid="button-grid-rule-of-thirds"
            >
              Rule of Thirds
            </Button>
            <Button
              size="sm"
              variant={gridType === "grid-3x3" ? "default" : "outline"}
              onClick={() => setGridType("grid-3x3")}
              data-testid="button-grid-3x3"
            >
              3x3 Grid
            </Button>
            <Button
              size="sm"
              variant={gridType === "grid-4x4" ? "default" : "outline"}
              onClick={() => setGridType("grid-4x4")}
              data-testid="button-grid-4x4"
            >
              4x4 Grid
            </Button>
          </div>

          {/* Crop Preview with Grid */}
          <div
            ref={containerRef}
            className="relative bg-black rounded-lg overflow-hidden inline-block"
            style={{
              width: imageDimensions.width,
              height: imageDimensions.height,
              cursor: dragHandle ? "grabbing" : "grab",
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <img
              ref={imageRef}
              src={imageSrc}
              alt="Crop preview"
              style={{
                width: imageDimensions.width,
                height: imageDimensions.height,
                display: "block",
              }}
              data-testid="img-crop-preview"
            />

            {/* Grid Overlay */}
            <svg
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: imageDimensions.width,
                height: imageDimensions.height,
              }}
              data-testid="svg-grid"
            >
              {renderGrid()}
            </svg>

            {/* Darken outside crop area */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: imageDimensions.width,
                height: imageDimensions.height,
                pointerEvents: "none",
              }}
            >
              {/* Top */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: cropArea.y,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                }}
              />
              {/* Bottom */}
              <div
                style={{
                  position: "absolute",
                  top: cropArea.y + cropArea.height,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                }}
              />
              {/* Left */}
              <div
                style={{
                  position: "absolute",
                  top: cropArea.y,
                  left: 0,
                  width: cropArea.x,
                  height: cropArea.height,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                }}
              />
              {/* Right */}
              <div
                style={{
                  position: "absolute",
                  top: cropArea.y,
                  left: cropArea.x + cropArea.width,
                  right: 0,
                  height: cropArea.height,
                  backgroundColor: "rgba(0, 0, 0, 0.7)",
                }}
              />
            </div>

            {/* Crop Box Border */}
            <div
              style={{
                position: "absolute",
                top: cropArea.y,
                left: cropArea.x,
                width: cropArea.width,
                height: cropArea.height,
                border: "2px solid #3b82f6",
                boxSizing: "border-box",
                cursor: "grab",
              }}
              onMouseDown={(e) => handleMouseDown(e, "move")}
              data-testid="div-crop-area"
            >
              {/* Corner and Edge Handles */}
              {[
                { name: "nw", top: -6, left: -6, cursor: "nwse-resize" },
                { name: "n", top: -6, left: "50%", cursor: "ns-resize", transform: "translateX(-50%)" },
                { name: "ne", top: -6, right: -6, cursor: "nesw-resize" },
                { name: "w", top: "50%", left: -6, cursor: "ew-resize", transform: "translateY(-50%)" },
                { name: "e", top: "50%", right: -6, cursor: "ew-resize", transform: "translateY(-50%)" },
                { name: "sw", bottom: -6, left: -6, cursor: "nesw-resize" },
                { name: "s", bottom: -6, left: "50%", cursor: "ns-resize", transform: "translateX(-50%)" },
                { name: "se", bottom: -6, right: -6, cursor: "nwse-resize" },
              ].map((handle) => (
                <div
                  key={handle.name}
                  style={{
                    position: "absolute",
                    top: handle.top,
                    left: handle.left,
                    right: handle.right,
                    bottom: handle.bottom,
                    width: 12,
                    height: 12,
                    backgroundColor: "#3b82f6",
                    border: "1px solid white",
                    borderRadius: "2px",
                    cursor: handle.cursor,
                    transform: handle.transform as any,
                    zIndex: 10,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, handle.name)}
                  data-testid={`handle-${handle.name}`}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={resetCrop}
              data-testid="button-reset-crop"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-crop"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={applyCrop}
              className="flex-1"
              data-testid="button-apply-crop"
            >
              <Crop className="w-4 h-4 mr-2" />
              Apply Crop
            </Button>
          </div>
        </div>

        {/* Hidden canvas for cropping */}
        <canvas ref={canvasRef} style={{ display: "none" }} />
      </Card>
    </motion.div>
  );
}
