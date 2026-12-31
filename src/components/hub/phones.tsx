import { ShotPhone } from "./shot";

/* Telas reais do celular (scripts/site-shots.mjs). Decorativas. */
type P = { className?: string };
export const PhoneFilm = ({ className }: P) => <ShotPhone name="fone-filmar" className={className} />;
export const PhoneMap = ({ className }: P) => <ShotPhone name="fone-mapa" outline sweep k={0.8} className={className} />;
export const PhoneCloud = ({ className }: P) => <ShotPhone name="fone-nuvem" className={className} />;
export const PhoneQueue = ({ className }: P) => <ShotPhone name="fone-envio" className={className} />;
