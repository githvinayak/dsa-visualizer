/** Conservative language cues for self-review, not a semantic grade. */
const cautions: [RegExp, string][] = [
  [/passed by reference/i, 'Arguments are passed by value. An object value preserves the object’s identity.'],
  [/spread (deep clones|deep copies|deeply copies)/i, 'Spread copies one level. Nested object references remain shared.'],
  [/await blocks (the )?(thread|event loop)/i, 'Await suspends the async function. Other work can continue on the event loop.'],
  [/settled (means|is always) (fulfilled|successful)/i, 'Settlement includes fulfillment and rejection.'],
  [/scope (follows|uses) (the )?caller/i, 'JavaScript lexical lookup follows the definition environment.'],
  [/weakmap (has|supports) (a )?(size|iteration)/i, 'WeakMap has no size or enumeration API.'],
  [/const (makes|is) (an? )?(object|immutable object)/i, 'Const prevents rebinding. Object properties can still be mutable.'],
];

export function terminologyReview(answer: string): string[] {
  return cautions.filter(([pattern]) => {
    const match = pattern.exec(answer);
    if (!match) return false;
    const prefix = answer.slice(Math.max(0, match.index - 12), match.index);
    return !/\b(not|never|isn't|is not)\s*$/i.test(prefix);
  }).map(([, correction]) => correction);
}
