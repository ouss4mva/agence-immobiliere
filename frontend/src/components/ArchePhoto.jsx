// Photo découpée en arche marocaine, avec un double filet safran
export default function ArchePhoto({ src, alt = "", className = "", parallaxe = false }) {
  return (
    <div className={`arche-photo ${className}`}>
      <div className="arche-photo-cadre">
        <img src={src} alt={alt} className={parallaxe ? "parallaxe" : ""} />
      </div>
    </div>
  );
}
