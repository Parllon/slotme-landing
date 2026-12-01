import "./PhoneFrame.css";

/**
 * Moldura de celular reutilizável para exibir screenshots reais em formato mobile.
 * O tamanho da tela é reservado por aspect-ratio no CSS, então a imagem não causa layout shift.
 * `priority` marca a imagem que aparece na primeira tela (candidata a LCP).
 */
export function PhoneFrame({ src, alt, className = "", priority = false }) {
  return (
    <div className={`phone-frame ${className}`}>
      <div className="phone-frame__notch"></div>
      <div className="phone-frame__screen">
        <img
          src={src} alt={alt} className="phone-frame__img"
          decoding="async"
          {...(priority ? { fetchPriority: "high" } : {})}
        />
      </div>
    </div>
  );
}
