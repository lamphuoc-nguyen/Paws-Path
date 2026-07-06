export interface LuSpecies {
  id?: number;
  name: string;
  type: 'FLORA' | 'FAUNA';
  description?: string;
  icon?: string;
}

export interface GeoSpecies {
  id?: number;
  species: LuSpecies;
  populationEstimate?: number;
  conservationStatus?: string;
}

export interface LuClimate {
  id?: number;
  name: string;
  description?: string;
  icon?: string;
}

export interface GeoClimate {
  id?: number;
  climate: LuClimate;
  averageTemp?: number;
  annualRainfall?: number;
}

export interface GeoStatistic {
  id?: number;
  year?: number;
  population?: number;
  gdp?: number;
  forestArea?: number;
}

export interface RegionData {
  species: GeoSpecies[];
  climates: GeoClimate[];
  statistics: GeoStatistic[];
}
