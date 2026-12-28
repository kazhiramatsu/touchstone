// open: 4:14, 4:23, 4:24, 4:58, 4:85, 4:85, 5:14, 5:24, 5:25, 5:65, 5:92, 5:92, 5:113
// as a library
// What says of a list only that it has a length lets the length be set: what is left behind has to be right for the list too.
export const longer = (o: string[]): string[] => { const x: { length: number } = o; x.length = 5; return o; };
export const emptied = (o: [string, number]): string => { const x: { length: number } = o; x.length = 0; return o[0]; };
