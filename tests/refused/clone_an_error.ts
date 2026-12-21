// no rule: 4:1
// A copied error need not even keep its class.
class A { a = 1; }
structuredClone([{ nested: new Error("message", { cause: new A() }) }]);
