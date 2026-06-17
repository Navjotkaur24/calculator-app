# 🧮 Glass Calculator Pro

A **premium, feature‑rich calculator** with a stunning glassmorphism UI, advanced memory functions, calculation history, full keyboard support, and a custom magnetic cursor. This project prioritizes mathematical accuracy and safety by utilizing a custom-built expression evaluator instead of the standard `eval()` function.

!Calculator Preview  
*(Replace with an actual screenshot later)*

## 🚀 Features

| Category | Details |
|----------|---------|
| 🔐 **Safety** | Custom regex + `Function` validator replaces `eval()`. Handles division by zero, unbalanced parentheses, and consecutive operators. |
| ⌨️ **Keyboard** | Full support: `0-9`, `+-*/`, `.`, `()`, `Enter` (=), `Backspace`, `Escape` (clear), `%` |
| 🧠 **Memory** | `M+`, `M-`, `MR`, `MC` with glowing indicator badges and active memory value tracking. |
| 📜 **History** | Persistent storage for the last 10 calculations. Click to reuse; features a collapsible panel. |
| 🎨 **UI/UX** | Glassmorphism design, dark/light theme persistence, responsive layouts, and ripple animations. |
| 🖱️ **Cursor** | Magnetic dot+ring with linear interpolation (`lerp`). Snaps to buttons and ripples on click. |
| ⏳ **Preloader** | Animated neon icon with cycling math equations and a minimum 1.5s display timer. |
| 🖱️ **Right-click** | Custom glass-styled context menu: **Copy**, **Paste**, **Clear**, and **Help**. |
| ♿ **Accessibility**| ARIA labels, event delegation, and proper focus state management. |

---

## 🚀 Live Demo

GitHub Pages link – will be available after merge  
*(Replace # with your actual URL)*

## 🧠 Technical Implementation & Safety

To ensure a "crash-proof" experience and a maintainable codebase, I implemented several key engineering standards:

*   **Modular Architecture**: Separated concerns into dedicated `css/` and `js/` subfolders for better scalability.
*   **Safe Expression Evaluation**: Moved away from `eval()` to a regex-validated approach, preventing arbitrary code execution.
*   **Smart Decimal Tracking**: Dynamic string analysis prevents illegal floating-point sequences (e.g., blocking `5.5.5`).
*   **Performance**: Utilizes event delegation to keep the memory footprint low even with a large number of interactive buttons.

## 📂 Project Structure

```text
calculator/
├── index.html           # Main UI entry point
├── LICENSE              # MIT License
├── css/
│   ├── style.css        # Core glassmorphism, themes, and grid
│   ├── memory.css       # Memory-specific badges and row styles
│   └── responsive.css   # Breakpoints and touch-device optimizations
└── js/
    ├── calculator.js    # Safe math evaluation engine
    ├── script.js        # Core logic: display, memory, history, keyboard
    ├── cursor.js        # Magnetic cursor logic
    ├── preloader.js     # Equation cycling and loading logic
    └── rightclick.js    # Context menu management
```

## 🛠️ Tech Stack

* **HTML5**: Structural semantic elements and table layout wrappers.
* **CSS3**: Screen center alignments via CSS Grid, border configurations, and custom color mappings.
* **JavaScript (ES6+)**: Node selection, event listeners, dynamic UI string rewriting, and safe `try...catch` math evaluations.

## 🏁 How to Run the Project

1. Clone or download this repository to your local machine.
2. Navigate to the project folder.
3. Double-click the `index.html` file to launch the calculator instantly in your default web browser.

## 🔧 Code Quality & Safety Enhancements
* **Grid Refactoring**: Standardised the grid by removing row spanning elements, maintaining physical balance for parenthetical keys `(` and `)`.
* **Smart Decimals**: Incorporated dynamic string tracking logic to prevent illegal nested floating points (e.g., preventing inputs like `5.5.5`).
* **Display Stability**: Added a fixed width to the display component to prevent global wrapper layout shifts during long entries.
* **Modern String Slicing**: Converted legacy `.substr()` string slicing to modern `.substring()` mechanics inside the backspace router.
* **Text Guardrails**: Fixed a text-injection bug by clearing alert notifications safely if a user attempts to type during an active alert sequence.

## 🧪 Testing

*   **Desktop**: Chrome, Firefox, Edge – all features verified (keyboard, memory, history, themes, cursor).
*   **Mobile**: Chrome DevTools (iPhone 12, Galaxy S20) – responsive layout, cursor hidden, touch works.
*   **Edge Cases**: Division by zero, unbalanced parentheses, consecutive operators, decimal handling, memory recall with expressions.

## 🤝 Contributing

This project originated from Abhrankan-Chakrabarti/calculator. Feel free to open issues or pull requests for improvements.

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

## 👨‍💻 Authors

1.  **Navjot Kaur** – A Passionate Student Exploring the Frontiers of Mathematics, Programming, and Technology
2.  **Affan Adil** – Class 8 student. GitHub Develper

## 🙏 Acknowledgements

*   Original calculator by **Navjot Kaur**
*   Fonts from **Google Fonts** (Inter, JetBrains Mono)
*   Icons from **Feather Icons**
