// Import the global CSS file for the whole application.
import "./globals.css";

// RootLayout is the main layout of our Next.js application.
export default function RootLayout({ children }) {
  return (
    // The html element is the root HTML element.
    <html lang="en">

      <head>
        <title>CampusFlow | Student Management</title>
        <meta
          name="description"
          content="A focused workspace for attendance, leave requests, reports, and student communication."
        />
      </head>

      {/* The body contains all pages of our application. */}
      <body>
        {children}
      </body>

    </html>
  );
}