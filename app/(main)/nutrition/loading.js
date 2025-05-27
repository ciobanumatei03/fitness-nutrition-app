export default function Loading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--background)] to-[var(--primary-light)] flex items-center justify-center pt-[148px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto mb-4"></div>
        <p className="text-[var(--primary)] font-semibold">
          Loading nutrition page...
        </p>
      </div>
    </div>
  );
}
