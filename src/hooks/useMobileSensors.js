import { useEffect, useState } from 'react';

export function useMobileSensors(containerRef) {
  const [isNightMode, setIsNightMode] = useState(false);

  // 1. Aura Nocturna Automática (20:00 hrs a 06:00 hrs)
  useEffect(() => {
    const checkTime = () => {
      const hour = new Date().getHours();
      setIsNightMode(hour >= 20 || hour < 6);
    };
    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // 2. Conectar Giroscopio 3D (con activación silenciosa al primer toque en iOS)
  useEffect(() => {
    let animationFrameId;
    let listening = false;

    const handleOrientation = (event) => {
      if (!containerRef.current) return;
      // Rango de 20 grados para que responda con movimientos más suaves de muñeca
      const gamma = Math.max(-20, Math.min(20, event.gamma || 0));
      const beta = Math.max(-20, Math.min(20, (event.beta || 45) - 45));

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        containerRef.current.style.setProperty('--gyro-x', (gamma / 20).toFixed(3));
        containerRef.current.style.setProperty('--gyro-y', (beta / 20).toFixed(3));
      });
    };

    const startSensor = () => {
      if (listening) return;
      window.addEventListener('deviceorientation', handleOrientation, true);
      listening = true;
    };

    // En iPhone pide permiso automáticamente al primer toque en la pantalla sin mostrar botones
    const handleFirstTouch = async () => {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        try {
          const res = await DeviceOrientationEvent.requestPermission();
          if (res === 'granted') startSensor();
        } catch {
          // Ignorar si el usuario rechaza
        }
      }
    };

    if (
      typeof window !== 'undefined' &&
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      window.addEventListener('touchstart', handleFirstTouch, { once: true });
    } else {
      startSensor();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      window.removeEventListener('touchstart', handleFirstTouch);
    };
  }, [containerRef]);

  return { isNightMode };
}