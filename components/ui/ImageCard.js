import Image from "next/image";

export default function ImageCard({ src, alt, description }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-[300px] h-[300px] rounded-xl">
        <Image
          src={src}
          alt={alt}
          fill
          className="rounded-xl object-cover"
          quality={100}
        />
      </div>
      <p className="text-white mt-3 text-xl font-semibold">{description}</p>
    </div>
  );
}
