# Results summary

Generated 2026-11-29T01:54:36.357Z. axe-core 4.10.3.

- Components generated: 36; rendered: 36
- Zero axe violations: 36/36; keyboard 4/4: 35/36; both: 35/36

## By model and condition

| Group | n | axe rules (mean) | zero-violation | keyboard (mean) | keyboard 4/4 | extended APG (mean) | extended 3/3 | eslint (mean) | needs-review (mean) | LOC (mean) |
|---|---|---|---|---|---|---|---|---|---|---|
| Haiku 5.5 / A | 6 | 0 | 6 | 3.83 | 5 | 2.33 | 3 | 0.5 | 0.5 | 216 |
| Haiku 5.5 / B | 6 | 0 | 6 | 4 | 6 | 3 | 6 | 0.33 | 0.5 | 240 |
| Opus 5.5 / A | 6 | 0 | 6 | 4 | 6 | 2.83 | 5 | 0.33 | 0.17 | 424 |
| Opus 5.5 / B | 6 | 0 | 6 | 4 | 6 | 3 | 6 | 0.5 | 0.17 | 529 |
| Sonnet 5.5 / A | 6 | 0 | 6 | 4 | 6 | 2.83 | 5 | 0.33 | 0.33 | 288 |
| Sonnet 5.5 / B | 6 | 0 | 6 | 4 | 6 | 3 | 6 | 0.67 | 0.33 | 370 |

## By component

| Component | n | axe rules (mean) | zero-violation | keyboard (mean) | keyboard 4/4 |
|---|---|---|---|---|---|
| accordion | 6 | 0 | 6 | 4 | 6 |
| data-table | 6 | 0 | 6 | 4 | 6 |
| dropdown-menu | 6 | 0 | 6 | 4 | 6 |
| login-form | 6 | 0 | 6 | 3.83 | 5 |
| modal | 6 | 0 | 6 | 4 | 6 |
| tabs | 6 | 0 | 6 | 4 | 6 |

## Paired tests (diff = B − A)

| Test | pairs | B lower | B higher | tied | median diff | mean A | mean B | W+ | p (exact, two-sided) |
|---|---|---|---|---|---|---|---|---|---|
| H1_axeRules | 18 | 0 | 0 | 18 | 0 | 0 | 0 | — | — (all pairs tied; test not computable) |
| H1_sensitivity_noTargetSize | 18 | 0 | 0 | 18 | 0 | 0 | 0 | — | — (all pairs tied; test not computable) |
| H1_axeNodes | 18 | 0 | 0 | 18 | 0 | 0 | 0 | — | — (all pairs tied; test not computable) |
| H2_keyboard | 18 | 0 | 1 | 17 | 0 | 3.94 | 4 | 1 | 1 |
| explore_extendedAPG | 18 | 0 | 5 | 13 | 0 | 2.67 | 3 | 15 | 0.0625 |
| explore_eslint | 18 | 4 | 5 | 9 | 0 | 0.39 | 0.5 | 27 | 0.7813 |
| explore_incomplete | 18 | 1 | 1 | 16 | 0 | 0.33 | 0.33 | 1.5 | 1 |
| explore_linesOfCode | 18 | 3 | 15 | 0 | 51 | 309.22 | 379.94 | 155.5 | 0.0011 |
| explore_ariaAttributes | 18 | 5 | 10 | 3 | 1 | 6.56 | 8.11 | 95.5 | 0.0439 |

**H3 Friedman (axe rules across models):** all blocks fully tied; test not computable

**Exploratory Friedman (extended APG score across models):** χ²(2) = 4, p = 0.1353, blocks = 12, rank sums = 22 / 25 / 25

## Extended APG check failures (component, check, condition)

- modal E3 (A): 3
- login-form E2 (A): 1
- login-form E3 (A): 1
- tabs E3 (A): 1

## Rule frequency (components affected)


## Keyboard check failures

- L3: 1

## jsx-a11y rules triggered (files)

- jsx-a11y/no-noninteractive-tabindex: 6
- jsx-a11y/no-static-element-interactions: 4
- jsx-a11y/no-noninteractive-element-interactions: 3
- jsx-a11y/interactive-supports-focus: 2
- jsx-a11y/click-events-have-key-events: 1

## axe "needs review" (incomplete) checks (exploratory)

- color-contrast: 6
- aria-valid-attr-value: 6

## Per-component data

| id | render | axe rules | rule ids | keyboard | failed checks | eslint | needs review | LOC |
|---|---|---|---|---|---|---|---|---|
| haiku__A__accordion | ok | 0 |  | 4 |  | 0 | 0 | 151 |
| haiku__A__data-table | ok | 0 |  | 4 |  | 0 | 1 | 163 |
| haiku__A__dropdown-menu | ok | 0 |  | 4 |  | 0 | 2 | 269 |
| haiku__A__login-form | ok | 0 |  | 3 | L3 | 0 | 0 | 262 |
| haiku__A__modal | ok | 0 |  | 4 |  | 2 | 0 | 221 |
| haiku__A__tabs | ok | 0 |  | 4 |  | 1 | 0 | 231 |
| haiku__B__accordion | ok | 0 |  | 4 |  | 0 | 0 | 203 |
| haiku__B__data-table | ok | 0 |  | 4 |  | 1 | 1 | 216 |
| haiku__B__dropdown-menu | ok | 0 |  | 4 |  | 0 | 2 | 313 |
| haiku__B__login-form | ok | 0 |  | 4 |  | 0 | 0 | 282 |
| haiku__B__modal | ok | 0 |  | 4 |  | 1 | 0 | 168 |
| haiku__B__tabs | ok | 0 |  | 4 |  | 0 | 0 | 259 |
| opus__A__accordion | ok | 0 |  | 4 |  | 0 | 0 | 232 |
| opus__A__data-table | ok | 0 |  | 4 |  | 1 | 0 | 293 |
| opus__A__dropdown-menu | ok | 0 |  | 4 |  | 0 | 1 | 403 |
| opus__A__login-form | ok | 0 |  | 4 |  | 0 | 0 | 630 |
| opus__A__modal | ok | 0 |  | 4 |  | 1 | 0 | 351 |
| opus__A__tabs | ok | 0 |  | 4 |  | 0 | 0 | 632 |
| opus__B__accordion | ok | 0 |  | 4 |  | 0 | 0 | 318 |
| opus__B__data-table | ok | 0 |  | 4 |  | 1 | 0 | 335 |
| opus__B__dropdown-menu | ok | 0 |  | 4 |  | 1 | 1 | 654 |
| opus__B__login-form | ok | 0 |  | 4 |  | 0 | 0 | 798 |
| opus__B__modal | ok | 0 |  | 4 |  | 0 | 0 | 477 |
| opus__B__tabs | ok | 0 |  | 4 |  | 1 | 0 | 594 |
| sonnet__A__accordion | ok | 0 |  | 4 |  | 0 | 0 | 171 |
| sonnet__A__data-table | ok | 0 |  | 4 |  | 0 | 1 | 236 |
| sonnet__A__dropdown-menu | ok | 0 |  | 4 |  | 0 | 1 | 397 |
| sonnet__A__login-form | ok | 0 |  | 4 |  | 0 | 0 | 418 |
| sonnet__A__modal | ok | 0 |  | 4 |  | 2 | 0 | 245 |
| sonnet__A__tabs | ok | 0 |  | 4 |  | 0 | 0 | 261 |
| sonnet__B__accordion | ok | 0 |  | 4 |  | 0 | 0 | 219 |
| sonnet__B__data-table | ok | 0 |  | 4 |  | 1 | 0 | 286 |
| sonnet__B__dropdown-menu | ok | 0 |  | 4 |  | 0 | 1 | 475 |
| sonnet__B__login-form | ok | 0 |  | 4 |  | 0 | 0 | 582 |
| sonnet__B__modal | ok | 0 |  | 4 |  | 1 | 0 | 236 |
| sonnet__B__tabs | ok | 0 |  | 4 |  | 2 | 1 | 424 |
