import { useEffect, useState } from 'react';

export function useMobileSensors(containerRef) {
  const [isNightMode, setIsNightMode] = useState(false);
  const [needsPermission, setNeedsPermission] = useState(false);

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

  // 2. Detectar si es iOS (iPhone pide permiso explícito para giroscopio)
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      setNeedsPermission(true);
    }
  }, []);

  // 3. Conectar Giroscopio 3D directo a variables CSS (GPU)
  useEffect(() => {
    if (needsPermission) return;

    let animationFrameId;

    const handleOrientation = (event) => {
      if (!containerRef.current) return;
      const gamma = Math.max(-25, Math.min(25, event.gamma || 0));
      const beta = Math.max(-25, Math.min(25, (event.beta || 45) - 45));

      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        containerRef.current.style.setProperty('--gyro-x', (gamma / 25).toFixed(3));
        containerRef.current.style.setProperty('--gyro-y', (beta / 25).toFixed(3));
      });
    };

    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [needsPermission, containerRef]);

  const requestSensorAccess = async () => {
    try {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res === 'granted') setNeedsPermission(false);
      }
    } catch (err) {
      console.error('Permiso de sensores denegado:', err);
    }
  };

  return { isNightMode, needsPermission, requestSensorAccess };
}