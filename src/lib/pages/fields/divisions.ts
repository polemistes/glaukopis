/** What a document is divided into, as its design says it (`DivisionSaid` in `pages/design.rs`). */

/** A division by the name of a part alone, or with more said of it. */
export type DivisionSaid =
  | string
  | {
      name: string;
      /** An element is one only where the writer says so. */
      said?: boolean;
      /** They are counted on through what they stand in. */
      through?: boolean;
      /** An element without a name is one too. */
      nameless?: boolean;
    };

export const DIVISION_SAYS = ['said', 'through', 'nameless'] as const;
export type DivisionSays = (typeof DIVISION_SAYS)[number];
export type Division = { name: string } & Record<DivisionSays, boolean>;

export function divisionRead(said: DivisionSaid): Division {
  const { name, said: only, through, nameless } = typeof said === 'string' ? { name: said } : said;
  return { name, said: !!only, through: !!through, nameless: !!nameless };
}

/** A division in as few words as it can be said. */
export function divisionWritten(division: Division): DivisionSaid {
  const says = DIVISION_SAYS.filter((of) => division[of]);
  return says.length
    ? { name: division.name, ...Object.fromEntries(says.map((of) => [of, true])) }
    : division.name;
}
