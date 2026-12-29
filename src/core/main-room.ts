import type { FullHouseConfig } from "./config";
import type { Room } from "./home-model";

const size = (room: Room): number =>
  [room.lights, room.climates, room.covers, room.media, room.devices].flat().length;

/**
 * The rooms begin with a wide tile: the first room of `room_order`, else the one with the
 * most devices. It keeps its place, so that nothing jumps when a light is switched.
 */
export function withMainRoom(
  config: FullHouseConfig,
  rooms: Room[],
): { room: Room; wide: boolean }[] {
  const main = config.room_order?.length
    ? rooms[0]
    : rooms.reduce((best, room) => (size(room) > size(best) ? room : best), rooms[0]!);
  const others = rooms.filter((room) => room !== main);
  return [main, ...others]
    .filter((room) => room !== undefined)
    .map((room) => ({ room, wide: room === main }));
}
