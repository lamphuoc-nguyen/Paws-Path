import type { TourStop } from './types';

/** The restless-earth lessons show the plate boundaries at every tour stop. */
const withPlates = (stops: TourStop[]): TourStop[] => stops.map((s) => ({ ...s, layer: 'plates' }));

/** Each lesson's globe tour, in the order the camera visits the stops. */
export const TOURS: Record<string, TourStop[]> = {
  'what-is-geology': [
    { id: 'grandCanyon', lng: -112.1129, lat: 36.1069, zoom: 9, pitch: 55, bearing: 20 },
    { id: 'haLong', lng: 107.18, lat: 20.91, zoom: 9.5, pitch: 50 },
    { id: 'uyuni', lng: -67.49, lat: -20.13, zoom: 8, pitch: 40 },
  ],
  'earth-layers': [
    { id: 'everest', lng: 86.925, lat: 27.9881, zoom: 8, pitch: 60, bearing: -20 },
    { id: 'mariana', lng: 142.2, lat: 11.35, zoom: 5 },
    { id: 'kola', lng: 30.61, lat: 69.396, zoom: 7 },
  ],
  'plate-tectonics': withPlates([
    { id: 'himalayas', lng: 84, lat: 28.6, zoom: 5, pitch: 50 },
    { id: 'andes', lng: -71, lat: -15.5, zoom: 5, pitch: 50, bearing: 20 },
    { id: 'iceland', lng: -21.13, lat: 64.25, zoom: 8, pitch: 50 },
    { id: 'eastAfricanRift', lng: 36.3, lat: -0.9, zoom: 8, pitch: 55 },
    { id: 'baikal', lng: 108.2, lat: 53.6, zoom: 6.3, pitch: 40 },
    { id: 'matterhorn', lng: 7.6586, lat: 45.9763, zoom: 10, pitch: 60, bearing: 30 },
  ]),
  volcanoes: withPlates([
    { id: 'paricutin', lng: -102.2514, lat: 19.4931, zoom: 10, pitch: 55 },
    { id: 'fuji', lng: 138.7274, lat: 35.3606, zoom: 9.5, pitch: 55, bearing: -15 },
    { id: 'tambora', lng: 118.0, lat: -8.25, zoom: 9, pitch: 45 },
    { id: 'kilimanjaro', lng: 37.3556, lat: -3.0674, zoom: 10.5, pitch: 60 },
    { id: 'bienHo', lng: 108.0, lat: 14.05, zoom: 11.5, pitch: 45 },
    { id: 'lySon', lng: 109.12, lat: 15.38, zoom: 11, pitch: 45 },
  ]),
  earthquakes: withPlates([
    { id: 'japan', lng: 138.5, lat: 37.5, zoom: 4.6 },
    { id: 'tohoku', lng: 142.37, lat: 38.3, zoom: 6 },
    { id: 'sichuan', lng: 103.4, lat: 31.0, zoom: 6.5, pitch: 40 },
    { id: 'sanAndreas', lng: -119.83, lat: 35.27, zoom: 9, pitch: 50 },
  ]),
  'rock-types': [
    { id: 'giantsCauseway', lng: -6.5116, lat: 55.2408, zoom: 12, pitch: 50 },
    { id: 'baDen', lng: 106.17, lat: 11.374, zoom: 11, pitch: 55 },
    { id: 'trangAn', lng: 105.9, lat: 20.25, zoom: 10, pitch: 55 },
    { id: 'phongNha', lng: 106.283, lat: 17.58, zoom: 11, pitch: 55 },
    { id: 'marbleMountains', lng: 108.26, lat: 16.0, zoom: 12.5, pitch: 50 },
  ],
  'rock-cycle': [
    { id: 'kilauea', lng: -155.28, lat: 19.41, zoom: 9, pitch: 50 },
    { id: 'sonDoong', lng: 106.288, lat: 17.457, zoom: 10, pitch: 45 },
    { id: 'mekong', lng: 105.9, lat: 9.9, zoom: 7 },
    { id: 'dover', lng: 1.34, lat: 51.13, zoom: 11, pitch: 45 },
  ],
  wind: [
    { id: 'monsoon', lng: 108, lat: 14, zoom: 4.5, weather: 'wind' },
    { id: 'gioLao', lng: 105.5, lat: 18.5, zoom: 6, weather: 'wind' },
    { id: 'tradeWinds', lng: -40, lat: 12, zoom: 3, weather: 'wind' },
  ],
  rain: [
    { id: 'hue', lng: 107.59, lat: 16.46, zoom: 6, weather: 'precipitation' },
    { id: 'mawsynram', lng: 91.58, lat: 25.3, zoom: 7, pitch: 40 },
    { id: 'atacama', lng: -69.25, lat: -24.5, zoom: 6, pitch: 40 },
  ],
  temperature: [
    { id: 'fansipan', lng: 103.775, lat: 22.303, zoom: 10, pitch: 60, bearing: 20 },
    { id: 'daLat', lng: 108.44, lat: 11.94, zoom: 9, pitch: 45 },
    { id: 'amazon', lng: -60, lat: -3, zoom: 4, weather: 'temp' },
    { id: 'svalbard', lng: 15.6, lat: 78.2, zoom: 5, weather: 'temp' },
  ],
  // From the pole towards the equator, one zone per stop.
  'natural-zones': [
    { id: 'arcticTundra', lng: -152, lat: 69.6, zoom: 5.5, pitch: 30 },
    { id: 'siberianTaiga', lng: 105, lat: 61, zoom: 5 },
    { id: 'sahara', lng: -3.9764, lat: 31.1462, zoom: 10, pitch: 55 },
    { id: 'serengeti', lng: 34.83, lat: -2.33, zoom: 7.5, pitch: 45 },
    { id: 'amazonBasin', lng: -64.5, lat: -6, zoom: 6, pitch: 40 },
  ],
  'mountain-belts': [
    { id: 'huascaran', lng: -77.604, lat: -9.122, zoom: 10, pitch: 60, bearing: 20 },
    { id: 'chimborazo', lng: -78.817, lat: -1.469, zoom: 10.5, pitch: 60 },
    { id: 'montBlanc', lng: 6.865, lat: 45.833, zoom: 10.5, pitch: 60, bearing: -20 },
    { id: 'urals', lng: 59.48, lat: 65.03, zoom: 8, pitch: 55 },
  ],
  antarctica: [
    { id: 'southPole', lng: 0, lat: -89.9, zoom: 4 },
    { id: 'vostok', lng: 106.84, lat: -78.46, zoom: 5 },
    { id: 'rossIceShelf', lng: 178, lat: -81, zoom: 4.5 },
    { id: 'peninsula', lng: -62.5, lat: -64.5, zoom: 6, pitch: 45 },
  ],
  // From the karst highlands down to the coast: the steps of Vietnam's land.
  'vietnam-landforms': [
    { id: 'dongVan', lng: 105.36, lat: 23.25, zoom: 10, pitch: 55 },
    { id: 'redRiverDelta', lng: 106.1, lat: 20.6, zoom: 8 },
    { id: 'centralHighlands', lng: 108.05, lat: 12.7, zoom: 8.5, pitch: 40 },
    { id: 'vanPhong', lng: 109.3, lat: 12.62, zoom: 10, pitch: 45 },
    { id: 'canGio', lng: 106.88, lat: 10.45, zoom: 10.5, pitch: 40 },
    { id: 'taDung', lng: 107.98, lat: 11.9, zoom: 11, pitch: 50 },
  ],
  'vietnam-minerals': [
    { id: 'quangNinhCoal', lng: 107.3, lat: 21.03, zoom: 11, pitch: 50 },
    { id: 'laoCaiApatite', lng: 104.03, lat: 22.43, zoom: 11, pitch: 50 },
    { id: 'thachKhe', lng: 105.98, lat: 18.43, zoom: 11 },
    { id: 'tanRai', lng: 107.81, lat: 11.62, zoom: 11, pitch: 40 },
    { id: 'bachHo', lng: 108.0, lat: 9.8, zoom: 7 },
    { id: 'dungQuat', lng: 108.8, lat: 15.4, zoom: 11, pitch: 40 },
  ],
  'vietnam-climate': [
    { id: 'lang', lng: 105.81, lat: 21.02, zoom: 9 },
    { id: 'mongCai', lng: 107.97, lat: 21.53, zoom: 9 },
    { id: 'dienBien', lng: 103.02, lat: 21.38, zoom: 9, pitch: 45 },
    { id: 'bachMa', lng: 107.85, lat: 16.19, zoom: 9.5, pitch: 55 },
    { id: 'tanSonHoa', lng: 106.66, lat: 10.82, zoom: 9 },
    { id: 'daLat', lng: 108.44, lat: 11.94, zoom: 10, pitch: 45 },
  ],
  // The two weather stations from the textbook's tables, then where the sea is pushing in.
  'delta-climate-change': [
    { id: 'thaiBinh', lng: 106.35, lat: 20.45, zoom: 9 },
    { id: 'xuanThuy', lng: 106.55, lat: 20.22, zoom: 11, pitch: 40 },
    { id: 'canTho', lng: 105.78, lat: 10.03, zoom: 9 },
    { id: 'benTre', lng: 106.5, lat: 10.15, zoom: 9.5 },
    { id: 'caMauCape', lng: 104.73, lat: 8.62, zoom: 11, pitch: 45 },
  ],
  // Following the Mekong from where it enters Vietnam down to its mouths.
  'mekong-delta': [
    { id: 'chauDoc', lng: 105.12, lat: 10.72, zoom: 10 },
    { id: 'tramChim', lng: 105.53, lat: 10.72, zoom: 11, pitch: 40 },
    { id: 'caiRang', lng: 105.75, lat: 10.0, zoom: 12 },
    { id: 'uMinhHa', lng: 104.97, lat: 9.23, zoom: 10.5 },
    { id: 'mouths', lng: 106.55, lat: 9.95, zoom: 8.5 },
  ],
  'sea-islands': [
    { id: 'bachLongVi', lng: 107.73, lat: 20.13, zoom: 11 },
    { id: 'lySon', lng: 109.12, lat: 15.38, zoom: 12, pitch: 50 },
    { id: 'camRanh', lng: 109.2, lat: 11.95, zoom: 11, pitch: 40 },
    { id: 'conDao', lng: 106.6, lat: 8.69, zoom: 10.5, pitch: 40 },
    { id: 'thoChu', lng: 103.47, lat: 9.3, zoom: 11 },
  ],
  // Vietnam's flag tower and its farthest points, then the equator.
  maps: [
    { id: 'flagTower', lng: 105.8397, lat: 21.0325, zoom: 15, pitch: 45 },
    { id: 'lungCu', lng: 105.3165, lat: 23.3637, zoom: 13, pitch: 50 },
    { id: 'aPaChai', lng: 102.144, lat: 22.4, zoom: 12, pitch: 45 },
    { id: 'muiDoi', lng: 109.464, lat: 12.649, zoom: 12, pitch: 40 },
    { id: 'mitadDelMundo', lng: -78.4557, lat: -0.0022, zoom: 14 },
  ],
  'earth-motion': [
    { id: 'greenwich', lng: -0.0015, lat: 51.4779, zoom: 15, pitch: 45 },
    { id: 'pantheon', lng: 2.3459, lat: 48.8462, zoom: 15, pitch: 45 },
    { id: 'kiritimati', lng: -157.4, lat: 1.87, zoom: 9 },
    { id: 'taveuni', lng: 180, lat: -16.85, zoom: 9 },
    { id: 'maunaKea', lng: -155.4681, lat: 19.8207, zoom: 11, pitch: 55 },
  ],
  // From the equator to the Arctic, then to the southern summer.
  seasons: [
    { id: 'singapore', lng: 103.82, lat: 1.35, zoom: 9 },
    { id: 'chiayi', lng: 120.42, lat: 23.46, zoom: 11 },
    { id: 'sapa', lng: 103.84, lat: 22.34, zoom: 11, pitch: 50 },
    { id: 'tromso', lng: 18.95, lat: 69.65, zoom: 9, pitch: 40 },
    { id: 'sydney', lng: 151.21, lat: -33.86, zoom: 10 },
  ],
  weathering: [
    { id: 'durdleDoor', lng: -2.276, lat: 50.621, zoom: 14, pitch: 55 },
    { id: 'whiteDesert', lng: 28.0, lat: 27.4, zoom: 10, pitch: 45 },
    { id: 'arches', lng: -109.59, lat: 38.73, zoom: 11, pitch: 50 },
    { id: 'aletsch', lng: 8.05, lat: 46.5, zoom: 11, pitch: 55 },
    { id: 'muiNe', lng: 108.29, lat: 10.95, zoom: 12, pitch: 45 },
  ],
  landforms: [
    { id: 'everest', lng: 86.925, lat: 27.988, zoom: 10, pitch: 60 },
    { id: 'matterhorn', lng: 7.6586, lat: 45.9763, zoom: 12, pitch: 60 },
    { id: 'longCoc', lng: 105.06, lat: 21.08, zoom: 13, pitch: 45 },
    { id: 'tibet', lng: 91.11, lat: 29.65, zoom: 7, pitch: 40 },
    { id: 'northChinaPlain', lng: 116, lat: 36.5, zoom: 6 },
  ],
  fossils: [
    { id: 'thamKhuyen', lng: 106.36, lat: 21.86, zoom: 11, pitch: 45 },
    { id: 'dinosaurPark', lng: -111.51, lat: 50.76, zoom: 11, pitch: 50 },
    { id: 'petrifiedForest', lng: -109.78, lat: 34.91, zoom: 11 },
    { id: 'burgessShale', lng: -116.47, lat: 51.43, zoom: 12, pitch: 55 },
    { id: 'flamingCliffs', lng: 103.72, lat: 44.13, zoom: 11, pitch: 45 },
  ],
  rivers: [
    { id: 'baBe', lng: 105.62, lat: 22.41, zoom: 12, pitch: 45 },
    { id: 'hoaBinhDam', lng: 105.32, lat: 20.81, zoom: 12, pitch: 45 },
    { id: 'hoTay', lng: 105.82, lat: 21.06, zoom: 13 },
    { id: 'thuBon', lng: 108.33, lat: 15.88, zoom: 11 },
    { id: 'craterLake', lng: -122.11, lat: 42.94, zoom: 11, pitch: 50 },
  ],
  oceans: [
    { id: 'mariana', lng: 142.2, lat: 11.35, zoom: 5 },
    { id: 'gulfStream', lng: -75, lat: 35, zoom: 5 },
    { id: 'humboldt', lng: -78, lat: -12, zoom: 5 },
    { id: 'doSon', lng: 106.79, lat: 20.67, zoom: 11 },
    { id: 'pipeline', lng: -158.05, lat: 21.66, zoom: 12, pitch: 45 },
  ],
  soils: [
    { id: 'blackEarth', lng: 32, lat: 49, zoom: 6 },
    { id: 'taigaSoil', lng: 65, lat: 61, zoom: 6 },
    { id: 'mocChau', lng: 104.63, lat: 20.85, zoom: 12, pitch: 45 },
    { id: 'buonMaThuot', lng: 108.05, lat: 12.67, zoom: 11, pitch: 40 },
    { id: 'vuThu', lng: 106.29, lat: 20.43, zoom: 12 },
  ],
  rainforests: [
    { id: 'manaus', lng: -60.02, lat: -3.1, zoom: 8 },
    { id: 'congo', lng: 22, lat: 0, zoom: 6 },
    { id: 'borneo', lng: 114, lat: 1, zoom: 7 },
    { id: 'monteverde', lng: -84.8, lat: 10.3, zoom: 11, pitch: 50 },
    { id: 'namCatTien', lng: 107.43, lat: 11.42, zoom: 11 },
  ],
  deserts: [
    { id: 'ergChebbi', lng: -4.0, lat: 31.15, zoom: 11, pitch: 50 },
    { id: 'sossusvlei', lng: 15.29, lat: -24.73, zoom: 11, pitch: 50 },
    { id: 'khongoryn', lng: 102.3, lat: 43.78, zoom: 10, pitch: 45 },
    { id: 'uluru', lng: 131.04, lat: -25.34, zoom: 12, pitch: 50 },
    { id: 'namCuong', lng: 108.97, lat: 11.6, zoom: 12, pitch: 45 },
  ],
  'vietnam-forests': [
    { id: 'cucPhuong', lng: 105.6, lat: 20.32, zoom: 11, pitch: 45 },
    { id: 'hoangLien', lng: 103.8, lat: 22.35, zoom: 11, pitch: 55 },
    { id: 'vuQuang', lng: 105.42, lat: 18.3, zoom: 10, pitch: 45 },
    { id: 'yokDon', lng: 107.7, lat: 12.95, zoom: 10 },
    { id: 'bidoup', lng: 108.6, lat: 12.1, zoom: 11, pitch: 45 },
  ],
  energy: [
    { id: 'sonLa', lng: 103.97, lat: 21.5, zoom: 12, pitch: 45 },
    { id: 'vinhTan', lng: 108.8, lat: 11.32, zoom: 12 },
    { id: 'trungNam', lng: 108.85, lat: 11.72, zoom: 12 },
    { id: 'bacLieuWind', lng: 105.79, lat: 9.2, zoom: 12 },
    { id: 'phuMy', lng: 107.05, lat: 10.58, zoom: 12 },
  ],
};
