import Link from "next/link";
import { Squiggle } from "@/components/hub/art";
import { FacadeDrawing } from "@/components/hub/facade";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden bg-(--hub-sand)">
      <Squiggle className="absolute top-16 right-[6%] hidden w-[210px] rotate-[24deg] lg:block" />
      <Squiggle className="absolute bottom-16 left-[5%] hidden w-[230px] lg:block" color="#9db9ee" />
      <div className="hub-wrap flex flex-col items-center py-20 text-center">
        <FacadeDrawing className="aspect-[1350/1950] max-w-[250px]" />
        <h1 className="hub-serif hub-h2 mt-10">Essa parede não está no mapa</h1>
        <p className="mt-4 max-w-[40ch] text-[18px] font-medium">A página que você procurou não existe ou mudou de endereço.</p>
        <Link href="/" className="hub-btn mt-8">
          Voltar ao início
        </Link>
      </div>
    </section>
  );
}
