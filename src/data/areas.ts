import type { GeoPoint } from '@/types';

export interface Area extends GeoPoint { id: string; name: string; near: string }

/** Approximate neighbourhood centres in Bangalore. */
export const AREAS: Area[] = [
  { id: 'koramangala', name: 'Koramangala', near: '80 Feet Road, Sony World Junction', lat: 12.9352, lng: 77.6245 },
  { id: 'indiranagar', name: 'Indiranagar', near: '100 Feet Road, CMH Road', lat: 12.9784, lng: 77.6408 },
  { id: 'whitefield', name: 'Whitefield', near: 'ITPL Main Road, Hope Farm', lat: 12.9698, lng: 77.75 },
  { id: 'electronic-city', name: 'Electronic City', near: 'Hosur Road, Phase 1 and 2', lat: 12.8452, lng: 77.6602 },
  { id: 'hsr', name: 'HSR Layout', near: '27th Main, Agara Junction', lat: 12.9116, lng: 77.6389 },
  { id: 'jayanagar', name: 'Jayanagar', near: '4th Block, South End Circle', lat: 12.93, lng: 77.5838 },
  { id: 'mg-road', name: 'MG Road', near: 'Trinity Circle, Brigade Road', lat: 12.9756, lng: 77.6066 },
  { id: 'hebbal', name: 'Hebbal', near: 'Hebbal Flyover, Bellary Road', lat: 13.0358, lng: 77.597 },
  { id: 'yelahanka', name: 'Yelahanka', near: 'New Town, Doddaballapur Road', lat: 13.1007, lng: 77.5963 },
  { id: 'marathahalli', name: 'Marathahalli', near: 'Outer Ring Road, Kundalahalli Gate', lat: 12.9591, lng: 77.6974 },
  { id: 'bellandur', name: 'Bellandur', near: 'Outer Ring Road, Sarjapur Road', lat: 12.9254, lng: 77.6764 },
  { id: 'malleshwaram', name: 'Malleshwaram', near: 'Sampige Road, 8th Cross', lat: 13.0031, lng: 77.5643 },
  { id: 'yeshwanthpur', name: 'Yeshwanthpur', near: 'Tumkur Road, Goraguntepalya', lat: 13.028, lng: 77.5409 },
  { id: 'banashankari', name: 'Banashankari', near: 'Kanakapura Road, 2nd Stage', lat: 12.9255, lng: 77.5468 },
  { id: 'jp-nagar', name: 'JP Nagar', near: 'Bannerghatta Road, 6th Phase', lat: 12.9003, lng: 77.5857 },
  { id: 'kr-puram', name: 'KR Puram', near: 'Old Madras Road, Tin Factory', lat: 13.0075, lng: 77.6959 },
  { id: 'kengeri', name: 'Kengeri', near: 'Mysore Road, Satellite Town', lat: 12.9081, lng: 77.4826 },
];

export const areaById = (id: string) => AREAS.find((a) => a.id === id);
export const areaName = (id: string) => areaById(id)?.name ?? id;
