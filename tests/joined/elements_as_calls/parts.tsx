/** @jsx make */
/** @jsx another */
/** @jsxFrag Group */
import { Group, make, type Child, type Html } from "./html.ts";
// (a name that meets one of the entry's)
const title = "parts";
export function Row(props: { size: number; act?: (event: string) => string; children?: Child[] }): Html {
  return <row size={props.size + 1} act={props.act}>{...props.children ?? []}</row>;
}
export const all = { Cell(props: { at: number }): Html { return <>{title}{props.at.toFixed(1)}</>; } };
