/**
 * Test helper for stories: the declarations that apply to `element` only when the user
 * prefers reduced motion, read from the page's style sheets.
 *
 * The test browser cannot switch `prefers-reduced-motion` from inside a story (and the
 * stories also run in Storybook, where nothing could emulate it), so the stories check
 * the CSS rules themselves: every rule nested in `@media (prefers-reduced-motion: reduce)`
 * whose selector matches the element. Not part of the package's public API.
 */
export function reducedMotionDeclarations(element: Element): Record<string, string> {
  const declarations: Record<string, string> = {};

  function collect(style: CSSStyleDeclaration) {
    for (const property of Array.from(style)) {
      declarations[property] = style.getPropertyValue(property).trim();
    }
  }

  function walk(rules: CSSRuleList, matches: boolean, reduced: boolean) {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule) {
        const ruleMatches = safeMatches(element, rule.selectorText);
        if (ruleMatches && reduced) collect(rule.style);
        walk(rule.cssRules, ruleMatches, reduced);
      } else if (rule instanceof CSSMediaRule) {
        const isReduced = /prefers-reduced-motion:\s*reduce/.test(rule.conditionText);
        walk(rule.cssRules, matches, reduced || isReduced);
      } else if (rule instanceof CSSNestedDeclarations) {
        if (matches && reduced) collect(rule.style);
      } else if (rule instanceof CSSGroupingRule) {
        // @layer, @supports and similar: keep the current context.
        walk(rule.cssRules, matches, reduced);
      }
    }
  }

  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // Cross-origin sheets cannot be read.
    }
    walk(rules, false, false);
  }
  return declarations;
}

function safeMatches(element: Element, selector: string) {
  try {
    return element.matches(selector);
  } catch {
    return false;
  }
}
