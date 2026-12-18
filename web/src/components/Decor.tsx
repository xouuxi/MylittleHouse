// Fond de la page d'administration : l'étang au coucher du soleil, qui respire lentement.
export function FondDecor() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -inset-[4%]">
        <div className="decor-image absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url("/fonds/soir-etang.jpg")' }} />
      </div>
      <div className="decor-voile absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 70% 10%, rgba(255,236,214,.26), transparent 70%), radial-gradient(50% 45% at 15% 90%, rgba(255,190,200,.16), transparent 70%), linear-gradient(180deg, rgba(90,50,62,.2), rgba(90,50,62,.24) 55%, rgba(60,32,44,.36))" }} />
    </div>
  );
}
