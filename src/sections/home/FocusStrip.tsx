import { getFocusAreas } from "@/lib/content";
import { cols } from "@/lib/ui";

export async function FocusStrip() {
  const areas = await getFocusAreas();
  return (
    <>
      <div className="cells ticks" style={cols(2, 6)}>
        {areas.map((a) => <div key={a.title}>{a.title}</div>)}
      </div>
      <div className="strip" aria-hidden="true" />
    </>
  );
}
