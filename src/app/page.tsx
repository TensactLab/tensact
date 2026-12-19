import { Approach } from "@/sections/home/Approach";
import { Closing } from "@/sections/home/Closing";
import { Contributors } from "@/sections/home/Contributors";
import { Hero } from "@/sections/home/Hero";
import { InsideLab } from "@/sections/home/InsideLab";
import { Partners } from "@/sections/home/Partners";
import { WhatWeDo } from "@/sections/home/WhatWeDo";

/** The home page is a stack of independent sections: edit, reorder, or replace them one at a time. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Partners />
      <WhatWeDo />
      <Approach />
      <InsideLab />
      <Contributors />
      <Closing />
    </>
  );
}
