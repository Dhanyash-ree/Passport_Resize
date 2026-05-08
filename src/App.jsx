import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import jsPDF from "jspdf";

export default function App() {
  const [image, setImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [copies, setCopies] = useState(1);

  // Save crop area
  const onCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  // Upload image
  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImage(imageUrl);
    }
  };

  // Create image object
  const createImage = (url) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.addEventListener("load", () => resolve(img));
      img.addEventListener("error", (error) => reject(error));
      img.src = url;
    });

  // Crop image
  const getCroppedImage = async () => {
    const img = await createImage(image);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      img,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    return canvas.toDataURL("image/jpeg");
  };

  // Generate PDF
  const generatePDF = async () => {
    if (!image) return;

    const croppedImage = await getCroppedImage();

    const pdf = new jsPDF("portrait", "mm", "a4");

    // REAL passport size
    const photoWidth = 35;
    const photoHeight = 45;

    let x = 10;
    let y = 10;

    for (let i = 0; i < copies; i++) {
      pdf.addImage(
        croppedImage,
        "JPEG",
        x,
        y,
        photoWidth,
        photoHeight
      );

      x += 40;

      // Move to next row
      if (x + photoWidth > 190) {
        x = 10;
        y += 50;
      }
    }

    pdf.save("passport-photo.pdf");

    // Reset after download
    setImage(null);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f5f5",
        padding: "30px",
        fontFamily: "Arial",
      }}
    >
      <div
        style={{
          maxWidth: "900px",
          margin: "0 auto",
          background: "#ffffff",
          borderRadius: "16px",
          padding: "30px",
          boxShadow: "0 0 20px rgba(0,0,0,0.08)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            marginBottom: "30px",
            fontSize: "42px",
            color: "#111",
          }}
        >
          Passport Photo PDF Generator
        </h1>

        {/* Upload */}
        <div style={{ textAlign: "center" }}>
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
          />
        </div>

        {image && (
          <>
            {/* Cropper */}
            <div
              style={{
                marginTop: "30px",
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "420px",
                  height: "420px",
                  background: "#f1f1f1",
                  borderRadius: "14px",
                  overflow: "hidden",
                  border: "2px solid #ddd",
                }}
              >
                <Cropper
                  image={image}
                  crop={crop}
                  zoom={zoom}
                  aspect={35 / 45}
                  cropSize={{ width: 240, height: 310 }}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                  showGrid={false}
                  style={{
                    cropAreaStyle: {
                      border: "3px solid #007bff",
                    },
                  }}
                />
              </div>
            </div>

            {/* Zoom */}
            <div
              style={{
                marginTop: "25px",
                textAlign: "center",
              }}
            >
              <label
                style={{
                  fontWeight: "bold",
                  marginRight: "10px",
                  fontSize: "18px",
                }}
              >
                Zoom
              </label>

              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                style={{
                  width: "250px",
                }}
              />
            </div>

            {/* Copies */}
            <div
              style={{
                marginTop: "20px",
                textAlign: "center",
              }}
            >
              <label
                style={{
                  fontWeight: "bold",
                  marginRight: "10px",
                  fontSize: "18px",
                }}
              >
                Copies
              </label>

              <input
                type="number"
                min="1"
                value={copies}
                onChange={(e) => setCopies(Number(e.target.value))}
                style={{
                  padding: "8px",
                  width: "80px",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                  fontSize: "16px",
                }}
              />
            </div>

            {/* Button */}
            <div
              style={{
                marginTop: "30px",
                textAlign: "center",
              }}
            >
              <button
                onClick={generatePDF}
                style={{
                  background: "#007bff",
                  color: "white",
                  border: "none",
                  padding: "14px 30px",
                  borderRadius: "10px",
                  fontSize: "18px",
                  cursor: "pointer",
                }}
              >
                Generate PDF
              </button>
            </div>

            {/* Note */}
            <p
              style={{
                textAlign: "center",
                marginTop: "15px",
                color: "#666",
                fontSize: "14px",
              }}
            >
              Images are not stored. Everything stays in your browser.
            </p>
          </>
        )}
      </div>
    </div>
  );
}