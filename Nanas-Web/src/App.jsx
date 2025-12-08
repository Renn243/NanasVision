import { useState, useRef, useEffect } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import bg from "./assets/bg.png";
import Pineapple from "./assets/pineapple.svg";

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [flipped, setFlipped] = useState([false, false, false]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);

      if (selectedFile.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreview(reader.result);
        };
        reader.readAsDataURL(selectedFile);
      } else {
        setPreview(null);
      }

      setResult(null);
    }
  };

  const handleFlip = (index) => {
    setFlipped((prev) => {
      const newFlipped = [...prev];
      newFlipped[index] = !newFlipped[index];
      return newFlipped;
    });
  };

  const handleDetect = async () => {
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
      setResult({ success: false, error: 'Gagal melakukan deteksi' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
  };

  const itemsRef = useRef([]);

  useEffect(() => {
    const objects = [
      { x: 50, y: 50, dx: 1.7, dy: 1.3, r: 0, dr: 1 },
      { x: 200, y: 120, dx: -1.4, dy: 1.5, r: 0, dr: 0.8 },
      { x: 400, y: 280, dx: 1.3, dy: -1.7, r: 0, dr: -0.9 },
      { x: 300, y: 380, dx: -1.6, dy: -1.1, r: 0, dr: 1.2 },
    ];

    const animate = () => {
      objects.forEach((obj, i) => {
        obj.x += obj.dx;
        obj.y += obj.dy;
        obj.r += obj.dr;

        if (obj.x <= 0 || obj.x >= window.innerWidth - 120) obj.dx *= -1;
        if (obj.y <= 0 || obj.y >= window.innerHeight - 120) obj.dy *= -1;

        if (itemsRef.current[i]) {
          itemsRef.current[i].style.transform =
            `translate(${obj.x}px, ${obj.y}px) rotate(${obj.r}deg)`;
        }
      });

      requestAnimationFrame(animate);
    };

    animate();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-yellow-200 p-6 relative overflow-hidden">
      {[0, 1, 2, 3].map((_, i) => (
        <img
          key={i}
          ref={(el) => (itemsRef.current[i] = el)}
          src={bg}
          alt=""
          className="w-28 h-28 object-contain opacity-20 absolute pointer-events-none select-none"
          style={{ willChange: "transform" }}
        />
      ))}

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="relative bg-gray-100 rounded-2xl shadow-xl p-8">
          <div className="mb-8">
            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-center w-full mb-4">
                {flipped.map((isFlipped, index) => (
                  <img
                    key={index}
                    src={Pineapple}
                    alt="nanas icon"
                    className={`w-10 h-10 transform transition duration-500 ${isFlipped ? "scale-x-[-1]" : ""
                      }`}
                    onMouseEnter={() => handleFlip(index)}
                  />
                ))}
              </div>

              <h1 className="text-4xl font-bold text-gray-800 mb-2 relative inline-block">
                <span className="text-yellow-500 relative z-10">Nanas</span>
                Vision
              </h1>
              <p className="text-gray-600">
                Estimasi jumlah tanaman nanas
              </p>
            </div>

            {/* Upload */}
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Upload File
            </h3>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-yellow-500 transition-colors">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                accept="image/*"
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="w-12 h-12 text-gray-400 mb-3" />
                <span className="text-sm text-gray-600 mb-1">
                  Input gambar tanaman nanas
                </span>
                <span className="text-xs text-gray-500">
                  PNG, JPG, JPEG
                </span>
              </label>
            </div>
          </div>

          {/* Preview section */}
          {file && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">
                Preview
              </h3>
              <div className="bg-gray-50 rounded-xl p-4">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-64 mx-auto rounded-lg shadow-md"
                  />
                ) : (
                  <div className="flex items-center justify-center py-8">
                    <FileText className="w-16 h-16 text-gray-400" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Button detect */}
          <div className="flex gap-3 mb-8">
            <button
              onClick={handleDetect}
              disabled={!file || loading}
              className="flex-1 bg-yellow-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                </>
              ) : (
                <>
                  Deteksi
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Detect result section */}
          {result && (
            <div className="border-t-2 border-gray-200 pt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                {result.message === "success" ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-500 mr-2" />
                    Hasil Deteksi
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-6 h-6 text-red-500 mr-2" />
                    Error
                  </>
                )}
              </h3>

              {result.message === "success" ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center bg-gradient-to-r from-yellow-100 to-yellow-200 rounded-2xl p-4 space-x-3 shadow-md">
                    <img
                      src={Pineapple}
                      className="w-10 h-10 animate-bounce-slow"
                      alt="nanas icon"
                    />

                    <p className="text-lg font-bold text-gray-800">
                      Total Nanas: <span className="text-yellow-500">{result.total}</span>
                    </p>
                  </div>


                  <img
                    src={`data:image/jpeg;base64,${result.image_result}`}
                    alt="Detected Result"
                    className="rounded-xl shadow-md w-full"
                  />
                </div>
              ) : (
                <div className="inline-flex items-center space-x-2 bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 max-w-md shadow-sm">
                  <span>{result.error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App
