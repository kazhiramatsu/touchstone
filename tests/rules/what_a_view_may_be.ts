// open: 5:7, 5:61, 6:7, 6:65, 7:7, 7:61
export {};
class Below extends DataView { }
const below: any = new Below(new ArrayBuffer(1)), bytes: any = new Uint8Array(1), buffer: any = Buffer.from("a"), none: any = {};
const one: string = ArrayBuffer.isView(below) ? below : "", two: string = ArrayBuffer.isView(bytes) ? bytes : "";
const three: string = ArrayBuffer.isView(buffer) ? buffer : "", four: string = ArrayBuffer.isView(none) ? "" : none;
const five: string = Buffer.isBuffer(buffer) ? buffer : "", six: string = Buffer.isBuffer(bytes) ? "" : bytes;
console.log(typeof one, typeof two, typeof three, typeof four, typeof five, typeof six);
