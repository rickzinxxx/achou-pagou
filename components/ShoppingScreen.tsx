import React, { useState, useEffect, useRef } from 'react';
import { CartItem, Product, ProductSuggestion } from '../types';
import { getProductById } from '../services/productService';
import { fetchProductSuggestions } from '../services/geminiService';
import { TrashIcon, PlusIcon, MinusIcon, SparklesIcon, ShoppingBagIcon, CheckCircleIcon, CameraIcon } from './Icons';
import LoadingSpinner from './LoadingSpinner';

// @ts-ignore
const isBarcodeDetectorSupported = () => 'BarcodeDetector' in window;

const CartItemRow: React.FC<{ item: CartItem, onUpdateQuantity: (id: string, q: number) => void, onRemoveItem: (id: string) => void }> = ({ item, onUpdateQuantity, onRemoveItem }) => (
    <div className="flex items-center gap-3 bg-white p-3 rounded-lg shadow-sm">
        <img src={item.imageUrl} alt={item.name} className="w-14 h-14 rounded-md object-cover" />
        <div className="flex-grow">
            <h3 className="font-bold text-sm">{item.name}</h3>
            <p className="text-xs text-slate-500">R$ {item.price.toFixed(2)}</p>
        </div>
        <div className="flex items-center gap-1">
            <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="p-1 rounded-full bg-slate-200 hover:bg-slate-300">
                <MinusIcon className="w-3 h-3" />
            </button>
            <span className="w-6 text-center font-semibold text-sm">{item.quantity}</span>
            <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="p-1 rounded-full bg-slate-200 hover:bg-slate-300">
                <PlusIcon className="w-3 h-3" />
            </button>
        </div>
        <button onClick={() => onRemoveItem(item.id)} className="text-red-500 hover:text-red-700 ml-1">
            <TrashIcon className="w-4 h-4" />
        </button>
    </div>
);

interface ShoppingScreenProps {
    cartItems: CartItem[];
    totals: { subtotal: number; tax: number; total: number; };
    onAddToCart: (product: Product) => void;
    onUpdateQuantity: (productId: string, newQuantity: number) => void;
    onRemoveItem: (productId: string) => void;
    onCheckout: () => void;
}

const ShoppingScreen: React.FC<ShoppingScreenProps> = ({ cartItems, totals, onAddToCart, onUpdateQuantity, onRemoveItem, onCheckout }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);

    const showFeedback = (message: string, type: 'success' | 'error') => {
        setFeedback({ message, type });
        setTimeout(() => setFeedback(null), 2000);
    };

    const processBarcode = (scannedBarcode: string) => {
        const product = getProductById(scannedBarcode);
        if (product) {
            onAddToCart(product);
            showFeedback(`"${product.name}" adicionado.`, 'success');
        } else {
            showFeedback('Produto não encontrado.', 'error');
        }
    };

    useEffect(() => {
        if (!isBarcodeDetectorSupported()) {
            setCameraError('Seu navegador não suporta escaneamento de câmera.');
            return;
        }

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
                setCameraError('Não foi possível acessar a câmera. Verifique as permissões.');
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
                        processBarcode(barcodes[0].rawValue);
                        // Add a small delay before scanning again to prevent double scans
                        await new Promise(resolve => setTimeout(resolve, 2000));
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
    }, []);
    
    useEffect(() => {
        if (cartItems.length > 0) {
            setIsLoadingSuggestions(true);
            fetchProductSuggestions(cartItems)
                .then(setSuggestions)
                .catch(console.error)
                .finally(() => setIsLoadingSuggestions(false));
        } else {
            setSuggestions([]);
        }
    }, [cartItems]);

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Side: Camera Scanner */}
            <div className="flex-1 lg:max-w-3xl">
                <div className="bg-white p-4 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold text-slate-700 mb-3 flex items-center gap-2">
                        <CameraIcon className="w-6 h-6"/>
                        Escanear Produto
                    </h2>
                    <div className="relative w-full aspect-video bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center text-white">
                        <video ref={videoRef} className="w-full h-full object-cover" playsInline />
                        <div className="absolute inset-0 border-8 border-white/20 rounded-lg pointer-events-none"></div>
                        {cameraError && <div className="absolute bg-black/50 p-4 rounded-lg text-center">{cameraError}</div>}
                    </div>
                     {feedback && (
                        <div className={`mt-3 p-2 rounded-lg text-center text-sm font-semibold flex items-center justify-center gap-2 ${feedback.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                           <CheckCircleIcon className="w-5 h-5"/> {feedback.message}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Side: Cart */}
            <div className="w-full lg:w-[400px]">
                <div className="bg-white p-4 rounded-xl shadow-md sticky top-20">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">Seu Carrinho</h2>
                    {cartItems.length === 0 ? (
                        <div className="text-center py-10">
                            <ShoppingBagIcon className="w-16 h-16 mx-auto text-slate-300" />
                            <p className="mt-2 text-slate-500">Aponte a câmera para um código de barras para começar.</p>
                        </div>
                    ) : (
                        <>
                            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                                {cartItems.map(item => (
                                    <CartItemRow key={item.id} item={item} onUpdateQuantity={onUpdateQuantity} onRemoveItem={onRemoveItem} />
                                ))}
                            </div>
                            
                            {suggestions.length > 0 && (
                                <div className="mt-4 bg-green-50 border border-green-200 p-3 rounded-xl">
                                    <h3 className="font-bold text-md text-green-800 flex items-center gap-2 mb-2">
                                    <SparklesIcon className="w-5 h-5" />
                                    Sugestões
                                    </h3>
                                    <div className="space-y-1">
                                    {suggestions.map((s, i) => (
                                        <div key={i} className="p-2 bg-white rounded-lg">
                                            <p className="font-semibold text-sm">{s.productName}</p>
                                            <p className="text-xs text-slate-600">{s.reason}</p>
                                        </div>
                                    ))}
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2 mt-4 pt-4 border-t">
                                <div className="flex justify-between text-slate-600 text-sm">
                                    <span>Subtotal</span>
                                    <span className="font-medium">R$ {totals.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-600 text-sm">
                                    <span>Taxas</span>
                                    <span className="font-medium">R$ {totals.tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-slate-800 font-bold text-lg">
                                    <span>Total</span>
                                    <span>R$ {totals.total.toFixed(2)}</span>
                                </div>
                                <button
                                    onClick={onCheckout}
                                    className="w-full bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition shadow-lg mt-2"
                                >
                                    Finalizar Compra
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShoppingScreen;
