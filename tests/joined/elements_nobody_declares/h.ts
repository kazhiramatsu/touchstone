export interface Made { size: number }
export function h(tag: string, props: { a: string } | null): Made { return { size: props ? props.a : tag } as any; }
