// open: 6:7, 7:6
// The same for a program that reads the answer: every goal by the beginning and the end of its place.
class A { a: string = "a"; next(): A { return this; } }
class B { b: string = "b"; }
const wrong: any = [new B()];
const x: A = wrong[0], y: A = new A().next().next();
void x.a; void y;

/* told:
the program: 13 goals, 11 proved, 2 open

  6:7  the variable `x` has to be A
      it can be undefined
        made 6:14
      it can be B
        made 5:21, an element 6:14
      and so is open: the object of `.a` 7:6
*/

/* json:
{
 "file": "the program",
 "status": "open",
 "gaps": [],
 "goals": [
  {
   "at": "3:1",
   "to": "3:56",
   "kind": "this",
   "name": "this",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "3:11",
   "to": "3:27",
   "kind": "field",
   "name": "A.a",
   "asks": "string",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "3:28",
   "to": "3:54",
   "kind": "this",
   "name": "this",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "3:28",
   "to": "3:54",
   "kind": "result",
   "name": "result",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "4:1",
   "to": "4:29",
   "kind": "this",
   "name": "this",
   "asks": "B",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "4:11",
   "to": "4:27",
   "kind": "field",
   "name": "B.b",
   "asks": "string",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "6:7",
   "to": "6:22",
   "kind": "variable",
   "name": "x",
   "asks": "A",
   "verdict": "open",
   "strays": [
    {
     "value": "undefined",
     "route": [
      "made 6:14"
     ]
    },
    {
     "value": "B",
     "route": [
      "made 5:21",
      "an element 6:14"
     ]
    }
   ]
  },
  {
   "at": "6:24",
   "to": "6:52",
   "kind": "variable",
   "name": "y",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "6:31",
   "to": "6:38",
   "kind": "receiver",
   "name": ".next()",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "6:31",
   "to": "6:45",
   "kind": "answer",
   "name": "new A().next()",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "6:31",
   "to": "6:45",
   "kind": "receiver",
   "name": ".next()",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "6:31",
   "to": "6:52",
   "kind": "answer",
   "name": "new A().next().next()",
   "asks": "A",
   "verdict": "proved",
   "strays": []
  },
  {
   "at": "7:6",
   "to": "7:7",
   "kind": "receiver",
   "name": ".a",
   "asks": "A",
   "verdict": "open",
   "strays": [
    {
     "value": "undefined",
     "route": [
      "made 6:14",
      "`x` 6:7"
     ]
    },
    {
     "value": "B",
     "route": [
      "made 5:21",
      "an element 6:14",
      "`x` 6:7"
     ]
    }
   ]
  }
 ]
}
*/
