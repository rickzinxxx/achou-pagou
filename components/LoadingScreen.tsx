import React, { useEffect, useState, useRef } from 'react';
import { generateSpeech } from '../services/ttsService';
import { decode, decodeAudioData } from '../utils/audioUtils';
import { SoundWaveIcon, PlayIcon, XMarkIcon } from './Icons';

interface LoadingScreenProps {
  onFinished: () => void;
}

type Status = 'generating' | 'ready' | 'playing' | 'finished' | 'error';

const WELCOME_TEXT = "Seja bem-vindo ao Achou, Pagou! É simples: escaneie o código de barras dos produtos com a câmera, veja seu carrinho, pague aqui no app e saia sem filas. Boas compras!";

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onFinished }) => {
  const [status, setStatus] = useState<Status>('generating');
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    const prepareAudio = async () => {
      try {
        // @ts-ignore
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
        
        const base64Audio = await generateSpeech(WELCOME_TEXT);
        if (!base64Audio) {
          throw new Error("Falha ao gerar áudio.");
        }

        const audioBytes = decode(base64Audio);
        const buffer = await decodeAudioData(audioBytes, audioContextRef.current);
        audioBufferRef.current = buffer;
        setStatus('ready');

      } catch (error) {
        console.error("Falha na preparação do áudio:", error);
        setStatus('error');
        setTimeout(onFinished, 2000);
      }
    };

    prepareAudio();
    
    return () => {
      if(audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(console.error);
      }
    }
  }, [onFinished]);

  const handlePlay = async () => {
      if (status !== 'ready' || !audioContextRef.current || !audioBufferRef.current) {
          return;
      }

      try {
        const audioContext = audioContextRef.current;
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        setStatus('playing');

        const source = audioContext.createBufferSource();
        source.buffer = audioBufferRef.current;
        source.connect(audioContext.destination);
        source.onended = () => {
          setStatus('finished');
          onFinished();
        };
        source.start();
      } catch (error) {
          console.error("Erro ao reproduzir áudio:", error);
          setStatus('error');
          setTimeout(onFinished, 1000);
      }
  };


  const renderStatus = () => {
    switch (status) {
      case 'generating':
        return (
            <>
                <div className="relative mb-4 flex items-center justify-center w-32 h-32">
                    <SoundWaveIcon className="w-24 h-24 text-white z-10" />
                    <div className="absolute inset-0 border-4 border-white/30 rounded-full animate-ping"></div>
                </div>
                <h1 className="text-3xl font-bold mb-2">Achou, Pagou</h1>
                <p className="text-lg opacity-80">Preparando sua experiência...</p>
            </>
        );
      case 'ready':
        return (
            <>
                <div className="relative mb-4 flex items-center justify-center w-32 h-32">
                    <SoundWaveIcon className="w-24 h-24 text-white z-10" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Bem-vindo!</h1>
                <button 
                    onClick={handlePlay}
                    className="mt-4 bg-white/20 text-white font-bold py-4 px-8 rounded-full text-lg hover:bg-white/30 transition-transform transform hover:scale-105 shadow-lg flex items-center gap-3"
                >
                    <PlayIcon className="w-6 h-6" />
                    Clique para Começar
                </button>
            </>
        );
      case 'playing':
        return (
            <>
                <div className="relative mb-4 flex items-center justify-center w-32 h-32">
                    <SoundWaveIcon className="w-24 h-24 text-white z-10 animate-pulse" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Achou, Pagou</h1>
                <p className="text-lg opacity-80">Ouvindo a introdução...</p>
            </>
        );
      case 'error':
        return (
            <>
                <div className="relative mb-4 flex items-center justify-center w-32 h-32">
                    <XMarkIcon className="w-24 h-24 text-white z-10" />
                </div>
                <h1 className="text-3xl font-bold mb-2">Ocorreu um Erro</h1>
                <p className="text-lg opacity-80">Entrando no aplicativo...</p>
            </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-green-600 flex flex-col items-center justify-center text-white z-50 transition-opacity duration-500">
      {renderStatus()}
    </div>
  );
};

export default LoadingScreen;