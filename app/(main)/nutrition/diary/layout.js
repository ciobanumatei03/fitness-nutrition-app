import Script from "next/script";

export default function NutritionDiaryLayout({ children, modal }) {
  return (
    <>
      {children}
      {modal}
      <Script src="https://cdn.jsdelivr.net/npm/dynamsoft-barcode-reader-bundle@10.5.3000/dist/dbr.bundle.js" />
    </>
  );
}
