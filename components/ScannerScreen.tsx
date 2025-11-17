import React, { useState, useRef, useEffect } from 'react';
import { Product } from '../types';
import { getProductById, getAllProducts } from '../services/productService';
import { SearchIcon, PlusCircleIcon, CheckCircleIcon, CameraIcon, XMarkIcon } from './Icons';

interface ScannerScreenProps {
  onAddToCart: (product: Product) => void;
}

// @ts-ignore
const isBarcodeDetectorSupported = () => 'BarcodeDetector' in window;

const CameraScannerModal: React.FC<{
  onClose: () => void;
  onScanSuccess: (barcode: string) => void;
}> = ({ onClose, onScanSuccess }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let animationFrameId: number;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
          scanFrame();
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError('Não foi possível acessar a câmera. Verifique as permissões.');
      }
    };
    // @ts-ignore
    const barcodeDetector = new window.BarcodeDetector({
      formats: ['ean_13', 'upc_a', 'upc_e'] 
    });

    const scanFrame = async () => {
      if (videoRef.current?.readyState === videoRef.current?.HAVE_ENOUGH_DATA) {
        try {
          const barcodes = await barcodeDetector.detect(videoRef.current);
          if (barcodes.length > 0) {
            onScanSuccess(barcodes[0].rawValue);
            return; // Stop scanning after success
          }
        } catch (e) {
          console.error('Barcode detection failed:', e);
        }
      }
      animationFrameId = requestAnimationFrame(scanFrame);
    };

    startCamera();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
      <video ref={videoRef} className="w-full max-w-md h-auto rounded-2xl" playsInline />
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-end">
        <button onClick={onClose} className="bg-white/20 text-white rounded-full p-2 hover:bg-white/30">
          <XMarkIcon className="w-8 h-8"/>
        </button>
      </div>
      <div className="absolute bottom-10 text-white bg-black/50 p-3 rounded-lg text-center">
        {error ? <p className="text-red-400">{error}</p> : <p>Aponte a câmera para um código de barras.</p>}
      </div>
    </div>
  );
};

const ScannerScreen: React.FC<ScannerScreenProps> = ({ onAddToCart }) => {
  const [barcode, setBarcode] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [isCameraModalOpen, setCameraModalOpen] = useState(false);

  const showFeedback = (message: string, type: 'success' | 'error') => {
    setFeedback({ message, type });
    setTimeout(() => setFeedback(null), 3000);
  };

  const processBarcode = (scannedBarcode: string) => {
    const product = getProductById(scannedBarcode);
    if (product) {
      onAddToCart(product);
      showFeedback(`"${product.name}" adicionado ao carrinho.`, 'success');
      return true;
    } else {
      showFeedback('Produto não encontrado.', 'error');
      return false;
    }
  }

  const handleScanSuccess = (scannedBarcode: string) => {
    setCameraModalOpen(false);
    processBarcode(scannedBarcode);
  };
  
  const handleManualAdd = (product: Product) => {
    onAddToCart(product);
    showFeedback(`"${product.name}" adicionado ao carrinho.`, 'success');
  }

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcode) return;
    if (processBarcode(barcode.trim())) {
      setBarcode('');
    }
  };
  
  const handleOpenCamera = () => {
    if (!isBarcodeDetectorSupported()) {
        showFeedback('Seu navegador não suporta escaneamento de câmera.', 'error');
        return;
    }
    setCameraModalOpen(true);
  }

  return (
    <>
    {isCameraModalOpen && <CameraScannerModal onClose={() => setCameraModalOpen(false)} onScanSuccess={handleScanSuccess} />}
    <div className="flex flex-col gap-6">
      <div className="text-center p-6 bg-white rounded-xl shadow-md">
        <h2 className="text-2xl font-bold text-slate-700 mb-4">Escanear Produto</h2>
        <p className="text-slate-500 mb-6">Use a câmera para escanear ou adicione um produto da lista abaixo.</p>
        <div className="flex flex-col gap-3">
            <button
              onClick={handleOpenCamera}
              className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-lg flex items-center justify-center gap-3 hover:bg-green-700 transition-all shadow-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
            >
              <CameraIcon className="w-6 h-6" />
              <span>Escanear com a Câmera</span>
            </button>
        </div>
      </div>

      <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
        <div className="relative flex-grow">
          <input
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="Ou digite o código de barras"
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:outline-none transition"
          />
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        </div>
        <button type="submit" className="bg-slate-700 text-white px-4 rounded-lg hover:bg-slate-800 transition">
          Adicionar
        </button>
      </form>

      {feedback && (
        <div className={`p-3 rounded-lg text-center ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {feedback.message}
        </div>
      )}
      
      <div>
        <h3 className="text-xl font-bold text-slate-700 mb-4">Produtos Disponíveis</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {getAllProducts().map(product => (
            <div key={product.id} className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center text-center">
              <img src={product.imageUrl} alt={product.name} className="w-24 h-24 object-cover rounded-lg mb-4" />
              <h4 className="font-semibold text-sm flex-grow">{product.name}</h4>
              <p className="text-slate-500 text-sm mb-2">R$ {product.price.toFixed(2)}</p>
              <button onClick={() => handleManualAdd(product)} className="text-green-600 hover:text-green-800 transition">
                 <PlusCircleIcon className="w-8 h-8"/>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
    </>
  );
};

export default ScannerScreen;
