import { busDepartures } from "./busDepartures.js";
import { cityCalendar } from "./cityCalendar.js";
import { susMedicines } from "./susMedicines.js";
import { busLineStops } from "./busLineStops.js";
import { busLinesSearch } from "./busLinesSearch.js";
import { busRouteBetween } from "./busRouteBetween.js";
import { busStopsNear } from "./busStopsNear.js";
import { cityFacilitiesSearch } from "./cityFacilitiesSearch.js";
import { cityPointsSearch } from "./cityPointsSearch.js";
import { cityServiceGuide } from "./cityServiceGuide.js";
import { cityServicesSearch } from "./cityServicesSearch.js";
import { cityStatistics } from "./cityStatistics.js";
import { datasetFiles } from "./datasetFiles.js";
import { detranPrInfo } from "./detranPrInfo.js";
import { eventsSearch } from "./eventsSearch.js";
import { fuelPrices } from "./fuelPrices.js";
import { groceryPrices } from "./groceryPrices.js";
import { guairaEvents } from "./guairaEvents.js";
import { healthUnitsSearch } from "./healthUnitsSearch.js";
import { localCsvSummary } from "./localCsvSummary.js";
import { nextBusesNear } from "./nextBusesNear.js";
import { openDatasetsSearch } from "./openDatasetsSearch.js";
import { placeAtPoint } from "./placeAtPoint.js";
import { placesSearch } from "./placesSearch.js";
import { procurementSearch } from "./procurementSearch.js";
import { schoolIdeb } from "./schoolIdeb.js";
import { riverLevels } from "./riverLevels.js";
import { taxReformCuritiba } from "./taxReformCuritiba.js";
import { usefulPhones } from "./usefulPhones.js";
import { vaccinationSitesSearch } from "./vaccinationSitesSearch.js";
import { weatherAlerts } from "./weatherAlerts.js";
import { weatherForecast } from "./weatherForecast.js";

export const tools = [
  openDatasetsSearch,
  datasetFiles,
  healthUnitsSearch,
  procurementSearch,
  localCsvSummary,
  detranPrInfo,
  weatherForecast,
  weatherAlerts,
  cityServicesSearch,
  cityServiceGuide,
  placesSearch,
  busLinesSearch,
  busLineStops,
  busDepartures,
  busStopsNear,
  nextBusesNear,
  busRouteBetween,
  cityPointsSearch,
  eventsSearch,
  vaccinationSitesSearch,
  usefulPhones,
  cityFacilitiesSearch,
  riverLevels,
  guairaEvents,
  taxReformCuritiba,
  placeAtPoint,
  cityCalendar,
  cityStatistics,
  susMedicines,
  schoolIdeb,
  fuelPrices,
  groceryPrices,
] as const;
