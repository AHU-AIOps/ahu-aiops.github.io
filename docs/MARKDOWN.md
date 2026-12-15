# Markdown formatting

For everyday edits, see GitHub’s [basic Markdown syntax](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax). The examples below cover formatting supported by this site

---

## KaTeX & Mathematical Typesetting

The site provides built-in server-side mathematical typesetting via KaTeX. Formulas compile to HTML and MathML at build time. Pages load the stylesheet only when they contain formulas. Search results load it on demand.

### Inline Mathematics

Wrap inline formulas with single dollar signs (`$ ... $`):

```markdown
Euler's identity is $e^{i\pi} + 1 = 0$, and the Pythagorean theorem is $a^2 + b^2 = c^2$.
Gaussian integral: $\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}$.
Summation: $\sum_{i=1}^n i = \frac{n(n+1)}{2}$.
```

### Display Equations

Wrap standalone equations with double dollar signs (`$$ ... $$`):

```markdown
$$
\int_{a}^{b} f(x) \, dx = F(b) - F(a)
$$
```

### Multiline Systems & Alignment

Use standard LaTeX alignment environments like `aligned`:

```markdown
$$
\begin{aligned}
\nabla \cdot \mathbf{E} &= \frac{\rho}{\epsilon_0} \\
\nabla \cdot \mathbf{B} &= 0 \\
\nabla \times \mathbf{E} &= -\frac{\partial \mathbf{B}}{\partial t} \\
\nabla \times \mathbf{B} &= \mu_0 \left(\mathbf{J} + \epsilon_0 \frac{\partial \mathbf{E}}{\partial t}\right)
\end{aligned}
$$
```

### Matrices & Brackets

```markdown
$$
\mathbf{A} = \begin{pmatrix}
a_{11} & a_{12} \\
a_{21} & a_{22}
\end{pmatrix}
$$
```

---

## Notice Callouts & Alerts

### GitHub-Style Markdown Alerts (Recommended)

Rendered with themed background colors, icons, and border accents:

```markdown
> [!NOTE]
> Useful information that users should know, even when skimming

> [!TIP]
> Helpful advice for doing things better or more easily

> [!IMPORTANT]
> Key information users need to know to achieve their goal

> [!WARNING]
> Urgent info that needs user immediate attention to avoid problems

> [!CAUTION]
> Advises about risks or negative outcomes of certain actions
```

### HTML Notice Boxes

Legacy AcademicPages notice classes are also supported for inline HTML callouts:

```html
<div class="notice">
  <strong>Default Notice:</strong> Standard callout box for general
  announcements
</div>

<div class="notice notice--info">
  <strong>Info Notice:</strong> Highlights helpful context or background
  information
</div>

<div class="notice notice--warning">
  <strong>Warning Notice:</strong> Cautions readers about potential issues or
  prerequisites
</div>

<div class="notice notice--danger">
  <strong>Danger Notice:</strong> Alerts readers to breaking changes, errors, or
  critical warnings
</div>

<div class="notice notice--success">
  <strong>Success Notice:</strong> Indicates successful completion,
  confirmations, or verified statuses
</div>
```

Paragraphs ending with a Kramdown inline attribute suffix (`{: .notice}`, `{: .notice--info}`, `{: .notice--warning}`, `{: .notice--danger}`, `{: .notice--success}`) are also automatically styled as notice boxes.

---

## Interactive Diagrams & Charts

### Mermaid.js Diagrams

The site supports interactive client-side diagrams rendered via Mermaid:

````markdown
```mermaid
graph LR
    A[Input Data] --> B[Data Preprocessing]
    B --> C{Model Training}
    C -->|Converged| D[Evaluation & Benchmarks]
    C -->|Loss High| B
```
````

### Plotly.js Scientific Charts

Embed interactive Plotly scatter, line, contour, or subplot charts directly in code blocks with JSON parameters:

````markdown
```plotly
{
  "data": [
    {
      "x": [1, 2, 3, 4, 5],
      "y": [1, 6, 3, 6, 1],
      "mode": "markers",
      "type": "scatter",
      "name": "Group A",
      "marker": { "size": 10 }
    }
  ],
  "layout": {
    "title": { "text": "Interactive Plotly Scatter" }
  }
}
```
````

> [!NOTE]
> All JSON keys in Plotly blocks must be double-quoted for valid parsing

---

## Formatting titles and citations

Titles, descriptions and citations support inline emphasis, strikethrough, code, math and links. Raw HTML tags are omitted and inline images use their alternative text. Metadata uses plain text, preserving math expressions without dollar delimiters. These rules apply to inline fields only. Review Markdown bodies and executable MDX before publishing

---

## Buttons & Interactive Links

Apply `.btn` utility classes to standard links to render prominent action buttons:

```html
<a href="#" class="btn btn--primary">Primary Button</a>
<a href="#" class="btn btn--inverse">Inverse Button</a>
<a href="#" class="btn btn--info">Info Button</a>
<a href="#" class="btn btn--warning">Warning Button</a>
<a href="#" class="btn btn--danger">Danger Button</a>
<a href="#" class="btn btn--success">Success Button</a>
```

---

## Collapsible Details & Accordions

Use standard HTML `<details>` and `<summary>` elements to create collapsible sections:

```html
<details>
  <summary>Click to expand technical proof</summary>
  Detailed mathematical derivations and supplementary proofs go here
</details>

<details open>
  <summary>Open by default</summary>
  This section remains expanded on page load
</details>
```

---

## Headings

The page title supplies the main heading. Use `##` for sections and `###` for subsections. The site adds permalink links to second-, third- and fourth-level headings

---

## Footnotes & Citations

```markdown
Here is a sentence with an academic citation footnote.[^1]

Here is another statement requiring reference.[^doe2024]

[^1]: Smith et al., "Title of Paper", Conference on AI, 2023

[^doe2024]: Doe, J., "Advanced Mathematical Modeling", Cambridge University Press, 2024
```

Footnotes are automatically numbered and appended at the bottom of the page with return back-links.

---

## Semantic HTML & Typographic Tags

The site provides default typography styles for semantic HTML elements:

- `<kbd>Cmd</kbd> + <kbd>K</kbd>`: Renders styled keyboard shortcuts
- `<abbr title="Hypertext Markup Language">HTML</abbr>`: Renders dotted underline abbreviation with tooltip
- `<cite>Source Title</cite>`: Renders cited publication or speech title
- `<var>x</var>`: Formats algebraic variables
- `<ins>Inserted text</ins>`: Underlines newly inserted content
- `<address>`: Formats institutional mailing addresses
- `<dl>`, `<dt>`, `<dd>`: Formats definition lists
