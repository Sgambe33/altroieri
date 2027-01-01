export type BBox = [number, number, number, number]

export interface Region {
    id: string
    name: string
    source: string | null
}

export interface Country extends Region {
    regions: Region[]
}

export interface Catalog {
    countries: Country[]
}

export interface Service {
    provider: string
    type: 'WMS'
    version: string
    url: string
    format: string
    crs: string[]
}

export interface Layer {
    id: string
    serviceId: string
    layerName: string
    title: string
    year: number
    endYear?: number
    scale: number | null
    maxScaleDenominator: number | null
    color: boolean | null
    place: string | null
    coverage: 'national' | 'regional' | 'local' | 'partial' | 'coastal' | 'fluvial'
    bbox: BBox
    attribution: string | null
    extents?: CoverageExtent[]
}

export interface Area {
    id: string
    name: string
    bbox: BBox
    services: Record<string, Service>
    layers: Layer[]
}

export interface CoverageExtent {
    name: string
    bbox: BBox
}
