# Cuaca Malaysia Dashboard

A sleek, responsive, and lightweight real-time weather dashboard for Malaysia powered by the **[data.gov.my Open Weather API](https://developer.data.gov.my/realtime-api/weather)** (Jabatan Meteorologi Malaysia / MET Malaysia).

Built with pure **HTML5, Vanilla CSS3, and modern JavaScript (ES6+ Fetch API)** — no heavy frameworks or external dependencies required.

PS: I'm vibe coding for this, just to feel the bearing 1st after leave coding for quite some time. I do apologize if there's any plagiarism.

---

## 📸 Preview

<img width="1208" height="2249" alt="preview" src="https://github.com/user-attachments/assets/140fde47-f40a-4fac-9214-ac0418319e37" />

---

## ✨ Features

- 🚨 **Live Marquee Alert Ticker**: A real-time, scrolling alert bar at the top displaying active weather warnings (thunderstorms, heavy rain, rough sea advisories) from MET Malaysia. Automatically pauses on mouse hover.
- 📅 **Interactive 7-Day Forecast Carousel**: Slideshow view with navigation buttons (`‹` / `›`) and pagination dots.
- 🏙️ **State & District Breakdown**: Select any Malaysian state to dynamically load weather cards for all underlying districts and administrative regions.
- ⏱️ **Intelligent Date Matching**: Automatically resolves today's date, deduplicates records, and seamlessly falls back to the latest available MET forecast.
- 📱 **Fully Responsive Design**: Optimized for mobile, tablet, and desktop viewports with a modern dark theme.
- ⚡ **Zero Dependencies**: Fast load times with 100% Vanilla web technologies.

---

## 🛠️ Tech Stack

- **Frontend**: Semantic HTML5, Vanilla CSS3 (Custom Properties, Flexbox, Grid, Keyframe Animations)
- **Logic**: Vanilla JavaScript (ES6+ Async/Await, Fetch API, DOM Manipulation)
- **Typography**: [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) (Google Fonts)
- **Data Provider**: [data.gov.my](https://developer.data.gov.my/realtime-api/weather) (MET Malaysia Realtime Open API)

---

## 📂 Project Structure

```text
cuaca-malaysia-dashboard/
├── index.html        # Main dashboard UI structure
├── style.css         # Styling, marquee animations & responsive layout
├── app.js            # API fetch engine, carousel logic & DOM rendering
└── README.md         # Project documentation
