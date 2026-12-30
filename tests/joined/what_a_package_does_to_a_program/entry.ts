// open: 4:7
// A program that nobody imports runs with the packages as they are: what one of them gives may be anything, whatever that declares.
import { Queue, version } from "queue";
const text: string = version;
void text;
// (and what it does with something unknown is asked where that is used)
(Queue as any).prototype.more = 1;
