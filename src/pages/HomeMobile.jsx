import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Compass } from 'lucide-react';
import { categorias } from '../data/data';
import { useMobileSensors } from '../hooks/useMobileSensors';

export default function HomeMobile() {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const carouselRef = useRef(null);

  const [clickedCard, setClickedCard] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Hook de Sensores (Giroscopio 3D y Aura Nocturna)
  const { isNightMode, needsPermission, requestSensorAccess } = useMobileSensors(containerRef);

  // Efecto de acercamiento profundo al entrar a una categoría
  const handleCardClick = (e, id) => {
    e.preventDefault();
    if (navigator.vibrate) navigator.vibrate(20);
    setClickedCard(id);
    setTimeout(() => {
      navigate(`/categoria/${id}`);
    }, 450);
  };

  // Física Magnética del Carrusel + Micro-vibración al centrar cada tarjeta
  const handleScroll = () => {
    if (!carouselRef.current) return;
    const container = carouselRef.current;
    const center = container.scrollLeft + container.offsetWidth / 2;

    let closestIndex = 0;
    let minDistance = Infinity;

    Array.from(container.children).forEach((child, index) => {
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const distance = Math.abs(center - childCenter);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    if (closestIndex !== activeIndex) {
      setActiveIndex(closestIndex);
      if (navigator.vibrate) navigator.vibrate(8);
    }
  };

  // Luz Spotlight que sigue el pulgar sobre la tarjeta
  const handleCardTouchMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    card.style.setProperty('--spot-x', `${x}px`);
    card.style.setProperty('--spot-y', `${y}px`);
  };

  return (
    <main
      ref={containerRef}
      style={{ '--gyro-x': 0, '--gyro-y': 0 }}
      className="flex flex-col items-center mt-8 w-full flex-grow pb-16 relative overflow-x-hidden"
    >
      {/* Aura Ambiental Dinámica (Cian/Violeta de noche, Dorado de día) */}
      <div
        className={`pointer-events-none fixed top-10 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-[120px] opacity-25 transition-colors duration-1000 z-0 ${
          isNightMode ? 'bg-cyan-500' : 'bg-yellow-500'
        }`}
      />

      {/* Título limpio */}
      <div
        className={`text-center mb-2 px-6 animate-fade-up relative z-20 transition-opacity duration-300 ${
          clickedCard ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <h2 className="text-5xl font-extrabold mb-3 tracking-tight text-white drop-shadow-2xl">
          Descubre la <br />
          <span
            className={`text-transparent bg-clip-text bg-gradient-to-r transition-all duration-1000 ${
              isNightMode
                ? 'from-cyan-400 via-sky-200 to-violet-400'
                : 'from-yellow-400 via-yellow-200 to-yellow-500'
            }`}
          >
            oferta ideal
          </span>
        </h2>

        {/* Botón discreto solo visible en iPhone para liberar giroscopio */}
        {needsPermission && (
          <button
            onClick={requestSensorAccess}
            className="mt-1 inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 rounded-full text-neutral-200 active:scale-95 transition"
          >
            <Compass size={14} className="text-yellow-400" />
            Activar efecto 3D
          </button>
        )}
      </div>

      {/* Carrusel Táctil Magnético + Giroscopio 3D + Spotlight + Zoom sin recortes */}
      <div className={`w-full relative ${clickedCard ? 'z-40' : 'z-10'}`}>
        <div
          ref={carouselRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-5 px-[15vw] pt-44 pb-44 -my-36 hide-scrollbar snap-x snap-mandatory will-change-scroll"
          style={{ scrollbarWidth: 'none' }}
        >
          {categorias.map((cat, index) => {
            const isCenter = index === activeIndex;
            const isClicked = clickedCard === cat.id;
            const anotherClicked = clickedCard && !isClicked;

            return (
              <Link
                to={`/categoria/${cat.id}`}
                key={cat.id}
                onClick={(e) => handleCardClick(e, cat.id)}
                onTouchMove={handleCardTouchMove}
                style={{
                  '--spot-x': '50%',
                  '--spot-y': '50%',
                  transform: isClicked
                    ? 'perspective(900px) scale(1.65)'
                    : isCenter
                    ? 'perspective(900px) rotateY(calc(var(--gyro-x) * 8deg)) rotateX(calc(var(--gyro-y) * -8deg)) scale(1)'
                    : 'scale(0.92)',
                }}
                className={`relative shrink-0 w-[270px] h-[440px] snap-center block outline-none transition-all ease-out ${
                  isClicked
                    ? 'duration-500 opacity-0 z-50'
                    : anotherClicked
                    ? 'duration-300 opacity-0 z-10'
                    : isCenter
                    ? 'duration-300 opacity-100 z-20'
                    : 'duration-300 opacity-60 z-10'
                }`}
              >
                <div
                  className={`relative bg-neutral-900 border rounded-[2rem] flex flex-col h-full z-10 overflow-hidden transition-all duration-300 ${
                    isCenter
                      ? isNightMode
                        ? 'border-cyan-400/50 shadow-[0_12px_35px_rgba(34,211,238,0.18)]'
                        : 'border-yellow-400/50 shadow-[0_12px_35px_rgba(234,179,8,0.18)]'
                      : 'border-white/10 shadow-lg'
                  }`}
                >
                  {/* Imagen superior con máscara de desvanecimiento continuo */}
                  <div
                    className="absolute top-0 left-0 w-full h-72 overflow-hidden pointer-events-none z-10"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0) 100%)',
                      maskImage:
                        'linear-gradient(to bottom, rgba(0,0,0,1) 35%, rgba(0,0,0,0.4) 70%, rgba(0,0,0,0) 100%)',
                    }}
                  >
                    <img
                      src={cat.imagen}
                      alt={cat.nombre}
                      className="w-full h-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent" />
                  </div>

                  {/* Capa de Luz Spotlight que sigue el pulgar */}
                  <div
                    className="pointer-events-none absolute inset-0 z-20 opacity-45 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(240px circle at var(--spot-x) var(--spot-y), ${
                        isNightMode ? 'rgba(34,211,238,0.28)' : 'rgba(250,204,21,0.25)'
                      }, transparent 70%)`,
                    }}
                  />

                  {/* Reflejo Holográfico movido por el Giroscopio */}
                  <div
                    className="pointer-events-none absolute -inset-full z-20 opacity-20"
                    style={{
                      background:
                        'linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.5) 50%, transparent 65%)',
                      transform:
                        'translateX(calc(var(--gyro-x) * 35%)) translateY(calc(var(--gyro-y) * 35%))',
                    }}
                  />

                  {/* Contenido de la tarjeta */}
                  <div className="p-5 flex flex-col h-full relative z-30 mt-20 pointer-events-none">
                    <div
                      className={`p-3 rounded-2xl mb-3 ${cat.bgIcon} ${cat.color} border border-white/10 inline-block w-max shadow-md`}
                    >
                      <cat.icono size={24} strokeWidth={2} />
                    </div>
                    <h3 className="text-xl font-black text-white mb-2 tracking-tight leading-6">
                      {cat.nombre}
                    </h3>
                    <p className="text-neutral-400 text-sm leading-snug mb-4 line-clamp-3">
                      {cat.descripcion}
                    </p>

                    {/* CTA Botón estilo App */}
                    <div className="w-full flex items-center justify-between text-sm font-bold text-neutral-200 bg-white/5 rounded-2xl px-4 py-3 mt-auto border border-white/5">
                      <span>Explorar</span>
                      <div className={`p-1.5 rounded-full bg-neutral-950 ${cat.color}`}>
                        <ChevronRight size={18} />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Puntitos indicadores de posición */}
        <div
          className={`flex justify-center gap-2 -mt-4 relative z-20 transition-opacity duration-300 ${
            clickedCard ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {categorias.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? `w-6 ${isNightMode ? 'bg-cyan-400' : 'bg-yellow-400'}`
                  : 'w-1.5 bg-neutral-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Footer Completo */}
      <footer
        className={`w-full px-6 mt-10 animate-fade-up text-center border-t border-white/5 pt-8 relative z-20 transition-opacity duration-300 ${
          clickedCard ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex justify-center mb-6">
          <div className="relative group inline-block">
            <div
              className={`absolute -inset-2 rounded-full blur-xl opacity-50 transition-colors duration-1000 ${
                isNightMode
                  ? 'bg-gradient-to-r from-cyan-500/30 to-violet-400/30'
                  : 'bg-gradient-to-r from-yellow-500/30 to-yellow-300/30'
              }`}
            ></div>
            <div
              className={`relative p-1 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.3)] transition-colors duration-1000 ${
                isNightMode
                  ? 'bg-gradient-to-b from-cyan-400 to-violet-600'
                  : 'bg-gradient-to-b from-yellow-400 to-yellow-600'
              }`}
            >
              <img
                src="/imagenmelioofers.jpeg"
                alt="Meli Offers Logo"
                className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover aspect-square bg-neutral-900"
              />
            </div>
          </div>
        </div>

        <h3 className="text-2xl font-black text-white mb-4 tracking-wide">
          Tu Comunidad de{' '}
          <span
            className={`text-transparent bg-clip-text bg-gradient-to-r ${
              isNightMode ? 'from-cyan-400 to-violet-300' : 'from-yellow-400 to-yellow-200'
            }`}
          >
            Meli Offers
          </span>
        </h3>

        <div className="space-y-4 mb-8">
          <p className="text-neutral-400 text-sm leading-relaxed px-2">
            Bienvenidos a nuestra comunidad. Nos dedicamos a seleccionar y presentar las mejores
            promociones del programa de Afiliados de Mercado Libre. Para servirte mejor, nuestras
            listas de productos se actualizan{' '}
            <strong className="text-neutral-200 font-semibold">semanalmente</strong>.
          </p>
          <p className="text-neutral-500 text-xs italic px-2">
            Agradecemos tu visita. Síguenos en TikTok para descubrir ofertas flash antes que nadie.
          </p>
        </div>

        <div className="flex flex-col items-center gap-5">
          <a
            href="https://www.tiktok.com/@meli.offers"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex items-center gap-3 bg-neutral-900 border border-white/10 text-white px-8 py-3 rounded-full text-sm font-bold active:scale-95 transition-all shadow-md"
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-500/0 via-yellow-500/10 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <svg className="w-4 h-4 fill-current relative z-10" viewBox="0 0 448 512">
              <path d="M448 209.9a210.1 210.1 0 0 1 -122.8-39.3V349.4A162.6 162.6 0 1 1 185 188.3V278.2a74.6 74.6 0 1 0 52.2 71.2V0l88 0a121.2 121.2 0 0 0 1.9 22.2h0A122.2 122.2 0 0 0 381 102.4a121.4 121.4 0 0 0 67 20.1z" />
            </svg>
            <span className="relative z-10">Seguir en TikTok</span>
          </a>

          <div className="flex items-center gap-2 text-neutral-600 mt-2">
            <div
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                isNightMode ? 'bg-cyan-400' : 'bg-yellow-500'
              }`}
            ></div>
            <span className="text-xs font-bold tracking-widest">VERSIÓN 1.2</span>
          </div>
        </div>
      </footer>
    </main>
  );
}