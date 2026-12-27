// The function that the elements stand for is named in tsconfig.json.
const Whole = "whole";
function h(tag: string, props: { size?: number } | null, ...children: string[]): string { return `${tag} ${props?.size ?? 0} ${children.join()}`; }
export function sized(size: number): string { return <><a size={size}/></>; }
export function wrong(): string { return <a size="s"/>; }
console.log(sized(1), wrong());
