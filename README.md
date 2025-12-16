# 🎖️ Rapid-Print - Bulk Certificate Generator

A modern, user-friendly web application for generating bulk certificates with customizable templates. Built with **Next.js**, **React**, and **TypeScript**, Rapid-Print allows you to create beautiful, professionally-designed certificates in seconds.

## ✨ Features

- 🎨 **Custom Template Support** - Upload or use your own certificate templates
- ✏️ **Real-time Preview** - See changes instantly as you customize
- 🔤 **Multiple Font Options** - Choose from 8 elegant font families:
  - Playfair Display
  - Great Vibes
  - Cinzel
  - Cormorant Garamond
  - Libre Baskerville
  - Montserrat
  - Abril Fatface
  - Dancing Script
- 🎯 **Precise Positioning** - Adjust X and Y coordinates for text placement
- 🌈 **Color Customization** - Choose any color for your certificate text
- 📏 **Font Size Control** - Slider to fine-tune text size (12px - 200px)
- 📥 **Bulk Name Import** - Upload a CSV or text file with names
- 📦 **Batch Download** - Download all certificates as a ZIP file
- 🖼️ **Multiple Export Formats** - Generate certificates as PNG images
- ⚡ **High Performance** - Optimized canvas rendering for fast generation
- 📱 **Responsive Design** - Works seamlessly on desktop and tablet devices

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **pnpm** (recommended) or npm

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Murugesh1804/Rapid-Print.git
   cd Rapid-Print
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Run the development server:**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 Usage Guide

### Step 1: Upload Template
- Click the **Upload Template** button
- Select your certificate template image (PNG, JPG, etc.)
- The template will appear in the preview area

### Step 2: Import Names
- Click the **Upload Names** button
- Upload a text file or CSV with one name per line
- Alternatively, paste names directly in the text area

### Step 3: Customize Appearance
- **Font Family** - Select your preferred font from the dropdown
- **Font Size** - Use the slider to adjust text size
- **Text Color** - Click the color picker to choose text color
- **X Position** - Adjust horizontal placement
- **Y Position** - Adjust vertical placement using the slider
- **Preview** - See real-time updates in the preview canvas

### Step 4: Generate & Download
- Click **Generate Certificates** button
- Wait for the generation process to complete
- Download the ZIP file containing all certificates

## 🛠️ Technology Stack

- **Frontend Framework:** [Next.js 16.0.10](https://nextjs.org/)
- **UI Library:** React 19.2.0
- **Language:** TypeScript 5
- **Styling:** [Tailwind CSS 4.1.9](https://tailwindcss.com/)
- **Component Library:** [Radix UI](https://www.radix-ui.com/)
- **Form Handling:** [React Hook Form](https://react-hook-form.com/)
- **Charts:** [Recharts](https://recharts.org/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **ZIP Creation:** [JSZip 3.10.1](https://stuk.github.io/jszip/)
- **Date Handling:** [date-fns](https://date-fns.org/)
- **Analytics:** Vercel Analytics
- **Toast Notifications:** Sonner

## 📁 Project Structure

```
Bulk-Certificate/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main certificate generator component
│   └── globals.css         # Global styles
├── components/
│   ├── theme-provider.tsx  # Theme provider setup
│   ├── ui/                 # Reusable UI components (Radix UI based)
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── select.tsx
│   │   ├── slider.tsx
│   │   ├── textarea.tsx
│   │   └── ... (more UI components)
├── hooks/
│   ├── use-mobile.ts       # Mobile detection hook
│   └── use-toast.ts        # Toast notification hook
├── lib/
│   └── utils.ts            # Utility functions
├── public/
│   └── images/             # Static assets
├── next.config.mjs         # Next.js configuration
├── tailwind.config.ts      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Project dependencies

```

## 🎯 Core Features in Detail

### Certificate Generation Engine
The main component (`app/page.tsx`) handles:
- Canvas-based certificate rendering
- Dynamic text positioning and styling
- Batch processing of multiple names
- High-quality image export

### Supported Input Formats
- **Template Images:** PNG, JPG, JPEG, WebP, GIF
- **Name Lists:** Plain text (one name per line), CSV files
- **Colors:** Hex color codes via color picker

### Output Format
- **Individual Certificates:** PNG images (high-resolution)
- **Batch Download:** ZIP archive containing all certificates

## 🔧 Configuration

### Environment Variables
No environment variables required for basic setup. The application is fully functional out of the box.

### Build Configuration
- TypeScript errors are ignored during build (can be modified in `next.config.mjs`)
- Images are unoptimized for better compatibility

## 📦 Available Scripts

```bash
# Development
pnpm dev          # Start dev server on http://localhost:3000

# Production
pnpm build        # Build for production
pnpm start        # Start production server

# Code Quality
pnpm lint         # Run ESLint
```

## 🎨 Customization

### Adding New Fonts
Edit `app/page.tsx` and update:
1. The `fontFamilies` array to include new font names
2. The Google Fonts import URL to include the new fonts

### Modifying Styles
- Global styles: `app/globals.css`
- Tailwind configuration: `tailwind.config.ts`
- Component styles: Individual files in `components/ui/`

## 📋 File Upload Formats

### Certificate Template
Supported image formats: PNG, JPG, JPEG, WebP, GIF

### Names File (Examples)

**Text Format:**
```
John Doe
Jane Smith
Robert Johnson
Emily Williams
```

**CSV Format:**
```
name
John Doe
Jane Smith
Robert Johnson
```

## 🚨 Troubleshooting

### Certificates not generating?
- Ensure template image is properly uploaded
- Verify names are entered or uploaded
- Check browser console for error messages
- Try refreshing the page

### Text not appearing in preview?
- Verify Y position is within template bounds
- Check if text color is visible against template background
- Ensure font has loaded (may take a few seconds)

### Download not working?
- Check if pop-ups are blocked in your browser
- Try a different browser
- Ensure sufficient disk space

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the MIT License.

## 👤 Author

**Murugesh1804**
- GitHub: [@Murugesh1804](https://github.com/Murugesh1804)
- Repository: [Rapid-Print](https://github.com/Murugesh1804/Rapid-Print)

## 📞 Support

For support, issues, or feature requests:
- Open an issue on [GitHub Issues](https://github.com/Murugesh1804/Rapid-Print/issues)
- Check existing issues for solutions

## 🙏 Acknowledgments

- [Radix UI](https://www.radix-ui.com/) for component primitives
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Next.js](https://nextjs.org/) for the React framework
- [Google Fonts](https://fonts.google.com/) for beautiful typography

## 📊 Version

**Current Version:** 0.1.0

---

**Made with ❤️ by Murugesh1804**

*Last Updated: December 2025*
