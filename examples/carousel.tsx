import {
  Carousel,
  CarouselContent,
  CarouselControls,
  CarouselItem,
  CarouselThumbs,
} from "@/components/elegance/carousel";
import { Image } from "@/components/elegance/image";

const exhibitions = [
  { title: "Harbor towns, 1880 to 1920", place: "Room 4, until February 28", src: "/demo/harbor.svg" },
  { title: "Clay and fire", place: "Room 2, until March 14", src: "/demo/vase.svg" },
  { title: "Hills after rain", place: "East wing, until March 21", src: "/demo/hills.svg" },
  { title: "The first cameras", place: "Room 7, until April 4", src: "/demo/camera.svg" },
  { title: "Forest studies", place: "Room 1, until April 18", src: "/demo/forest.svg" },
  { title: "Rooms people lived in", place: "Room 5, until May 2", src: "/demo/living-room.svg" },
  { title: "Chairs", place: "Garden hall, until May 9", src: "/demo/chair.svg" },
];

export default function CarouselDemo() {
  return (
    <Carousel aria-label="Exhibitions" className="max-w-160">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">On view now</h2>
        <CarouselControls />
      </div>
      <CarouselContent className="[--per-view:1.25] @sm:[--per-view:2] @xl:[--per-view:3]">
        {exhibitions.map((exhibition) => (
          <CarouselItem key={exhibition.title}>
            <Image src={exhibition.src} alt="" ratio={4 / 3} />
            <h3 className="mt-3">
              <a href="#exhibition" className="focus-ring rounded-sm font-semibold hover:text-link">
                {exhibition.title}
              </a>
            </h3>
            <p className="text-sm text-muted-foreground">{exhibition.place}</p>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}

const rooms = [
  { src: "/demo/house.svg", alt: "House from the street" },
  { src: "/demo/living-room.svg", alt: "Living room" },
  { src: "/demo/kitchen.svg", alt: "Kitchen" },
  { src: "/demo/bedroom.svg", alt: "Main bedroom" },
  { src: "/demo/studio.svg", alt: "Studio in the garden" },
  { src: "/demo/hills.svg", alt: "View to the north" },
];

export function WithSmallPictures() {
  return (
    <Carousel framed aria-label="Pictures of 14 Orchard Lane" className="max-w-130">
      <CarouselContent>
        {rooms.map((room) => (
          <CarouselItem key={room.alt}>
            <img src={room.src} alt={room.alt} width={1200} height={800} className="block h-auto w-full" />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselControls>14 Orchard Lane</CarouselControls>
      <CarouselThumbs pictures={rooms} />
    </Carousel>
  );
}
