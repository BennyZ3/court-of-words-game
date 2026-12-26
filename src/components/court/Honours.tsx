import type { CSSProperties } from "react";
import {
  Armchair,
  Compass,
  Crown,
  Eye,
  Feather,
  Footprints,
  Laugh,
  Puzzle,
  Ruler,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { honourHelp, type Honour, type HonourTitle } from "@/lib/court/honours";
import type { Player } from "@/lib/court/sample";
import { Avatar } from "./Avatar";

const icons: Record<HonourTitle, LucideIcon> = {
  Trailblazer: Compass,
  Wordsmith: Feather,
  "Lightning Reflexes": Zap,
  "Crown Keeper": Crown,
  "Royal Riddler": Puzzle,
  "True Prophet": Eye,
  "Power Behind the Throne": Armchair,
  "Hot on Their Heels": Footprints,
  "Mind Twins": Users,
  Sesquipedalian: Ruler,
  "Court Jester": Laugh,
};
/** The awards given at the end of a match: one medal each, with who won it and what it is for. */
export function Honours({
  honours,
  players,
  name,
  me,
}: {
  honours: Honour[];
  players: Player[];
  name: (id: string) => string;
  me: string;
}) {
  if (!honours.length) return null;
  return (
    <section className="royal-honours" aria-labelledby="royal-honours">
      <h3 id="royal-honours">Royal Honours</h3>
      <ul>
        {honours.map(({ title, players: winners, detail }, index) => {
          const Icon = icons[title];
          const mine = winners.includes(me);
          return (
            <li
              key={title}
              data-honour={title}
              data-mine={mine || undefined}
              style={{ "--turn": index } as CSSProperties}
            >
              <span className="medal" aria-hidden="true">
                <Icon size={24} />
              </span>
              <div>
                <h4>
                  {title}
                  {mine && <em>Yours</em>}
                </h4>
                <p>{honourHelp[title]}</p>
                <div className="honour-winners">
                  {winners.map((id) => {
                    const player = players.find((item) => item.id === id);
                    return player && <Avatar key={id} player={player} mood="delighted" />;
                  })}
                  <strong>{winners.map(name).join(" & ")}</strong>
                  <span>{detail}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
