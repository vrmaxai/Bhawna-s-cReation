/* =====================================================================
   ROOT LAYOUT — Bhawna's cReation (Narsingh Vihar, Mandore, Jodhpur)
   Custom Theme Cakes · Wedding · Pinata · Monogram · Brownies · Rolls
   ===================================================================== */

export const metadata = {
  title: "Bhawna’s cReation | AI Review Generator",
  description:
    "Share your experience with Bhawna's cReation at C-96, Lal Sagar Rd, Narsingh Vihar, Mandore, Jodhpur, Rajasthan — Birthday Cake, Monogram Cake of the Day, Chocolate Cake, Anniversary Cakes, Engagement Cakes, Frozen Theme Cakes, Kaju Anjeer Rolls, New Born Boy Cakes, Pinata Cake, Chocolate Brownie, Kids Cakes, Couple Theme Cakes, Noddy Theme Cakes, Saree Theme Cakes, Daaru Cakes, Princess Theme Cakes, Krishna Janmashtmi Cake, Wedding Cakes, Boss Baby Theme Cake and Hookah Cakes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#fdf6f7",
        }}
      >
        {children}
      </body>
    </html>
  );
}
