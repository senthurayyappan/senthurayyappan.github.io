---
title: 'Your Post Title'
publishedAt: 'YYYY-MM-DD'
updatedAt: 'YYYY-MM-DD'          # optional; shown as "Updated" and used as dateModified
summary: 'One or two sentences for the blog index, link previews and RSS.'
image: '/path/to/hero.jpg'       # optional; files live in /public
imagePosition: 'center center'   # optional; CSS object-position for the hero crop
tags: robotics, controls
draft: true                      # optional; drafts show in `npm run dev` only
---

This file is a reference, not a post: files named `template.*` are never published.
Copy it to `app/blog/posts/your-slug.md`; the file name becomes the URL.

Use `.md` for plain Markdown. Use `.mdx` only when a post needs a component such as
`<Callout>` or `<FloatImage>` (see `template.mdx`). In `.mdx`, `{` and `<` are code,
so prefer `.md` for anything math-heavy.

## Headings

`##` and `###` headings appear in the table of contents. Formatting inside a heading,
such as `code` or $\tau$, is fine.

## Math

Inline math goes between single dollars: $\tau = k(\theta - \theta_0) + b\dot{\theta}$.
Display math goes between double dollars on their own lines:

$$
\tau_m = \frac{\tau_j}{N \eta}
$$

Because a single `$` starts math, escape currency as \$5.

## Code

```python
def impedance(theta, theta_dot, k=2.5, b=0.05):
    return k * theta + b * theta_dot
```

The language after the opening fence sets the highlighting and the label, for example
`python`, `matlab`, `cpp`, `bash`, or `yaml`. Leave it off for plain text.

## Tables and lists

| Parameter | Value | Unit      |
|:----------|------:|:----------|
| Stiffness |   2.5 | N·m/rad   |
| Damping   |  0.05 | N·m·s/rad |

- [x] Bench test
- [ ] Pilot session

## Images

An image on its own line becomes a figure. The quoted title is the caption:

![What the reader needs to see](/default.png "Figure 1. A caption that adds context.")

## Footnotes

Footnotes collect at the end of the post.[^source]

[^source]: Put the reference here.
