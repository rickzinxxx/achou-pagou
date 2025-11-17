import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Order } from '../types';
import { CheckCircleIcon } from './Icons';

interface ConfirmationScreenProps {
  order: Order;
  onNewPurchase: () => void;
}

const ConfirmationScreen: React.FC<ConfirmationScreenProps> = ({ order, onNewPurchase }) => {
  const qrCodeValue = JSON.stringify({
    orderId: order.id,
    total: order.total,
    itemsCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    timestamp: order.timestamp,
  });
  
  const formattedDate = new Date(order.timestamp).toLocaleString('pt-BR');

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg max-w-md mx-auto text-center">
      <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold text-slate-800">Pagamento Aprovado!</h2>
      <p className="text-slate-500 mb-6">Apresente este QR Code na saída.</p>

      <div className="p-4 bg-slate-100 inline-block rounded-lg mb-6">
        <QRCodeSVG value={qrCodeValue} size={200} />
      </div>

      <div className="text-left bg-slate-50 p-4 rounded-lg space-y-2">
        <h3 className="font-bold text-lg border-b pb-2 mb-2">Detalhes da Compra</h3>
        <p className="flex justify-between"><span>ID do Pedido:</span> <strong>{order.id}</strong></p>
        <p className="flex justify-between"><span>Data:</span> <strong>{formattedDate}</strong></p>
        <p className="flex justify-between text-xl font-bold text-green-600">
            <span>Total Pago:</span> 
            <span>R$ {order.total.toFixed(2)}</span>
        </p>

        <div className="pt-2">
            <h4 className="font-semibold mb-1">Itens:</h4>
            <ul className="text-sm text-slate-600 list-disc list-inside">
                {order.items.map(item => (
                    <li key={item.id}>{item.quantity}x {item.name}</li>
                ))}
            </ul>
        </div>
      </div>

      <button
        onClick={onNewPurchase}
        className="w-full mt-8 bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition"
      >
        Nova Compra
      </button>
    </div>
  );
};

export default ConfirmationScreen;