// open: 4:20
const g: any = () => "s";
const f: (() => number) | undefined = g;
console.log(typeof f?.());
