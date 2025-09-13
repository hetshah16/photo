import React, { useRef, useState } from "react";
import Webcam from "react-webcam";
import html2canvas from "html2canvas";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCamera, faDownload, faImage, faStar, faHeart } from "@fortawesome/free-solid-svg-icons";
import "./App.css";

const TEMPLATES = [
  {
    name: "Cute Pink",
    bg: "linear-gradient(135deg, #FED6E3 0%, #FFF6F6 100%)",
    border: "5px solid #ffaad9",
    shadow: "0 6px 24px #FED6E330",
    icon: faHeart,
  },
  {
    name: "Minimal White",
    bg: "#fff",
    border: "3px solid #f2e9ee",
    shadow: "0 4px 18px #edc7b723",
    icon: faCamera,
  },
  {
    name: "Retro Peach",
    bg: "linear-gradient(135deg,#ffd6ad 0%,#fffbea 100%)",
    border: "5px dashed #ffd6ad",
    shadow: "0 8px 30px #ffbb8035",
    icon: faStar,
  },
];

function App() {
  const [step, setStep] = useState(0);
  const [images, setImages] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [customText, setCustomText] = useState("");
  const [sticker, setSticker] = useState("");
  const webcamRef = useRef(null);
  const stripRef = useRef(null);

  // Photo capture or upload
  const capturePhoto = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (currentIdx < 3) {
      const newImages = [...images];
      newImages[currentIdx] = imageSrc;
      setImages(newImages);
      setCurrentIdx((idx) => idx + 1);
    }
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file && currentIdx < 3) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newImages = [...images];
        newImages[currentIdx] = event.target.result;
        setImages(newImages);
        setCurrentIdx((idx) => idx + 1);
      };
      reader.readAsDataURL(file);
    }
  };

  // Download as PNG
  const downloadStrip = async () => {
    if (stripRef.current) {
      const canvas = await html2canvas(stripRef.current, {useCORS:true, scale:2});
      const link = document.createElement("a");
      link.download = "photostrip.png";
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    }
  };

  // UI steps: 0 = welcome; 1 = capture/upload; 2 = customize
  return (
    <div className="app-bg">
      <div className="photobooth-container">
        <header className="pb-header fadein">
          <FontAwesomeIcon icon={faCamera} className="pb-icon pulse" />
          <h1>
            PinkieStrip <span className="subtitle">Photobooth</span>
          </h1>
        </header>

        <div className="pb-content">
          {step === 0 && (
            <div className="center fadein">
              <h2>Ready for fun photos?</h2>
              <p>
                Take <b>3</b> cute snaps or upload your best pics, then pick a strip style and decorate!
              </p>
              <button className="pb-btn" onClick={() => setStep(1)}>Start</button>
            </div>
          )}

          {step === 1 && (
            <div className="photo-capture slidein">
              <div className="cam-col">
                {currentIdx < 3 && (
                  <>
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/png"
                      width={180}
                      height={240}
                      videoConstraints={{ width: 180, height: 240, facingMode: "user" }}
                      className="webcam"
                    />
                    <button className="pb-btn cap-btn" onClick={capturePhoto}>
                      <FontAwesomeIcon icon={faCamera} /> Take Photo #{currentIdx+1}
                    </button>
                    <div>
                      <label htmlFor="upload" className="upload-lbl">
                        <FontAwesomeIcon icon={faImage}/> Upload
                      </label>
                      <input id="upload" type="file" accept="image/*"
                        style={{display:"none"}}
                        onChange={handleUpload}/>
                    </div>
                  </>
                )}
                {currentIdx >= 3 && (
                  <button className="pb-btn" onClick={() => setStep(2)}>
                    Next: Decorate!
                  </button>
                )}
                <div style={{marginTop: 24}}>
                  <button className="link-like" onClick={() => {
                    setCurrentIdx(0);
                    setImages([]);
                  }}>Retake All</button>
                </div>
              </div>
              <div className="preview-col">
                {/* Photostrip Preview */}
                <LivePreview
                  stripRef={stripRef}
                  images={[...images, ...Array(3-images.length).fill(null)]}
                  template={selectedTemplate}
                  customText={customText}
                  sticker={sticker}
                  readonly
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="customize-wrap fadein">
              <div className="customize-col">
                {/* Template options */}
                <h3>Choose a template:</h3>
                <div className="template-row">
                  {TEMPLATES.map((template) => (
                    <button
                      key={template.name}
                      className={
                        "tmpl-btn" +
                        (template === selectedTemplate ? " tmpl-active" : "")
                      }
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <span className="tmpl-icon">
                        <FontAwesomeIcon icon={template.icon} />
                      </span>
                      {template.name}
                    </button>
                  ))}
                </div>
                {/* Text input */}
                <h3>Caption your strip:</h3>
                <input
                  value={customText}
                  maxLength={22}
                  placeholder="e.g. BFFs Forever!"
                  onChange={(e) => setCustomText(e.target.value)}
                  className="pb-input"
                />
                {/* Stickers */}
                <h3>Sticker:</h3>
                <div className="sticker-row">
                  {["💖", "🌸", "🦋", "✨", "🎀", "💕"].map((stk) => (
                    <button key={stk} className={sticker===stk?"stk-selected":"stk-btn"} onClick={() => setSticker(stk)}>
                      {stk}
                    </button>
                  ))}
                  <button className={!sticker?"stk-selected":"stk-btn"} onClick={()=>setSticker("")}>None</button>
                </div>
                <button className="pb-btn" onClick={() => setStep(1)}>Back</button>
              </div>
              <div className="preview-col">
                <LivePreview
                  stripRef={stripRef}
                  images={images}
                  template={selectedTemplate}
                  customText={customText}
                  sticker={sticker}
                  readonly={false}
                />
                <button className="pb-btn download-btn" onClick={downloadStrip}>
                  <FontAwesomeIcon icon={faDownload}/> Download Photostrip
                </button>
              </div>
            </div>
          )}
        </div>
        <footer className="pb-footer fadein">
          <small>&copy; 2025 PinkieStrip · React Photobooth</small>
        </footer>
      </div>
    </div>
  );
}

// Photostrip preview
function LivePreview({stripRef, images, template, customText, sticker, readonly}) {
  return (
    <div
      className="strip-outer"
      style={{background: template.bg, boxShadow: template.shadow, border: template.border}}
      ref={stripRef}
    >
      <div className="strip-inner">
        {images.slice(0,3).map((img,idx)=>(
          <div className="photo-slot" key={idx}>
            {img ? <img src={img} alt={`snap${idx+1}`} className="strip-img" /> :
            <div className="img-placeholder">?</div>}
          </div>
        ))}
        <div className="strip-footer">
          {sticker && <span className="strip-sticker">{sticker}</span>}
          <span className="strip-text">{customText}</span>
        </div>
      </div>
    </div>
  );
}

export default App;
