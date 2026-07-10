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

export interface RegionCrossSectionData {
  species: {
    name: string;
    type: 'FLORA' | 'FAUNA';
    iconUrl?: string;
    description: string;
  }[];
  climates: {
    name: string;
    colorCode?: string;
    description: string;
  }[];
  minerals: {
    name: string;
    iconUrl?: string;
    description: string;
  }[];
  statistics: {
    year: number;
    population?: number;
    gdp?: number;
    forestArea?: number;
  }[];
}
