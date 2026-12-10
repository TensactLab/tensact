import { Approach } from "@/sections/home/Approach";
import { Closing } from "@/sections/home/Closing";
import { FocusStrip } from "@/sections/home/FocusStrip";
import { Hero } from "@/sections/home/Hero";
import { InsideLab } from "@/sections/home/InsideLab";
import { WhatWeDo } from "@/sections/home/WhatWeDo";

/** The home page is a stack of independent sections: edit, reorder, or replace them one at a time. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FocusStrip />
      <WhatWeDo />
      <Approach />
      <InsideLab />
      <Closing />
    </>
  );
}
