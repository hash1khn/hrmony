import Image from "next/image";
import { Parallax } from "./Parallax";
import { ProductMock } from "./ProductMock";

export function HeroMedia() {
  return (
    <div className="relative pb-24 sm:pb-28 lg:pb-32">
      <Parallax className="aspect-[4/3] rounded-xl sm:aspect-[5/4] lg:aspect-[6/5]">
        <Image
          src="/images/landing/team-review.jpg"
          alt="Three colleagues reviewing something together on a desktop computer"
          fill
          priority
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover object-[35%_center]"
        />
      </Parallax>
      <ProductMock limit={3} className="absolute bottom-0 left-4 right-4 sm:left-0 sm:right-auto sm:w-[88%] lg:-left-12" />
    </div>
  );
}
